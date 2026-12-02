import { hash as digest } from "node:crypto"
import { readFileSync } from "node:fs"
import path from "node:path"
import sharp from 'sharp'
import { createImagePath, imageSizes, imageExts } from "./../../utils.js"

/** @import * as Votive from "votive" */

const EXTENSIONS = [".jpeg", ".jpg", ".png", ".webp", ".gif", ".avif"]

/**
 * An image's derivatives - up to four widths (none wider than the image)
 * in avif, webp and its own format - are the image's **owned targets**:
 * its read returns them (votive's ReadHookResult.targets), each with
 * its recipe in metadata and its bytes as `data`, resized and converted
 * right there. The read is deferred (buffer format), so resizing never
 * holds up a build's writes; votive keeps the bytes on disk, and a
 * derivative's write publishes them (`target.buffer()`). Ownership
 * decides their lifetime: a changed image (a new hash, so new paths)
 * replaces its set, a deleted image takes its set with it, and a warm
 * start finds rows for every file and does nothing.
 *
 * They used to be written straight to disk by the original's write,
 * which only worked while every launch was a cold build: the startup
 * sweep deleted every unclaimed file on the second launch. A stub
 * version in between worked, but declared them two builds after the
 * read (an enumerator sees only the database) and needed a module-level
 * map to find the original at write, since a stub has no file behind
 * it. The read that has the bytes is the right place to say what they
 * become.
 */

/**
 * The two-byte hex of one channel.
 * @param {number} channel
 */
function hex(channel) {
  return Math.round(channel).toString(16).padStart(2, "0")
}

/**
 * A blurry stand-in for the image while it loads, inlined in the page:
 * 16 px on its long side, low-quality WebP, a data URI of roughly
 * 150-300 bytes. The browser smooths it as it scales up. Done here
 * rather than with lqip-modern, which wraps these same sharp calls.
 * @param {import("sharp").Sharp} image
 */
async function placeholderURI(image) {
  const bytes = await image.clone().resize(16, 16, { fit: "inside" }).webp({ quality: 20 }).toBuffer()
  return `data:image/webp;base64,${bytes.toString("base64")}`
}

/**
 * The widths an image's derivatives are made at: each of imageSizes
 * narrower than the image, then the image's own width in place of the
 * rest, so nothing is enlarged. A 192-px logo was made at 1920 px, 70
 * times its bytes, and a srcset offering `1920w` sent a wide screen the
 * largest. An image at least as wide as the largest size gets them all.
 * @param {number | undefined} width - measured at read
 */
function derivativeWidths(width) {
  if (!width || width >= imageSizes.at(-1)) return imageSizes
  const narrower = imageSizes.filter(size => size < width)
  return [...narrower, width]
}

/**
 * Runs deferred, with the bytes (buffer format), so this is where an
 * image is looked at. Dimensions go on <img width height> so the browser
 * reserves the box before the bytes arrive; the dominant color becomes
 * a custom property on the <picture> for a placeholder that matches; the
 * content hash names the derivatives, so they change exactly when the
 * pixels do. sharp decodes the image once here, and the result - the
 * derivative list included - is in the buffer cache after the first
 * read.
 * @type {Votive.ProcessorRead}
 */
async function readImagePath(source) {
  const buffer = source.buffer()
  const image = sharp(buffer)
  const [{ width, height, hasAlpha }, { dominant }] = await Promise.all([image.metadata(), image.stats()])
  const dominantColor = dominant ? `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}` : undefined
  // Not behind an image with transparency: the page has no script to take
  // it away once the image loads, so it would show through.
  const placeholder = hasAlpha ? undefined : await placeholderURI(image)
  const hash = digest("sha1", buffer).slice(0, 8)

  const ext = path.extname(source.target)
  const formats = [...imageExts, ext.replace(/^\./, "")]
  const widths = derivativeWidths(width)
  const recipes = formats.flatMap(format => widths.map(size => ({
    path: createImagePath({ targetFilePath: source.target, size, ext: format, targetDirectory: "", uuid: hash }),
    metadata: { derivative: { size, format } }
  })))
  const targets = await Promise.all(recipes.map(async recipe => ({ ...recipe, data: await resize(image, recipe.metadata.derivative) })))
  const metadata = { hash, width, height, dominant: dominantColor, placeholder }

  // Copied through as it is: its own bytes are what is written.
  if (!isOptimized(source)) return { data: buffer, metadata, targets }

  // Grouped by format in <picture> order (avif, webp, its own), each
  // smallest first. This list is the one place a derivative's path is
  // decided: plugins/html/image.js links what it names.
  const derivatives = recipes.map(({ path, metadata }) => ({ path, ...metadata.derivative }))
  return { metadata: { ...metadata, derivatives }, targets, write: false }
}

