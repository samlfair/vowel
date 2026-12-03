import { hash } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { findBrowser, renderPNG, BROWSER_NAMES } from "./browser.js"
import { previewPage, frontmatterVariables, settingsVariables, themeVariables } from "./page.js"
import { isVowelStylesheet } from "../styles/theme.js"
import { previewImage } from "./dev.js"

/** @import * as Votive from "votive" */

/**
 * Preview images: the image a link to a page shows where it is shared
 * (`og:image`), drawn from the page itself in a browser already on the
 * machine (browser.js), with the author's own CSS.
 *
 * Off unless the root settings.md asks: `preview_images: true` draws
 * them in Vowel's own style (stylesheets/PreviewImageStyles.css), and
 * `preview_images: card.css` in the author's. Then every written HTML
 * page has one, generated pages included, at `<page>.preview.png`
 * beside it. Root only, by decision: the enumerator sees the root's
 * settings.
 *
 * Each is a stub of its own source type, `.previewimage`, declared by
 * page. Its read only records which page it is for. Its `transformFile`
 * draws it: deferred, because this processor reads buffers, so a build
 * never waits for a browser, and run again whenever anything it read
 * changes - the page's metadata and HTML, the stylesheets, every file
 * the page loads - because each read goes through the tracked api. It
 * returns the PNG's bytes and their hash, which the page's `og:image`
 * carries, so a network that caches a preview by url sees a new one.
 * The images plugin writes it (a write is matched on the target's
 * extension, and this is a `.png`).
 */

const SOURCE_EXTENSION = ".previewimage"

/**
 * The preview image of a page: `blog/post.html` → `blog/post.preview.png`.
 * @param {string} pagePath - the page's target path
 */
export function previewImagePath(pagePath) {
  return String(pagePath).replace(/\.html$/, ".preview.png")
}

/**
 * The stylesheet the root settings.md names, as a target path, or
 * undefined when it names none. A path setting is stored from the root
 * (frontmatter.js), so `card.css` is `/card.css`.
 * @param {unknown} setting
 */
function stylesheetPath(setting) {
  if (typeof setting !== "string" || !setting.trim()) return undefined
  return setting.replace(/^\/+/, "").split("/").join(path.sep)
}

/** Said once per process. */
const warned = new Set()
function warnOnce(config, message) {
  if (warned.has(message)) return
  warned.add(message)
  config.log?.("warn", message)
}

/**
 * One preview image per written HTML page that has no image of its own
 * (an `image:`, or an image at the top of its text: per Sam, Dec 2, that
 * is the page's link preview), while the root settings.md
 * says `true` or names a stylesheet that exists, and a browser is
 * installed to draw them. Without a browser there are none, and pages
 * keep their own `image:`; that is said once.
 * @type {Votive.ProcessorStubs}
 */
function createStubs({ api, settings, config }) {
  const setting = settings.lastNonNull("fm_preview_images")
  const stylesheet = setting === true ? null : stylesheetPath(setting)
  if (stylesheet === undefined) return []
  if (stylesheet && !api.target(stylesheet)) {
    warnOnce(config, `settings.md: preview_images names ${setting}, which isn't in the project`)
    return []
  }
  if (!findBrowser()) {
    warnOnce(config, `settings.md: preview_images needs a browser to draw them, and none is installed here (${BROWSER_NAMES.join(", ")}); pages are shared with their own image meanwhile`)
    return []
  }
  const pages = api.targets({ folder: "", recursive: true })
    .filter(page => String(page.path).endsWith(".html") && page.write !== false && !page.metadata.image)
  return pages.map(page => ({
    path: String(page.path).replace(/\.html$/, SOURCE_EXTENSION),
    params: { page: page.path, stylesheet }
  }))
}

/** @type {Votive.ProcessorExpand} */
function expandStubs({ params }) {
  return { buffer: Buffer.from(JSON.stringify(params)) }
}

/**
 * Which page the image is for, and its stylesheet. Nothing is drawn
 * here: a read can't see other targets. `hash` is there from the start,
 * empty until the image is drawn: a page that reads it before then is
 * tracked, so the drawn hash rewrites the page. (Votive tracks only a
 * key that exists when it is read.)
 * @type {Votive.ProcessorRead}
 */
