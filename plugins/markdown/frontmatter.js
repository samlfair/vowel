import yaml, { LineCounter } from "yaml"
import path from "node:path"
import { fromMarkdown } from "mdast-util-from-markdown"
import extractDate from "../../extractDate.js"
import { sourceLocation, isImageReference } from "../../utils.js"
import { LAYOUTS, DEPRECATED_THEMES } from "../styles/theme.js"

/**
 * How vowel handles a frontmatter block. Stated once, here, per Sam
 * (Sept 19); votive's side of the same policy is `votive/lib/attempt.js`.
 *
 * 1. **YAML that does not parse is not frontmatter.** The block goes
 *    back into the content as the markdown it would have been without
 *    the frontmatter extension - the `---` lines are thematic breaks,
 *    the lines between them prose - and an error names the file and the
 *    parser's complaint. Nothing is inferred from it. (`readFrontmatter`)
 *
 * 2. **A value that is not what vowel expects is logged and coerced.**
 *    `EXPECTED` below is the contract, one entry per key vowel reads:
 *    the shape it wants and how a wrong one is coerced. A coercion that
 *    can recover a value does (`title: [a, b]` → "a, b"; `tags: x` →
 *    ["x"]; `image: {src: x}` → "x"; `date: 03/04/2026` → ISO); one that
 *    cannot drops the key (`date: Thursday`), so downstream code never
 *    sees a shape it did not ask for. Either way one error line names
 *    the file, the key and what was found. Keys not in the table are the
 *    author's own and are stored as written. (`coerce`)
 *
 *    **An empty key is not set**, and is no error: `domain:` (YAML's
 *    null, also `~` or `null`) is stored as null, which every reader
 *    treats as it treats a missing key. Kept, not dropped, because the
 *    two differ: an empty key in a subfolder's settings.md means "none
 *    here" and hides its parent's value (`lastNonNull` stops at it), and
 *    an empty `domain:` is a placeholder the root settings.md warns
 *    about (per Sam, Nov 6). `false` for a text key is empty too
 *    (`domain: false` was the domain "false"), except that `domain:
 *    false` says the site has none, and isn't warned about.
 *
 * 3. **A path is a URL path from the root.** `logo: x.svg` and
 *    `logo: /x.svg` both mean `/x.svg`; `./x.svg` is resolved against
 *    the file's own folder. Lowercased, because every url vowel routes
 *    is. (`resolvePath`)
 *
 * A filename vowel cannot route (a malformed `##` marker) is the
 * router's to refuse; votive logs the refusal and ignores the file.
 */

/**
 * @typedef {"string" | "date" | "path" | "paths" | "path or true" | "boolean" | "number" | "strings" | "theme" | "links" | "publication" | "object" | "status" | "icon" | "layout"} Shape
 */

/**
 * A page's visibility. `published` is the default. `hidden` writes the
 * page but lists it nowhere - no menu, listing, sitemap, feed or record.
 * `draft` skips the page entirely.
 * `deleted` skips it too, and tells `atproto-publish` to delete its
 * record.
 */
const STATUSES = ["published", "draft", "hidden", "deleted"]

/**
 * The keys vowel reads and the shape each one has. Everything else in a
 * frontmatter block is the author's own data.
 * @type {Record<string, Shape>}
 */
const EXPECTED = {
  title: "string",
  breadcrumb: "string",
  description: "string",
  slogan: "string",
  name: "string",
  author: "string",
  domain: "string",
  date: "date",
  image: "path",
  image_alt: "string",
  logo: "path",
  wordmark: "path",
  icon: "icon",
  fallback_image: "path",
  preview_images: "path or true",
  styles: "paths",
  tags: "strings",
  aliases: "strings",
  status: "status",
  html_file: "boolean",
  markdown_mirror: "boolean",
  rss_item: "boolean",
  sitemap_item: "boolean",
  global_nav_item: "boolean",
  local_nav_item: "boolean",
  shoutout: "boolean",
  feed_limit: "number",
  position: "number",
  theme: "theme",
  layout: "layout",
  social_links: "links",
  robots: "object",
  atproto_did: "string",
  atproto_lexicon: "string",
  atproto_content: "string",
  atproto_interactions: "strings",
  atproto_hide: "strings",
  atproto_publication: "publication",
  cloudflare_project: "string",
  atproto_pds: "string"
}

/** @param {unknown} value */
const isScalar = (value) => ["string", "number", "boolean"].includes(typeof value)

/** @param {unknown} value */
const isPlainObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)