/**
 * A png or jpeg is never published at full size: its derivatives are
 * linked everywhere instead, and the original is a virtual target. The
 * root favicon.png is exempt, because it is linked as it is, as the
 * site's icon. The other formats are copied through as before; their
 * derivatives are made but nothing links them yet.
 * @param {{ path: string, target: string }} source
 */
function isOptimized(source) {
  if (source.path === "favicon.png") return false
  return /^\.(png|jpe?g)$/.test(path.extname(source.target))
}

/**
 * One derivative's bytes: the image resized to `size` wide and
 * converted to `format`.
 * @param {import("sharp").Sharp} image
 * @param {{ size: number, format: string }} recipe
 */
function resize(image, { size, format }) {
  return image.clone().resize(size).toFormat(format === "jpg" ? "jpeg" : format).toBuffer()
}

/**
 * Publishes the bytes the read made: a derivative's, or an original
 * that is copied through. An original with derivatives is virtual and
 * writes nothing.
 * @type {Votive.ProcessorWrite}
 */
function writeImage(target) {
  // The favicons are stubs read as base64 text; their bytes are their data.
  if (target.metadata?.favicon) return { data: Buffer.from(target.data, "base64") }
  if (target.metadata?.derivatives) return
  // A preview image (plugins/preview-images) is drawn by a transform;
  // until it has been, there is nothing to write.
  if (target.metadata?.preview_image_of && !target.bytes) return
  return { data: target.buffer() }
}

/** @type {Votive.VotiveProcessor} */
const imagesProcessor = {
  format: "buffer",
  extensions: EXTENSIONS,
  router: ({ name, dir, ext }) => ({ name, dir, ext }),
  readFile: readImagePath,
  writeFile: writeImage
}

/**
 * Every site has Vowel's mark as a placeholder favicon,
 * `favicon-placeholder.png`, published always and linked only when the
 * site has no `icon`, no `favicon.png` and no `logo` of its own (the
 * html plugin). A png or jpeg `icon` or `logo` at the root gets a square
 * favicon of its own, the same way (iconStubs).
 * A stub of its own source type (`.favicon`, which nothing else uses)
 * read as base64 text, so it is read with the pages rather than with
 * the images in the background. A write is matched on the target's
 * extension, so writeImage writes it, from that text.
 * @type {Votive.VotiveProcessor}
 */
const faviconProcessor = {
  extensions: [".favicon"],
  format: "text",
  router: ({ name, dir }) => ({ name, dir, ext: ".png" }),
  createStubs: ({ api, settings }) => [{ path: "favicon-placeholder.favicon" }, ...iconStubs(api, settings)],
  expandStubs: expandFavicon,
  readFile: (source) => ({ data: source.text, metadata: { favicon: true } })
}

/** The width and height of a favicon made from an image. */
const FAVICON_SIZE = 192

/**
 * The favicon a png or jpeg would be linked as: `favicon-<hash>.png`,
 * named by the image's content, so a changed image is a new file. The
 * html plugin links it where the image would be the page's icon.
 * @param {string} hash - the image's, from its read
 */
export function faviconPath(hash) {
  return `favicon-${hash}.png`
}

/**
 * A square favicon for the root's `icon` and `logo`, when either is a
 * png, a jpeg or an SVG: the image's own derivatives are its width and
 * not square, and a favicon is drawn in a square. An SVG is linked as
 * the icon as it is, and its square copy as the `apple-touch-icon`,
 * which iOS and Safari's fallbacks need as a PNG. Declared once the image has been
 * read, since its name is the image's hash; until then the page links
 * a derivative.
 * @param {any} api - the enumerator api
 * @param {any} settings - the root's
 */