function readPreview(source) {
  const { page, stylesheet } = JSON.parse(source.buffer().toString())
  return { metadata: { preview_image_of: page, preview_image_stylesheet: stylesheet, hash: null } }
}

const TEXT_TYPES = {
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".js": "text/javascript",
  ".html": "text/html",
  ".json": "application/json",
  ".txt": "text/plain"
}
const BINARY_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf"
}

/**
 * Answers a request the preview page makes, from the site as it is
 * built: a text target's `data` (after its write, the written CSS or
 * SVG), anything else its file in the output folder. One of the
 * theme's sheets is served with its variables only (page.js). Every lookup goes
 * through the tracked api, so a changed stylesheet, font or image
 * draws the preview again. Undefined for a path the site doesn't have,
 * which is a 404.
 * @param {string} pathname - decoded, from the root
 * @param {Votive.PluginAPI} api
 * @param {Votive.VotiveConfig} config
 */
async function respond(pathname, api, config) {
  const relative = pathname.replace(/^\/+/, "")
  const extension = path.extname(relative).toLowerCase()
  const target = api.target(relative.split("/").join(path.sep))
  if (!target) return undefined
  if (TEXT_TYPES[extension] && typeof target.data === "string") {
    const text = extension === ".css" && isVowelStylesheet(relative) ? themeVariables(target.data) : target.data
    return { status: 200, type: `${TEXT_TYPES[extension]}; charset=utf-8`, body: Buffer.from(text) }
  }
  const outputFolder = path.resolve(config.targetFolder)
  const file = path.resolve(outputFolder, String(target.path))
  if (!file.startsWith(outputFolder + path.sep)) return undefined
  const bytes = await readFile(file).catch(() => null)
  if (!bytes) return undefined
  return { status: 200, type: TEXT_TYPES[extension] ?? BINARY_TYPES[extension] ?? "application/octet-stream", body: bytes }
}

/**
 * Draws the preview image. A page whose write hasn't run yet has no
 * `<main>` to draw: nothing is returned, and the page's write, which
 * changes its `data`, brings the image back here.
 * @type {Votive.ProcessorTransform}
 */
async function drawPreview(target, { api, settings, config }) {
  const pagePath = target.metadata?.preview_image_of
  if (!pagePath) return undefined
  const page = api.target(pagePath)
  if (!page || typeof page.data !== "string") return undefined
  // No stylesheet is `preview_images: true`: Vowel's own (page.js).
  const stylesheet = target.metadata.preview_image_stylesheet
  const sheet = stylesheet ? api.target(stylesheet) : undefined
  const href = stylesheet ? `/${String(stylesheet).split(path.sep).join("/")}${sheet?.metadata?.hash ? `?${sheet.metadata.hash}` : ""}` : undefined
  const declarations = [...frontmatterVariables(page, api), ...settingsVariables(settings, api)]
  const html = previewPage(page.data, href, declarations)
  if (!html) return undefined
  const png = await renderPNG(html, (pathname) => respond(pathname, api, config), config.log ?? (() => {}))
  return { data: png, metadata: { hash: hash("sha1", png).slice(0, 8) } }
}

/**
 * Buffer format, so the read and the transform both run in the
 * background. The transform is matched on the source's extension, so
 * it runs on preview images only, not on every `.png`.
 * @type {Votive.VotiveProcessor}
 */
const previewImages = {
  extensions: [SOURCE_EXTENSION],
  format: "buffer",
  router: ({ dir, name }) => ({ dir, name: `${name}.preview`, ext: ".png" }),
  createStubs,
  expandStubs,
  readFile: readPreview,
  transformFile: drawPreview
}

/** @type {Votive.VotivePlugin} */
const vowelPreviewImagesPlugin = {
  name: "vowel-preview-images",
  processors: [previewImages],
  // `vowel preview-image [page]`: a live view of one page's image, for
  // designing the stylesheet (dev.js).
  commands: { "preview-image": previewImage }
}

export default vowelPreviewImagesPlugin
export { respond }
