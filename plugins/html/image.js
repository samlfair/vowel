import { testURL, imageSizes, imageExts } from "./../../utils.js"
import { faviconPath, rasterPath } from "../images/index.js"
import path from "node:path"
import { h } from 'hastscript'
import * as unpic from "unpic"

/** @import * as Votive from "votive" */

/**
 * The image target a path names, from the root. Lowercased: every vowel
 * target path is (config.js's router), and the author may well have
 * typed the file's real name.
 * @param {string} imagePath
 * @param {import("votive").PluginAPI} api
 */
function findImage(imagePath, api) {
  const relativePath = (imagePath.startsWith("/") ? path.relative("/", imagePath) : imagePath).toLowerCase()
  return api.target(relativePath)
}

/**
 * The derivative to link where one file goes rather than a srcset: in
 * the image's own format, the narrowest at least `size` wide, else the
 * widest there is. An image narrower than the largest of imageSizes has
 * no derivative wider than itself (plugins/images), so asking for 1920
 * gets its own width. Undefined for an image without derivatives
 * (plugins/images: a format that isn't optimized, the root favicon.png,
 * or an image not read yet).
 * @param {any} image - the image's target
 * @param {number} size
 */
function derivativeURL(image, size) {
  const format = path.extname(image.path).slice(1)
  // Smallest first: the read lists each format's widths in order.
  const ownFormat = image.metadata?.derivatives?.filter(entry => entry.format === format)
  if (!ownFormat?.length) return
  const derivative = ownFormat.find(entry => entry.size >= size) ?? ownFormat.at(-1)
  return "/" + derivative.path
}

/**
 * The url to link an image as the page's favicon: the square copy the
 * images plugin makes of a png or jpeg (`favicon-<hash>.png`), else what
 * imageURL gives, the smallest derivative or the path as it is (an SVG).
 * A tracked read, so the square copy is linked once it exists.
 * @param {string | undefined} imagePath - from the root
 * @param {import("votive").PluginAPI} api
 */
function faviconURL(imagePath, api) {
  if (!imagePath || testURL(imagePath) || !/\.(png|jpe?g)$/i.test(imagePath)) return imagePath
  const image = findImage(imagePath, api)
  const square = image?.metadata?.hash ? api.target(faviconPath(image.metadata.hash)) : undefined
  if (square) return "/" + square.path
  return imageURL(imagePath, api, imageSizes[0])
}

/**
 * The square PNG copy the images plugin makes of an icon or a logo
 * (`favicon-<hash>.png`), for `apple-touch-icon`: iOS and Safari's
 * fallbacks want a PNG, whatever the icon is. Undefined for anything
 * without one: an external url, a format that gets no copy, an image
 * not read yet. A tracked read, so it is linked once it exists.
 * @param {string | undefined} imagePath - from the root
 * @param {import("votive").PluginAPI} api
 */
function touchIconURL(imagePath, api) {
  if (!imagePath || testURL(imagePath) || !/\.(png|jpe?g|svg)$/i.test(imagePath)) return undefined
  const image = findImage(imagePath, api)
  const square = image?.metadata?.hash ? api.target(faviconPath(image.metadata.hash)) : undefined
  return square ? "/" + square.path : undefined
}

/**
 * The url to put where an image must be a raster: `og:image`, which
 * link previews don't draw as SVG. An SVG is its PNG copy
 * (plugins/images), or the SVG itself until the copy has been drawn,
 * which rewrites the page; anything else is imageURL's.
 * @param {string | undefined} imagePath - from the root
 * @param {import("votive").PluginAPI} api
 * @param {number} size - one of imageSizes
 */
function rasterURL(imagePath, api, size) {
  if (!imagePath || testURL(imagePath) || !/\.svg$/i.test(imagePath)) return imageURL(imagePath, api, size)
  const copy = rasterPath(findImage(imagePath, api))
  const raster = copy ? api.target(copy) : undefined
  return raster ? "/" + raster.path : imagePath
}

/**
 * The url to put where an image path goes as one file - og:image, the
 * logo, an icon. A png or jpeg is not published at full size
 * (plugins/images), so the path names a derivative; anything else, an
 * external url included, is returned as it is. A tracked read, so the
 * page is rewritten when the image is read or changes.
 * @param {string | undefined} imagePath - from the root
 * @param {import("votive").PluginAPI} api
 * @param {number} size - one of imageSizes
 */