function iconStubs(api, settings) {
  const candidates = [settings?.lastNonNull?.("fm_icon"), settings?.lastNonNull?.("logo")]
  const images = candidates
    .filter(imagePath => typeof imagePath === "string" && /^\/?[^:]+\.(png|jpe?g|svg)$/i.test(imagePath))
    .map(imagePath => api.target(imagePath.replace(/^\//, "").toLowerCase()))
    .filter(image => image?.source && image.metadata?.hash && image.metadata.sized !== false)
  const stubs = images.map(image => ({
    path: faviconPath(image.metadata.hash).replace(/\.png$/, ".favicon"),
    params: { source: image.source }
  }))
  return stubs.filter((stub, index) => stubs.findIndex(other => other.path === stub.path) === index)
}

/**
 * A favicon stub's bytes, as base64 text for its read: Vowel's own mark,
 * or the image a stub names drawn into a transparent square.
 * @param {{ path: string, params?: { source?: string } }} stub
 * @param {{ config: Votive.VotiveConfig }} context
 */
async function expandFavicon(stub, { config }) {
  if (!stub.params?.source) return { text: readFileSync(path.join(import.meta.dirname, "favicon.png")).toString("base64") }
  const original = readFileSync(path.join(config.sourceFolder, stub.params.source))
  const image = /\.svg$/i.test(stub.params.source) ? await vector(original, FAVICON_SIZE, "longest") : sharp(original)
  const square = await image
    .resize(FAVICON_SIZE, FAVICON_SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
  return { text: square.toString("base64") }
}

/**
 * An SVG, opened with sharp at the density that draws it `size` px
 * wide (or, with "longest", `size` px on its longer side). sharp draws
 * an SVG at 72 dpi by default and a resize would enlarge those pixels,
 * so a 64-px icon made a blurry favicon; a vector is drawn at the size
 * it is wanted. librsvg runs no scripts and, from a buffer, loads no
 * other files.
 * @param {Buffer} buffer
 * @param {number} size
 * @param {"width" | "longest"} [measure]
 */
async function vector(buffer, size, measure = "width") {
  const { width = size, height = size } = await sharp(buffer).metadata()
  const drawn = measure === "longest" ? Math.max(width, height) : width
  const density = Math.min(Math.max(72 * size / drawn, 1), 100000)
  return sharp(buffer, { density })
}

/** How wide an SVG's PNG copy is: Open Graph's recommended width. */
const RASTER_WIDTH = 1200

/**
 * The PNG copy of an SVG, where a page needs a raster: `og:image`,
 * since link previews (Bluesky, Mastodon, Slack, iMessage) don't draw
 * SVG. `images/drawing.svg` is `images/drawing-<hash>.png`, named by
 * the SVG's content (its read's `hash`), so a changed SVG is a new file.
 * Undefined until the SVG has been read.
 * @param {any} svg - the SVG's target
 */
export function rasterPath(svg) {
  if (!svg?.metadata?.hash) return undefined
  return String(svg.path).replace(/\.svg$/i, `-${svg.metadata.hash}.png`)
}

/**
 * One raster per SVG that is a page's `image` or a folder's
 * `fallback_image`: the two that become `og:image`. Not every SVG: an
 * icon or a logo is drawn by the browser, and a copy of each would be
 * published for nothing. The icon's and logo's favicons are their own
 * stubs (iconStubs).
 * @type {Votive.ProcessorStubs}
 */
function rasterStubs({ api }) {
  const named = [...api.metadataValues("image"), ...api.settingValues("fm_fallback_image")]
  const svgs = [...new Set(named.filter(value => typeof value === "string" && /^\/?[^:]+\.svg$/i.test(value)))]
    .map(value => api.target(value.replace(/^\//, "").toLowerCase()))
    .filter(svg => svg?.source && svg.metadata?.hash && svg.metadata.sized)
  return svgs.map(svg => ({
    path: rasterPath(svg).replace(/\.png$/, ".svgraster"),
    params: { source: svg.source }
  }))
}

/**
 * Draws the raster, in the background (buffer format), from the SVG's
 * file. The path carries the SVG's hash, so the buffer cache's replay
 * of a read is always of the same SVG.
 * @param {{ buffer: () => Buffer }} source
 * @param {{ config: Votive.VotiveConfig }} context
 */
async function readRaster(source, { config }) {
  const { source: svgSource } = JSON.parse(source.buffer().toString())
  const original = readFileSync(path.join(config.sourceFolder, svgSource))
  const image = await vector(original, RASTER_WIDTH)
  const png = await image.resize(RASTER_WIDTH).png().toBuffer()
  const { width, height } = await sharp(png).metadata()
  return { data: png, metadata: { raster_of: svgSource, width, height } }
}

/** @type {Votive.VotiveProcessor} */
const rasterProcessor = {
  extensions: [".svgraster"],
  format: "buffer",
  router: ({ name, dir }) => ({ name, dir, ext: ".png" }),
  createStubs: rasterStubs,
  expandStubs: ({ params }) => ({ buffer: Buffer.from(JSON.stringify(params)) }),
  readFile: readRaster
}

/** @type {Votive.VotivePlugin} */
const vowelImagesPlugin = {
  name: "vowel-images",
  processors: [imagesProcessor, faviconProcessor, rasterProcessor]
}

export default vowelImagesPlugin