/**
 * A date in whatever shape it was written - a Date the parser made,
 * "2026-03-04", "January 5, 1000" - as ISO, or undefined when it is not
 * one. ISO sorts lexically (orderBy relies on it) and toISOString pads
 * the year, so 0999 sorts before 1000.
 * @param {unknown} value
 */
function toISODate(value) {
  const parsed = value instanceof Date ? value : isScalar(value) ? extractDate(String(value)) : null
  if (!parsed || isNaN(Number(parsed))) return undefined
  return parsed.toISOString()
}

/**
 * A URL path from the root, read the way a browser reads a path (per
 * Sam, Oct 30): `/x` is from the root, and `x`, `./x` and `../x` are
 * from the file's own folder. `~/x` is a source path from the project's
 * root, as in a card or a listing (Nov 20). A url is left alone.
 * @param {string} value
 * @param {string} folder - the file's folder, project-relative ("" at the root)
 */
function resolvePath(value, folder) {
  const trimmed = value.trim()
  if (/^[a-z]+:/i.test(trimmed)) return trimmed
  if (trimmed.startsWith("~/")) return path.posix.join("/", trimmed.slice(2)).toLowerCase()
  if (trimmed.startsWith("/")) return path.posix.join("/", trimmed).toLowerCase()
  return path.posix.join("/", folder.split(path.sep).join("/"), trimmed).toLowerCase()
}

/**
 * One value against one shape. Returns the value to store, or undefined
 * to drop the key; `problem` says what was wrong when it was.
 * @param {Shape} shape
 * @param {unknown} value
 * @param {string} folder
 * @returns {{ value: unknown, problem?: string, level?: "warn" }} - a problem is an error unless it says `warn`
 */
