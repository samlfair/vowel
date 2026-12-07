import { readFileSync } from "node:fs"
import { transform } from "lightningcss"
import { fromHtml } from "hast-util-from-html"
import { toHtml } from "hast-util-to-html"
import { h } from "hastscript"
import { EXPECTED } from "../markdown/frontmatter.js"
import { reservedProperties } from "../markdown/metadata.js"
import { imageURL } from "../html/image.js"
import { imageSizes, isImageReference } from "../../utils.js"
import { isVowelStylesheet } from "../styles/theme.js"

/** @import * as Votive from "votive" */

/**
 * A page's preview image is drawn from a page of its own: the page's
 * metadata as its rendered `<main>` shows it - the title, and every
 * element that is a property (`itemprop`: the slogan, the date, the
 * description, the image) or a frontmatter key (`.fm_*`) - in one
 * stylesheet: the one `preview_images` names, or Vowel's own for
 * `true`. It inherits none of the page's (per Sam: an image is a
 * different medium, and a page's rules had unexpected effects there).
 * Only the theme's variables come through - its sheets are served with
 * just their `:root` rules (themeVariables) - so the palette, the font
 * stack and the heading ramp are there to draw with.
 * Not the content, nor what `<main>` holds around it (the breadcrumbs,
 * the contents, backlinks): an image is about the page, and a long
 * page's text only ran off its bottom edge. The page's
 * metadata is also there as typed CSS variables, `--frontmatter-*`,
 * and the site's name, logo, icon and wordmark as `--settings-*`, so a
 * stylesheet can place anything with `content: var(--frontmatter-title)`
 * or `background: var(--settings-logo)`.
 *
 * Taken from the page's rendered HTML (its `data` after its write), as
 * the feed and the markdown mirror take its content, rather than built a
 * second time: what the card shows can't differ from what the page does.
 */

/** A CSS string, safe inside a <style>: `</style>` in a title can't end it. */
function cssString(text) {
  return `"${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\A ").replace(/</g, "\\3C ")}"`
}

/** @param {string} url */
const cssURL = (url) => `url(${cssString(url)})`

/** The style `preview_images: true` draws with. */
export const DEFAULT_STYLE = readFileSync(new URL("../../stylesheets/PreviewImageStyles.css", import.meta.url), "utf-8")

/** A custom property's name from a key, or undefined for a key CSS can't spell. @param {string} prefix @param {string} key */
function variableName(prefix, key) {
  return /^[A-Za-z0-9_-]+$/.test(key) ? `--${prefix}-${key}` : undefined
}

/**
 * A long date in English, as the page shows it, read in UTC: a date is
 * stored as UTC midnight.
 * @param {unknown} value
 */
function longDate(value) {
  const date = new Date(String(value))
  if (isNaN(Number(date))) return undefined
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
}

/**
 * A url for a path or link: a project image as one of its published
 * copies (a png or jpeg isn't published at full size), anything else as
 * it is.
 * @param {string} value
 * @param {Votive.PluginAPI} api
 */
function urlFor(value, api) {
  return imageURL(value, api, imageSizes.at(-1)) ?? value
}

/**
 * One value as CSS, by its type: a path or a link is a `url()`, a
 * number is bare, a boolean is 1 or 0, a date and anything else that is
 * text is a string, a list of scalars is one string, comma-joined. An
 * object has no CSS form and is left out (undefined).
 * @param {unknown} value
 * @param {{ type?: string, shape?: string }} kind - votive's recorded type, and frontmatter.js's shape
 * @param {Votive.PluginAPI} api
 */
function cssValue(value, { type, shape }, api) {
  if (value === null || value === undefined) return undefined
  if (shape === "path" && typeof value === "string") return cssURL(urlFor(value, api))
  if (type === "date") {
    const formatted = longDate(value)
    return formatted ? cssString(formatted) : undefined
  }
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : undefined
  if (typeof value === "boolean") return value ? "1" : "0"
  if (typeof value === "string") return /^https?:\/\//i.test(value) ? cssURL(value) : cssString(value)
  if (Array.isArray(value) && value.every(item => ["string", "number", "boolean"].includes(typeof item))) return cssString(value.join(", "))
  return undefined
}

/** The metadata Vowel resolves for every page, whatever its frontmatter says. */
const RESOLVED = ["title", "date", "description", "image"]

/**
 * The page's `--frontmatter-*` declarations: what Vowel resolved for it
 * (its title, date, description and image, from the frontmatter or the
 * text), then every key its frontmatter declared. Each read is tracked,
 * so the image is drawn again when any of them changes.
 * @param {Votive.TargetOutput} page
 * @param {Votive.PluginAPI} api
 * @returns {string[]}
 */