function imageURL(imagePath, api, size) {
  if (!imagePath || testURL(imagePath) || !/\.(png|jpe?g)$/i.test(imagePath)) return imagePath
  const image = findImage(imagePath, api)
  if (!image) return imagePath
  return derivativeURL(image, size) ?? imagePath
}

/**
 * The page image's dominant color as a style for the element that
 * holds it - a page's <main>, a card's <article> - so CSS outside the
 * image can use it (text that contrasts with it, say). The <picture>
 * carries it too, for its own placeholder. Nothing here decides that
 * anything should use it. Undefined for no image, an external one, or
 * one not read yet.
 * @param {string | undefined} imagePath - from the root
 * @param {import("votive").PluginAPI} api
 */
function dominantStyle(imagePath, api) {
  if (!imagePath || testURL(imagePath)) return
  const dominant = findImage(imagePath, api)?.metadata.dominant
  if (!dominant) return
  return `--color-image-dominant: ${dominant}`
}

/**
 * @param {string} imagePath
 * @param {import("votive").PluginAPI} api
 * @param {string} alt
 * @param {boolean} [itemprop]
 */
function createDynamicImage(imagePath, api, alt, itemprop) {
  const parsed = path.parse(imagePath);
  const isURL = testURL(imagePath)
  const isImg = !parsed.ext.search(/^.(png|jpeg|jpg)$/);

  if (isURL) {
    const parsedImageURL = unpic.parseUrl(imagePath)
    if (parsedImageURL) {

      const sources = [...imageExts, "jpeg"].map((format, index) => {

        const isImg = index === imageExts.length
        // TODO: Ignore images that have options already specified
        const urls = imageSizes.map(size => {
          return unpic.transformUrl({
            format: format,
            url: parsedImageURL.src,
            provider: parsedImageURL.cdn,
            width: size
          })
        })

        const sizes = urls.map((url, index) => `${url} ${imageSizes[index]}w`).join(", ")

        // `type` is a <source> attribute; on an <img> it is invalid.
        return h(isImg ? "img" : "source", {
          type: isImg ? undefined : "image/" + format,
          srcset: sizes,
          src: isImg && urls.at(-1),
          loading: isImg && "lazy",
          sizes: "100vw",
          alt: isImg && alt
        })
      })

      return h("picture", { itemprop: itemprop && "image" }, sources)
    }
  }

  if (!isImg) return

  const image = findImage(imagePath, api)
  if (!image) return
  // An image without derivatives is published as it is (the root
  // favicon.png), and a plain <img> links it. The tracked read of
  // `derivatives` rewrites this page if they arrive.
  const { derivatives } = image.metadata
  if (!derivatives) return h("img", { src: "/" + image.path, alt, loading: "lazy" })
  // One group per format, in the order the read lists them, which is
  // <picture> order: avif, webp, then the image's own format as the <img>.
  const formats = [...new Set(derivatives.map(entry => entry.format))]
    .map(format => derivatives.filter(entry => entry.format === format))

  // Intrinsic size, measured at read (plugins/images): the browser
  // reserves the right box before the bytes arrive, and the reset's
  // `img { height: auto }` keeps the ratio when the width is capped.
  const { width, height, dominant, placeholder } = image.metadata

  const sources = formats.map((format, index) => {
    const isImg = index === formats.length - 1

    const sizes = format.map(entry => `/${entry.path} ${entry.size}w`).join(", ")
    const type = "image/" + format[0].format
    return h(isImg ? "img" : "source", {
      type: isImg ? undefined : type,
      srcset: sizes,
      loading: isImg && "lazy",
      src: isImg && "/" + format.at(-1).path,
      sizes: "100vw",
      width: isImg && width,
      height: isImg && height,
      alt: isImg && alt
    })
  })

  // Two values for a stylesheet to show behind the image while it loads:
  // its dominant color, and a tiny blurry copy (plugins/images; none
  // for an image with transparency). Nothing here decides that it should.
  const style = [
    dominant && `--color-image-dominant: ${dominant}`,
    // Unquoted: base64 has no character url() needs quoted, and the
    // minifier would spell each quote as `&#34`.
    placeholder && `--url-image-placeholder: url(${placeholder})`
  ].filter(Boolean).join("; ")
  return h("picture", {
    itemprop: itemprop && "image",
    style: style || undefined
  }, sources)
}

export { dominantStyle, imageURL, derivativeURL, faviconURL, rasterURL, touchIconURL }
export default createDynamicImage