function coerceOne(shape, value, folder) {
  if (shape === "string") {
    if (typeof value === "string") return { value }
    // `false` is an empty key (per Sam, Nov 6). `true` names no text: it
    // made `domain: true` the domain "true".
    if (value === false) return { value: null }
    if (value === true) return { value: undefined, problem: "expected text, got true" }
    if (isScalar(value) || value instanceof Date) return { value: String(value), problem: `expected text, got ${typeof value}` }
    if (Array.isArray(value) && value.every(isScalar)) return { value: value.map(String).join(", "), problem: "expected text, got a list" }
    return { value: undefined, problem: `expected text, got ${Array.isArray(value) ? "a list" : "an object"}` }
  }
  if (shape === "date") {
    const iso = toISODate(value)
    if (iso !== undefined) return { value: iso }
    return { value: undefined, problem: `expected a date, got ${JSON.stringify(value)}` }
  }
  // `preview_images`: `true` is Vowel's own style, a path the author's.
  if (shape === "path or true") {
    if (value === true) return { value: true }
    if (value === false) return { value: null }
    if (typeof value === "string" && value.trim()) return { value: resolvePath(value, folder) }
    return { value: undefined, problem: `expected true or a path, got ${JSON.stringify(value)}` }
  }
  if (shape === "path") {
    if (typeof value === "string" && value.trim()) return { value: resolvePath(value, folder) }
    const inner = isPlainObject(value) ? [value.src, value.url, value.path].find(candidate => typeof candidate === "string") : Array.isArray(value) ? value.find(candidate => typeof candidate === "string") : undefined
    if (inner) return { value: resolvePath(inner, folder), problem: `expected a path, got ${Array.isArray(value) ? "a list" : "an object"}; using "${inner}"` }
    return { value: undefined, problem: `expected a path, got ${JSON.stringify(value)}` }
  }
  // An image reference is a path, resolved as `image` is; anything else
  // is text, which the page shows as a property (per Sam, Dec 7).
  if (shape === "icon") {
    if (isImageReference(value)) return coerceOne("path", value, folder)
    if (typeof value === "string" && value.trim()) return { value: value.trim() }
    if (typeof value === "number") return { value: String(value) }
    return coerceOne("path", value, folder)
  }
  // Vowel reads no `layout` (per Sam, Dec 9): each layout is a theme
  // now. One of their names was 0.9.0-beta.7's layout, and is pointed at
  // its theme; any other value is the author's own, kept without a
  // warning, since a site from Jekyll or Hugo has `layout: post` on
  // every page.
  if (shape === "layout") {
    const name = typeof value === "string" ? value.trim().toLowerCase() : undefined
    if (name && LAYOUTS.includes(name)) return { value, level: "warn", problem: `layouts are themes now: write \`theme: ${name}\` instead; this one is ignored` }
    return { value }
  }
  if (shape === "paths") {
    const values = Array.isArray(value) ? value : [value]
    const kept = values.filter(item => typeof item === "string" && item.trim()).map(item => resolvePath(item, folder))
    if (!kept.length) return { value: undefined, problem: `expected a path or a list of paths, got ${JSON.stringify(value)}` }
    return kept.length === values.length ? { value: kept } : { value: kept, problem: "expected a list of paths; dropped what was not" }
  }
  if (shape === "boolean") {
    if (typeof value === "boolean") return { value }
    const word = String(value).trim().toLowerCase()
    if (["true", "yes", "1", "on"].includes(word)) return { value: true, problem: `expected true or false, got ${JSON.stringify(value)}` }
    if (["false", "no", "0", "off"].includes(word)) return { value: false, problem: `expected true or false, got ${JSON.stringify(value)}` }
    return { value: undefined, problem: `expected true or false, got ${JSON.stringify(value)}` }
  }
  if (shape === "number") {
    if (typeof value === "number" && Number.isFinite(value)) return { value }
    const parsed = Number(value)
    if (typeof value === "string" && value.trim() && Number.isFinite(parsed)) return { value: parsed, problem: `expected a number, got text` }
    return { value: undefined, problem: `expected a number, got ${JSON.stringify(value)}` }
  }
  if (shape === "strings") {
    if (Array.isArray(value)) {
      const kept = value.filter(isScalar).map(String)
      return kept.length === value.length ? { value: kept } : { value: kept, problem: "expected a list of text; dropped what was not" }
    }
    if (isScalar(value)) return { value: [String(value)], problem: "expected a list, got one value" }
    return { value: undefined, problem: `expected a list, got ${JSON.stringify(value)}` }
  }
  // `default` is the blog's old name, read as `blog` with a warning.
  if (shape === "theme") {
    const written = typeof value === "string" ? value : isPlainObject(value) ? value.name : undefined
    const renamed = typeof written === "string" ? DEPRECATED_THEMES[written.trim().toLowerCase()] : undefined
    if (renamed) return { value, level: "warn", problem: `the \`${written}\` theme is \`${renamed}\` now; write \`${renamed}\`, or \`docs\` or \`wiki\`` }
    if (typeof value === "string") return { value }
    if (isPlainObject(value)) return { value }
    return { value: undefined, problem: `expected a theme name or an object, got ${JSON.stringify(value)}` }
  }
  if (shape === "links") {
    if (!Array.isArray(value)) return { value: undefined, problem: "expected a list of links" }
    const kept = value
      .filter(link => isPlainObject(link) && typeof link.url === "string")
      .map(link => typeof link.icon === "string" ? { ...link, icon: resolvePath(link.icon, folder) } : link)
    return kept.length === value.length ? { value: kept } : { value: kept, problem: "expected every link to have a url; dropped those without" }
  }
  if (shape === "publication") {
    if (!isPlainObject(value)) return { value: undefined, problem: `expected an object with description and icon, got ${JSON.stringify(value)}` }
    const { description, icon, ...rest } = value
    const kept = {
      ...rest,
      ...(typeof description === "string" ? { description } : {}),
      ...(typeof icon === "string" && icon.trim() ? { icon: resolvePath(icon, folder) } : {})
    }
    const wrong = [
      ...(description === undefined || typeof description === "string" ? [] : ["description is not text"]),
      ...(icon === undefined || (typeof icon === "string" && icon.trim()) ? [] : ["icon is not a path"])
    ]
    return wrong.length ? { value: kept, problem: `${wrong.join(", ")}; dropped` } : { value: kept }
  }
  if (shape === "status") {
    // One of vowel's four controls the page. Anything else is the
    // author's own `status` - a digital garden's "evergreen" or
    // "growing" - kept as written, the page published as usual.
    const word = typeof value === "string" ? value.trim().toLowerCase() : undefined
    if (STATUSES.includes(word)) return { value: word }
    return { value }
  }
  if (shape === "object") {
    if (isPlainObject(value)) return { value }
    return { value: undefined, problem: `expected an object, got ${JSON.stringify(value)}` }
  }
  return { value }
}

/**
 * The block's values, each known key checked against EXPECTED. Returns
 * a new object; keys coerced away are absent from it, and an empty key
 * is null.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} filePath - project-relative, for the error line
 * @param {string} folder - the folder paths resolve against
 * @param {(message: string) => void} report
 * @param {Record<string, Point>} [points] - each key's place in the file,
 *   so the error line names it
 */