export function frontmatterVariables(page, api) {
  const declared = (page.metadata.frontmatter_keys ?? []).filter(key => !RESOLVED.includes(key))
  const resolved = RESOLVED.map(key => [key, key])
  const fromFrontmatter = declared.map(key => [key, reservedProperties.includes(key) ? key : `fm_${key}`])
  return [...resolved, ...fromFrontmatter].flatMap(([key, label]) => {
    const name = variableName("frontmatter", key)
    if (!name) return []
    const value = cssValue(page.metadata[label], { type: page.types?.[label], shape: EXPECTED[key] }, api)
    return value === undefined ? [] : [`${name}: ${value};`]
  })
}

/**
 * The site's `--settings-*` declarations: its name, and the logo, icon
 * and wordmark as urls. Each is the nearest value set (lastNonNull).
 * @param {any} settings - the folder-scoped view
 * @param {Votive.PluginAPI} api
 * @returns {string[]}
 */
export function settingsVariables(settings, api) {
  const entries = [
    ["name", settings.lastNonNull("fm_name"), "string"],
    ["logo", settings.lastNonNull("logo"), "path"],
    ["icon", isImageReference(settings.lastNonNull("fm_icon")) ? settings.lastNonNull("fm_icon") : undefined, "path"],
    ["wordmark", settings.lastNonNull("wordmark"), "path"]
  ]
  return entries.flatMap(([key, value, shape]) => {
    const css = cssValue(value, { shape }, api)
    return css === undefined ? [] : [`--settings-${key}: ${css};`]
  })
}

/** Every element of a kind in a tree, in order. */
function elements(node, tagName) {
  if (!node || typeof node !== "object") return []
  const own = node.type === "element" && node.tagName === tagName ? [node] : []
  return [...own, ...(node.children ?? []).flatMap(child => elements(child, tagName))]
}

/** Whether an element in `<main>` is the page's metadata. @param {any} node */
function isMetadata(node) {
  if (node.type !== "element") return false
  if (node.tagName === "h1" || node.properties?.itemProp !== undefined) return true
  return [node.properties?.className ?? []].flat().some(name => String(name).startsWith("fm_"))
}

/** Whether a style rule is `:root` and nothing else. @param {any} rule */
const isRootRule = (rule) => rule.value.selectors.every(selector => selector.length === 1 && selector[0].type === "pseudo-class" && selector[0].kind === "root")

/** themeVariables' results, by the sheet's text: a handful of sheets, asked for by every image. */
const variablesOf = new Map()

/**
 * A stylesheet with only its `:root` rules: its variables, wherever they
 * are (in a layer, under @supports), and none of its rules for pages.
 * @param {string} css
 * @returns {string}
 */
export function themeVariables(css) {
  if (variablesOf.has(css)) return variablesOf.get(css)
  const { code } = transform({
    filename: "theme.css",
    code: Buffer.from(css),
    minify: true,
    // Undefined keeps a rule as it is; an empty list removes it.
    visitor: { Rule: { style: (rule) => isRootRule(rule) ? undefined : [] } }
  })
  const variables = code.toString()
  if (variablesOf.size > 50) variablesOf.clear()
  variablesOf.set(css, variables)
  return variables
}

/** A stylesheet link's target path, without its leading "/" or its cache buster. @param {any} link */
const linkedSheet = (link) => String(link.properties?.href ?? "").replace(/^\/+/, "").replace(/[?#].*$/, "")

/**
 * The preview image's page, or undefined when the page has no rendered
 * `<main>` yet (its write hasn't run since it was read). It links the
 * theme's sheets the page links (whose variables alone are served:
 * index.js), then the author's preview stylesheet, or Vowel's own,
 * inlined, for `true`. The author's other sheets stay out.
 * @param {string} pageHTML - the page's `data` after its write
 * @param {string | undefined} stylesheet - the author's preview stylesheet's url
 * @param {string[]} declarations - its CSS variables
 * @returns {string | undefined}
 */
export function previewPage(pageHTML, stylesheet, declarations) {
  const tree = fromHtml(pageHTML)
  const [main] = elements(tree, "main")
  if (!main) return undefined
  const [body] = elements(tree, "body")
  const links = elements(tree, "link")
    .filter(link => [link.properties?.rel].flat().includes("stylesheet"))
    .filter(link => isVowelStylesheet(linkedSheet(link)))
  const document = h(null, [
    { type: "doctype" },
    h("html", { lang: "en" }, [
      h("head", [
        h("meta", { charset: "utf-8" }),
        // No favicon request.
        h("link", { rel: "icon", href: "data:," }),
        h("style", `:root {\n${declarations.map(line => `  ${line}`).join("\n")}\n}`),
        ...links.map(link => h("link", { rel: "stylesheet", href: link.properties.href })),
        stylesheet ? h("link", { rel: "stylesheet", href: stylesheet }) : h("style", DEFAULT_STYLE)
      ]),
      h("body", { className: body?.properties?.className }, [{ ...main, children: main.children.filter(isMetadata) }])
    ])
  ])
  return toHtml(document)
}