function coerce(frontmatter, filePath, folder, report, points = {}) {
  const result = {}
  for (const key in frontmatter) {
    const shape = EXPECTED[key]
    if (!shape || frontmatter[key] === null) {
      result[key] = frontmatter[key]
      continue
    }
    const { value, problem, level } = coerceOne(shape, frontmatter[key], folder)
    if (problem) report(`${sourceLocation(filePath, points[key])}: \`${key}:\` ${problem}${value === undefined ? "; ignoring it" : ""}`, level)
    if (value !== undefined) result[key] = value
  }
  return result
}

/** @typedef {{ line: number, column: number }} Point */

/**
 * A point in the YAML, as a point in the file: the block's first line
 * is the one after its opening `---`.
 * @param {object} node - the `yaml` node
 * @param {{ line: number, col: number }} [linePos] - yaml's, 1-based
 * @returns {Point | undefined}
 */
function filePoint(node, linePos) {
  const start = node.position?.start
  if (!start || !linePos) return undefined
  return { line: start.line + linePos.line, column: linePos.col }
}

/**
 * Where each top-level key is written, in the file.
 * @param {object} node - the `yaml` node
 * @param {import("yaml").Document} document
 * @param {LineCounter} lines
 * @returns {Record<string, Point>}
 */
function keyPoints(node, document, lines) {
  const items = yaml.isMap(document.contents) ? document.contents.items : []
  const located = items
    .filter(item => yaml.isScalar(item.key) && item.key.range)
    .map(item => [String(item.key.value), filePoint(node, lines.linePos(item.key.range[0]))])
  return Object.fromEntries(located)
}

/**
 * Where each top-level key of a frontmatter block is written, for a
 * warning about a key that is read somewhere else (a settings.md's
 * `title:`). Parses the block again, so it is for the rare warning,
 * not for every read.
 * @param {object} node - the `yaml` node
 * @returns {Record<string, Point>}
 */
function frontmatterPoints(node) {
  const lines = new LineCounter()
  const document = yaml.parseDocument(node.value, { lineCounter: lines, logLevel: "error" })
  return keyPoints(node, document, lines)
}

/**
 * One top-level key's value as the YAML says it, before coerce(): for a
 * warning that has to tell `false` from an empty key, which are both
 * null once coerced. Parses the block again, like frontmatterPoints.
 * @param {object} node - the `yaml` node
 * @param {string} key
 */
function writtenValue(node, key) {
  const document = yaml.parseDocument(node.value, { logLevel: "error" })
  return document.errors.length ? undefined : document.toJS()?.[key]
}

/**
 * Parses a frontmatter node, with each key's place in the file. On a
 * parse error the node is replaced in the tree by the markdown it would
 * have been - rule 1 above - and nothing is returned.
 * @param {object} tree - the mdast root
 * @param {object} node - its `yaml` child
 * @param {string} filePath
 * @param {(message: string) => void} report
 * @returns {{ values: Record<string, unknown>, points: Record<string, Point> } | undefined}
 */
function parseFrontmatter(tree, node, filePath, report) {
  // logLevel "error": yaml otherwise prints its own warnings through
  // process.emitWarning, naming no file - `date: {{ date }}` printed
  // "Keys with collection values will be stringified". A value vowel
  // reads is checked by coerce(), which reports it with the path.
  const lines = new LineCounter()
  const document = yaml.parseDocument(node.value, { lineCounter: lines, logLevel: "error" })
  const [error] = document.errors
  if (error) {
    // Its own "at line 1, column 17" counts from the block, not the file.
    const detail = String(error.message).split("\n")[0].replace(/ at line \d+, column \d+:?$/, "")
    report(`${sourceLocation(filePath, filePoint(node, error.linePos?.[0]))}: frontmatter could not be parsed (${detail}); rendering it as content`)
    return asContent(tree, node)
  }
  const parsed = document.toJS()
  if (parsed === null || parsed === undefined) return { values: {}, points: {} }
  if (!isPlainObject(parsed)) {
    report(`${sourceLocation(filePath, node.position?.start)}: frontmatter is ${Array.isArray(parsed) ? "a list" : "a single value"}, not a mapping; rendering it as content`)
    return asContent(tree, node)
  }
  return { values: parsed, points: keyPoints(node, document, lines) }
}

/**
 * Puts a block back as content: `---`, its lines, `---`, parsed as
 * ordinary markdown, in the node's place.
 * @param {object} tree
 * @param {object} node
 */
function asContent(tree, node) {
  const replacement = fromMarkdown(`---\n${node.value}\n---\n`).children
  tree.children.splice(tree.children.indexOf(node), 1, ...replacement)
  return undefined
}

export { EXPECTED, STATUSES, coerce, coerceOne, parseFrontmatter, frontmatterPoints, writtenValue, resolvePath, toISODate }
