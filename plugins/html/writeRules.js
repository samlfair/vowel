import path from "node:path"
import { h } from "hastscript"
import { toText } from "hast-util-to-text"
import GithubSlugger from "github-slugger"
import { createVisitor, SKIP } from "../markdown/visitor.js"
import { showPages, isPageWithoutFile, imageSizes, sourceLocation, pageClasses, sortPages, targetURL, ORDERINGS } from "../../utils.js"
import { globClasses, alertLabel, DEFAULT_COLUMN } from "./editor/directives.js"
import createDynamicImage, { derivativeURL } from "./image.js"
import { highlightCode } from "./highlighting.js"
import { renderDiagram } from "./diagrams.js"
import { displayPath } from "../../secretPaths.js"
import { isExternalURL, externalProperties } from "./externalLinks.js"
import { HEADING_ID_PREFIX, headingAnchor, withHeadingAnchor } from "./headingIds.js"
import { parseFilter, allOf } from "./globFilter.js"

/**
 * The page's source, at the node a warning is about (utils.js). Nodes
 * parsed from the page carry their line and column; a node the build
 * made does not, and the warning names the file alone.
 * @param {any} node
 * @param {any} target
 */
const at = (node, target) => sourceLocation(target.source ?? target.path, node?.position?.start)

/**
 * The write walk: one pass over a page's hast for everything that
 * renders against other targets, settings or the url store - which is
 * why it is here and not at read (a read runs before its neighbors
 * exist) or at transform (a transform runs once per read and never
 * again; a write re-runs whenever the page is stale, which is exactly
 * when a note, icon or preview it was waiting for has arrived).
 *
 * Context: `{ target, api, config, settings, makeHeader, makeTable,
 * cardProperties, highlighted, removedReferences? }`. `highlighted` is set by the highlight rule so the
 * write can link the highlight stylesheet only on pages that need it.
 */


/** @param {any} node */
const isElement = (node) => node?.type === "element"

/** @param {any} node @param {string} name */
const hasClass = (node, name) => Array.isArray(node.properties?.className) && node.properties.className.includes(name)

/** A paragraph whose only content is one text node. */
const soleText = (node) => isElement(node) && node.tagName === "p" && node.children?.length === 1 && typeof node.children[0]?.value === "string"
  ? node.children[0].value
  : null

/** A footnote's link back to where it was referenced, which GFM puts at the end of its last paragraph. */
const isBackLink = (node) => isElement(node) && node.tagName === "a" && "dataFootnoteBackref" in (node.properties ?? {})

/**
 * The text of a paragraph that could be a link preview: its one text
 * node, or, in a footnote, its one text node before the back-links.
 * @param {any} node
 */
function previewText(node) {
  if (!isElement(node) || node.tagName !== "p") return null
  const [first, ...rest] = node.children ?? []
  if (typeof first?.value !== "string") return null
  const onlyBackLinks = rest.every(child => isBackLink(child) || (child.type === "text" && !child.value.trim()))
  return onlyBackLinks && (rest.length === 0 || rest.some(isBackLink)) ? first.value.trim() : null
}

/**
 * What an unresolved path is written as: itself, unless it names a
 * secret page by its salt (`./members##salt/x.md`), which never reaches
 * the output, so it is `/404` instead (per Sam).
 * @param {string} value
 */
const unresolvedPath = (value) => value.includes("##") ? "/404" : value

/** A url this site would serve: not another site, not an anchor, not mailto: and the like. */
const isInternal = (url) => typeof url === "string"
  && url !== ""
  && !/^[a-z][a-z0-9+.-]*:/i.test(url)
  && !url.startsWith("//")
  && !url.startsWith("#")
  && !url.startsWith("?")

/**
 * A url split into its path, decoded, and what follows it (`?query`,
 * `#anchor`). `##` is a secret segment's marker, not an anchor, so it
 * is kept in the path.
 * @param {string} url
 */
function splitURL(url) {
  const masked = url.replaceAll("##", "\0\0")
  const end = masked.search(/[?#]/)
  const cut = end === -1 ? url.length : end
  return { pathname: decodeURIComponent(url.slice(0, cut)), suffix: url.slice(cut) }
}

/**
 * A path as the browser resolves it from this page: `pic.jpg` on
 * /blog/post is /blog/pic.jpg. Decoded, from the root. `#` is encoded
 * on the way in, so a secret segment's `##` stays in the path.
 * @param {string} pathname - decoded, no query or anchor
 * @param {any} target - the page
 */
function fromPage(pathname, target) {
  const base = new URL(targetURL(target), "thismessage://")
  return decodeURIComponent(new URL(pathname.replaceAll("#", "%23"), base).pathname)
}

/**
 * The target a browser would get for this url from this page, or null
 * for a 404: resolved against the page's own url, then looked up as a
 * file (`/pic.jpg`, `/feed.xml`) or a page (`/about` is about.html). A
 * tracked read, so a page that appears later rewrites the one linking
 * to it.
 * @param {string} pathname - decoded, no query or anchor
 * @param {{ target: any, api: any }} context
 */
function servedTarget(pathname, { target, api }) {
  const resolved = fromPage(pathname, target)
  const trimmed = resolved.length > 1 ? resolved.replace(/\/+$/, "") : resolved
  if (trimmed === "/") return api.target("index.html")
  const file = trimmed.slice(1).split("/").join(path.sep)
  return api.target(file) ?? api.target(`${file}.html`)
}

/** Per config: the extensions its plugins read in the background. */
const backgroundExtensions = new WeakMap()

/**
 * Whether a missing path may only be not read *yet*: a file in the
 * background (format "buffer": images, fonts, documents, video) has no
 * target until its deferred read, which on a cold build runs after the
 * first write pass. A miss there is not a 404, and warning about it
 * flagged 71 of 98 links and images on style-builder whose files were
 * there. So those go unwarned; the miss is tracked, and the page is
 * rewritten with the right link when the file is read. A page link or
 * a wikilink (markdown, read before any write) still warns.
 * @param {string} pathname
 * @param {any} config
 */
function readInBackground(pathname, config) {
  if (!backgroundExtensions.has(config)) {
    const processors = (config.plugins ?? []).flatMap(plugin => plugin.processors ?? [])
    const extensions = processors.filter(processor => processor.format === "buffer").flatMap(processor => processor.extensions ?? [])
    backgroundExtensions.set(config, new Set(extensions))
  }
  return backgroundExtensions.get(config).has(path.extname(pathname).toLowerCase())
}

/**
 * A link to this site is an ordinary link (per Sam, Nov 20): checked as
 * the url a browser would request from this page (`/about`, `about`,
 * `./post.md`), and rewritten to where that target is served (a png's
 * largest derivative, a page's pretty url). It is never looked up by
 * source path: that is for the paths Vowel itself resolves, a reference
 * card or a listing (`directive`). A link that goes nowhere is warned
 * about and left as written: the author's to fix, not a reason to stop
 * the build. A file read in the background isn't (readInBackground).
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const internalLink = {
  name: "internalLink",
  test: (node) => isElement(node) && node.tagName === "a" && !hasClass(node, "wikilink") && isInternal(node.properties?.href),
  transform: (node, index, parent, context) => {
    const { target, api, config } = context
    const href = node.properties.href
    const { pathname, suffix } = splitURL(href)
    const found = servedTarget(pathname, context)
    if (!found) {
      if (!readInBackground(pathname, config)) config.log?.("warn", `${at(node, target)}: link to ${href} matches no page`)
      node.properties.href = unresolvedPath(href)
      return
    }
    // A link to a png or jpeg opens its largest derivative: the
    // original is not published (image.js). A page's anchor is a
    // heading's (headingIds.js); a file's, like a pdf's `#page=2`, isn't.
    const anchored = found.extension === ".html" ? withHeadingAnchor(suffix) : suffix
    node.properties.href = (derivativeURL(found, imageSizes.at(-1)) ?? targetURL(found)) + anchored
  }
}

/**
 * `[x](#kerning)`, an anchor on this page: a heading's, so `#heading_kerning`
 * (headingIds.js). In place, so the walk goes on into its text.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const anchorLink = {
  name: "anchorLink",
  test: (node) => isElement(node) && node.tagName === "a" && typeof node.properties?.href === "string" && node.properties.href.startsWith("#"),
  transform: (node) => {
    node.properties.href = "#" + headingAnchor(node.properties.href.slice(1))
  }
}

/**
 * A link to another site opens in a new tab (externalLinks.js). Any
 * absolute link matches; one to the site's own domain is left as it
 * is, which a test can't tell, since only the transform has the
 * settings. In place, so the walk goes on into its text.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const externalLink = {
  name: "externalLink",
  test: (node) => isElement(node) && node.tagName === "a" && /^(https?:)?\/\//i.test(node.properties?.href ?? ""),
  transform: (node, index, parent, { settings }) => {
    if (!isExternalURL(node.properties.href, settings?.lastNonNull?.("fm_domain"))) return
    node.properties = externalProperties(node.properties)
  }
}

/**
 * A note by name, the way Obsidian finds it - as best we can guess
 * (Sam, Sept 19):
 *
 * - by **filename without extension, case-insensitively**, whatever
 *   folder it is in (`[[Hello World]]` finds `hello world.md` and
 *   `Hello World.md`, never `hello-world.md`), or by one of the note's
 *   `aliases:`;
 * - a **path** narrows it: `[[notes/twin]]` wants a `twin` whose folder
 *   path ends in `notes`, from the vault root or any folder above it;
 * - when several still match, **the nearest wins**: the linking page's
 *   own folder, then the longest shared folder prefix, then the
 *   shortest path, then alphabetical.
 *
 * A filtered listing on `note_key`/`note_aliases` (metadata.js), so a
 * note that appears later restales this page and the write runs again.
 * @param {string} name
 * @param {{ api: any, target: any }} context
 */
function resolveNote(name, { api, target }) {
  const segments = name.trim().replace(/^\/+/, "").split("/").map(segment => segment.trim().toLowerCase()).filter(Boolean)
  const key = segments.at(-1)
  if (!key) return null
  const folderHint = segments.slice(0, -1).join("/")

  const candidates = api.targets({
    folder: "",
    recursive: true,
    query: { "|": { note_key: key, note_aliases: { "~": key } } }
  }).filter(candidate => (
    candidate.write !== false
    && candidate.extension === ".html"
    && candidate.path !== target.path
    && (!folderHint || sourceFolder(candidate).endsWith(folderHint))
  ))

  const here = target.dir.split(path.sep).join("/")
  const rank = (candidate) => {
    const there = candidate.dir.split(path.sep).join("/")
    return [there === here ? 0 : 1, -sharedPrefix(here, there), candidate.path.length, candidate.path]
  }
  return candidates.sort((a, b) => {
    const [ad, as, al, ap] = rank(a)
    const [bd, bs, bl, bp] = rank(b)
    return ad - bd || as - bs || al - bl || (ap < bp ? -1 : ap > bp ? 1 : 0)
  })[0] ?? null
}

/** A candidate's source folder as the author sees it: salts stripped, lowercase, forward slashes. */
function sourceFolder(candidate) {
  const source = candidate.source ? displayPath(candidate.source) : candidate.path
  return path.dirname(source).split(path.sep).join("/").toLowerCase().replace(/^\.$/, "")
}

/** How many leading folder segments two folder paths share. */
function sharedPrefix(a, b) {
  const as = a ? a.split("/") : []
  const bs = b ? b.split("/") : []
  const shared = as.findIndex((segment, index) => segment !== bs[index])
  return shared === -1 ? as.length : shared
}

/**
 * A file by name (`[[Hello World.jpeg]]`): beside the page, then at the
 * root.
 * @param {string} name
 * @param {{ api: any, target: any }} context
 */
function resolveFile(name, { api, target }) {
  const lower = name.trim().toLowerCase()
  return api.target(path.join(target.dir, lower)) ?? api.target(lower) ?? null
}

/**
 * The read parsed `[[Name#Section|text]]` into `<a class=wikilink
 * data-note data-section>text</a>`; this gives it an href. Unresolved
 * stays an <a> with no href - never a span.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const wikilink = {
  name: "wikilink",
  test: (node) => isElement(node) && node.tagName === "a" && hasClass(node, "wikilink") && typeof node.properties?.dataNote === "string",
  transform: (node, index, parent, context) => {
    const name = node.properties.dataNote
    const section = node.properties.dataSection
    const isFile = /\.[a-z0-9]+$/i.test(name.trim())
    const found = isFile ? resolveFile(name, context) : resolveNote(name, context)
    if (!found) {
      const { target, config } = context
      config.log?.("warn", `${at(node, target)}: [[${name}]] matches no page`)
      delete node.properties.href
      return SKIP
    }
    const url = found.metadata?.prettyURL ?? `/${found.path}`
    const anchor = section ? `#${HEADING_ID_PREFIX}${new GithubSlugger().slug(section)}` : ""
    node.properties.href = url + anchor
    return SKIP
  }
}

/**
 * `:fa/surfer:` is `fa/surfer.svg` in the project, read through
 * api.target() so a replaced icon restales the page. The same shape as
 * img#logo - an <img> plus --url-source - so a monochrome SVG can be masked
 * in currentColor. Missing: the shortcode is put back as written.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const icon = {
  name: "icon",
  test: (node) => isElement(node) && node.tagName === "img" && hasClass(node, "icon") && typeof node.properties?.dataIcon === "string",
  transform: (node, index, parent, { api }) => {
    const name = node.properties.dataIcon
    const found = api.target(`${name}.svg`)
    if (!found) return { type: "text", value: `:${name}:` }
    const src = `/${found.path}`
    node.properties.src = src
    node.properties.style = `--url-source: url("${src}")`
    return SKIP
  }
}

/**
 * A fenced block with a language, highlighted by Prism
 * (highlighting.js): per-token spans in the <code>, and the language
 * class on the <pre> as well as the <code>, where Prism's themes look
 * for it. A language Prism doesn't know is left alone.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const highlight = {
  name: "highlight",
  test: (node) => isElement(node) && node.tagName === "pre" && isElement(node.children?.[0]) && node.children[0].tagName === "code",
  transform: (node, index, parent, context) => {
    const code = node.children[0]
    const language = (code.properties?.className ?? []).map(String).find(name => name.startsWith("language-"))?.slice("language-".length)
    if (!language) return SKIP
    const result = highlightCode(toText(code, { whitespace: "pre" }), language)
    if (!result) return SKIP
    const preClasses = (node.properties?.className ?? []).map(String).filter(name => !name.startsWith("language-"))
    node.properties = { ...node.properties, className: [...preClasses, `language-${language}`] }
    if (result.children.length) code.children = result.children
    context.highlighted = true
    return SKIP
  }
}

/**
 * A fenced block in the language `mermaid`, drawn by pele (diagrams.js)
 * as `figure.diagram` holding the SVG; a titled fence's figure keeps
 * its caption. Text pele can't read stays the code block, with a
 * warning.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const diagram = {
  name: "diagram",
  test: (node) => isElement(node) && node.tagName === "pre" && isElement(node.children?.[0]) && hasClass(node.children[0], "language-mermaid"),
  transform: (node, index, parent, context) => {
    // Counted on an object every walk of the page shares, embedded
    // pages included, so no two diagrams' ids are the same.
    context.diagrams ??= { count: 0 }
    context.diagrams.count += 1
    const count = context.diagrams.count
    const result = renderDiagram(toText(node.children[0], { whitespace: "pre" }), `diagram-${count}-`)
    if (result.error) {
      context.config.log?.("warn", `${at(node, context.target)}: the diagram could not be drawn: ${result.error}`)
      return SKIP
    }
    if (parent?.tagName === "figure" && hasClass(parent, "code")) {
      parent.properties = { ...parent.properties, className: ["diagram"] }
      return result.svg
    }
    return h("figure.diagram", [result.svg])
  }
}

/** The stand-in size of an image not read yet: 3:2, the commonest photo shape. */
const PENDING_WIDTH = 1500
const PENDING_HEIGHT = 1000

/** An image in the text, not an inline icon (`:folder/name:`). @param {any} node */
const isImage = (node) => isElement(node) && node.tagName === "img" && !hasClass(node, "icon")

/**
 * A paragraph that starts with an image and goes on is a captioned
 * image: the paragraph becomes a <figure>, and what follows the image
 * its <figcaption>. In place, so the walk goes on into both (the image
 * rule makes the <picture>, the inline rules read the caption) and a
 * natural image's mark (`data-metadata`) stays on the element the html
 * plugin lifts. The <figure> used to go inside the <p>, where it is not
 * allowed: a browser closed the paragraph before it and left an empty
 * one behind.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const captionedImage = {
  name: "captioned image",
  test: (node) => isElement(node) && node.tagName === "p" && isImage(node.children?.[0])
    && node.children.slice(1).some(child => child.type !== "text" || child.value.trim()),
  transform: (node) => {
    const [img, ...caption] = node.children
    node.tagName = "figure"
    node.properties = { ...node.properties, className: [...(node.properties?.className ?? []), "image"] }
    node.children = [img, h("figcaption", caption)]
  }
}

/**
 * A project image becomes a responsive <picture>.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const image = {
  name: "image",
  test: isImage,
  transform: (node, index, parent, context) => {
    const { api, target } = context
    const { src, alt } = node.properties
    // createDynamicImage reads a path from the root; a relative one
    // (`pic.jpg`, `./pic.jpg`, `../pic.jpg`) is the page's, so resolve it
    // first. It used to be looked up at the root, miss, and stay a
    // plain <img>: shown, but never optimized.
    const relative = isInternal(src) && !src.startsWith("/")
    const picture = createDynamicImage(relative ? fromPage(splitURL(src).pathname, target) : src, api, alt)
    if (!picture) {
      // Left as an <img>. One whose file is read in the background may
      // only be not read yet; any other miss is a 404, said so.
      const { pathname } = isInternal(src) ? splitURL(src) : {}
      if (!pathname) return SKIP
      if (servedTarget(pathname, context)) {
        // An SVG carries its own url, as an icon and the logo do, so a
        // stylesheet can mask it in currentColor. Relative as written:
        // the style resolves it against the page, as the src does.
        if (path.extname(pathname).toLowerCase() === ".svg") node.properties.style = `--url-source: url("${src}")`
        return SKIP
      }
      if (!readInBackground(pathname, context.config)) {
        context.config.log?.("warn", `${at(node, context.target)}: image ${src} matches no file`)
        return SKIP
      }
      // Not read yet, so its size is unknown. A 3:2 box stands in (the
      // reset sizes an <img> from its attributes, capped at the column),
      // so the page doesn't jump when the read rewrites it at its own size.
      if (node.properties.width !== undefined || node.properties.height !== undefined) return SKIP
      node.properties.width = PENDING_WIDTH
      node.properties.height = PENDING_HEIGHT
      return SKIP
    }
    return picture
  }
}

/**
 * A paragraph that is just a path: `/blog/post` is a reference card,
 * `/blog/*` and `/blog/**` are listings, with the query string as the
 * listing's parameters. Every parameter is carried in the class list so
 * the editor can collapse the expansion back to the directive
 * (plugins/html/editor/directives.js).
 *
 * Two address spaces (Sam, Sept 19 and Nov 20). An absolute path
 * (`/blog/*`, `/blog/post`) is a *published* path and names targets. A
 * relative one (`./posts/*`, `../notes/x.md`) is a *source* path,
 * resolved against the page's own file, and `~/` is a source path from
 * the project's root (`~/notes/x.md`). A source path with an extension
 * names the file, found by source (`./hello-world.md`); any other is
 * routed - which is the only way to list a secret folder, since the
 * salt lives in the source name (`./members##autumn-glaze/*`) and the
 * listing renders the hashed urls. A `##` in an absolute path can match
 * nothing, and the paragraph is dropped rather than rendered: a salt
 * never reaches output. A bare `x.md` is text.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const directive = {
  name: "directive",
  test: (node) => DIRECTIVE_PATH.test(soleText(node) ?? ""),
  transform: (node, index, parent, context) => {
    const { target, api, config, makeHeader, makeTable } = context
    const value = node.children[0].value
    const relative = !value.startsWith("/")
    const [pathPart, search = ""] = value.split("?")

    if (!relative && value.includes("##")) {
      config.log?.("error", `${at(node, target)}: a listing by published path cannot name a secret folder (${value}); write it as a source path, \`./…\` from this file or \`~/…\` from the project's root`)
      return []
    }

    // A relative path is joined to this file's folder in source space
    // and sent through the router cascade, so the folder or page it
    // names is the published one, hashed if secret. `#` is not a url
    // character (it starts a fragment), so the query string is split
    // off before anything is parsed as a url.
    const routed = relative
      ? routeRelative(pathPart, target, config)
      : pathPart
    if (routed === undefined) {
      config.log?.("warn", `${at(node, target)}: ${value} cannot be resolved from a page with no source file`)
      return SKIP
    }
    const url = new URL(routed, "thismessage://")
    if (search) url.search = search
    const { dir, base } = path.parse(url.pathname)
    const recursive = base === "**"
    const many = base === "*" || base === "**"
    // ?properties=title,description,image picks what each card shows, or
    // a table's columns, in order. A name is looked up as written, then
    // with the fm_ prefix.
    const properties = (url.searchParams.get("properties") || "").split(",").map(name => name.trim()).filter(Boolean)

    if (!many) {
      const found = cardTarget(pathPart, url.pathname, target, api)
      if (!found) return value.includes("##") ? h("p", unresolvedPath(value)) : SKIP
      return asReference(makeHeader(found.metadata, cardLink(found), api, config, found.source, properties))
    }

    const folder = path.relative("/", dir)
    const count = url.searchParams.get("count")
    const tag = url.searchParams.get("tag")
    const view = url.searchParams.get("view")
    // ?content shows each page's content under its card (per Sam): any
    // value but false, 0, no or off, a bare `?content` included. One
    // level deep: inside content shown this way, a listing is cards.
    const content = isTruthyParam(url.searchParams.get("content")) && !context.embedded
    // One order for every list (sortPages, per Sam): ascending, by
    // position, date, inferred position and title, or one `ordering`;
    // `?reverse` turns it around, so a blog's newest first is `?reverse`.
    const orderingParam = url.searchParams.get("ordering")
    const ordering = ORDERINGS.includes(orderingParam) ? orderingParam : null
    if (orderingParam !== null && !ordering) config.log?.("warn", `${at(node, target)}: ordering=${orderingParam} is not one of ${ORDERINGS.join(", ")}; the listing keeps its default order`)
    const reverse = isTruthyParam(url.searchParams.get("reverse"))
    // The property the pages' places are kept in, as a board's moves
    // write them (`?position=rank`); it leads the order.
    const positionParam = url.searchParams.get("position")
    const position = positionParam && /^[\w-]+$/.test(positionParam) ? positionParam : null
    if (positionParam !== null && !position) config.log?.("warn", `${at(node, target)}: position=${positionParam} isn't a property's name; the listing keeps its default order`)
    // `?filter=not(color:"purple")` narrows the listing (globFilter.js).
    // Its value is read against the page's own folder, as a frontmatter
    // path is, so `./` means the same in both. A filter that doesn't
    // parse is a warning and the listing keeps every page, as an
    // ordering that isn't one keeps the default order.
    const written = url.searchParams.get("filter")
    const filter = written === null ? null : parseFilter(written, path.dirname(target.path).replace(/^\.$/, ""))
    if (filter?.problem) config.log?.("warn", `${at(node, target)}: filter=${written} ${filter.problem}; the listing shows every page`)
    // `tag` and `filter` together are an `and` (per Sam), which is
    // `allOf`: both name `tags` often enough that one object could not
    // hold them.
    const conditions = [...(tag ? [{ tags: { "~": tag } }] : []), ...(filter?.query ? [filter.query] : [])]
    const query = conditions.length ? allOf(conditions) : {}

    // A relative glob is in source space, where the author named the
    // folder salt and all, so it sees the hidden (secret) pages there;
    // a published-path glob never does. A page hidden on purpose
    // (`status: hidden`) is hidden from both.
    // Sorted here, then cut: the order is more than one key, so votive's
    // orderBy and limit can't do it (MINOR-impute-order.md).
    const limit = count ? Number(count) : content ? CONTENT_LIMIT : undefined
    const listing = { folder, recursive, query }
    const listed = relative
      ? api.targets(listing).filter(page => (page.write !== false || isPageWithoutFile(page)) && page.extension === ".html" && page.metadata.fm_status !== "hidden")
      : showPages(api, listing)
    // A page never lists itself: as a card it links where the reader
    // already is, and with its content it would hold the listing that
    // holds it. (The generated homepage lists the root, home included.)
    const shown = listed.filter(page => page.path !== target.path)
    const targets = sortPages(shown, { ordering, reverse, position }).slice(0, limit)

    // ?view=kanban puts the cards in a column per value of ?column
    // (stage by default); ?columns lists columns that are always there,
    // in their order.
    const column = view === "kanban" ? url.searchParams.get("column") || DEFAULT_COLUMN : null
    const columns = column ? (url.searchParams.get("columns") ?? "").split(",").map(value => value.trim()).filter(Boolean) : []
    const listClasses = globClasses({ folder, recursive, count, tag, view, column, columns, properties, content, ordering, reverse, position })
    const bodyOf = (found) => embeddedContent(found, context)

    if (view === "table") {
      const columns = [...(properties.length ? properties : ["title"]), ...(content ? ["content"] : [])]
      return makeTable(listClasses, columns, targets, api, content ? bodyOf : undefined)
    }
    const item = (found) => content
      ? withContent(makeHeader(found.metadata, null, api, config, found.source, properties), cardLink(found), bodyOf(found))
      : makeHeader(found.metadata, cardLink(found), api, config, found.source, properties)
    if (column) return kanban(listClasses, column, columns, targets, item)
    return h("ul", { class: listClasses }, targets.map(found => h("li", item(found))))
  }
}

/**
 * A kanban listing (per Sam, Dec 9): the pages without a value first,
 * then a column per listed value (`?columns`), in its order and shown
 * when empty, then any other value in the order it first appears in
 * the listing's order. A page with a list of values (tags) is in each
 * of their columns. Each column is `li[data-count] > p > data[value]`
 * with the value as written, then a `ul` of cards; the column of pages
 * without a value has a `data` with no value attribute, labeled
 * "No <property>", and is left out when it is empty.
 * @param {string[]} classes
 * @param {string} column - the property, looked up as written, then with fm_
 * @param {string[]} listed - the columns always shown
 * @param {any[]} targets - in the listing's order
 * @param {(found: any) => any} item - a page's card
 */
function kanban(classes, column, listed, targets, item) {
  const valuesOf = (found) => {
    const value = found.metadata[column] ?? found.metadata[`fm_${column}`]
    return [value].flat().filter(entry => entry !== undefined && entry !== null && entry !== "").map(String)
  }
  const columns = targets.reduce((result, found) => {
    const values = valuesOf(found)
    const keys = values.length ? values : [null]
    return new Map([...result, ...keys.map(key => [key, [...(result.get(key) ?? []), found]])])
  }, new Map())
  const others = [...columns.keys()].filter(key => key !== null && !listed.includes(key))
  const keys = [...(columns.has(null) ? [null] : []), ...listed, ...others]
  return h("ul", { class: classes }, keys.map(key => {
    const pages = columns.get(key) ?? []
    const label = key === null ? h("data", `No ${column}`) : h("data", { value: key }, key)
    return h("li", { dataCount: pages.length }, [h("p", label), h("ul", pages.map(found => h("li", item(found))))])
  }))
}

/** How many pages a listing with ?content shows when it names no count. */
const CONTENT_LIMIT = 100

/**
 * A query parameter as a boolean: absent is false, a bare `?content` is
 * true, and so is any value but false, 0, no or off.
 * @param {string | null} value
 */
function isTruthyParam(value) {
  if (value === null) return false
  return !/^(false|0|no|off)$/i.test(value.trim())
}

/**
 * A card's title as its link: `<h1><a href rel=bookmark>Title</a></h1>`.
 * `bookmark` says the link is the permalink of the <article> it's in.
 * @param {any} heading - the card's <h1>
 * @param {Record<string, unknown>} properties - the link's, its href at least
 */
function linkedTitle(heading, properties) {
  const rel = ["bookmark", ...[properties.rel ?? []].flat()]
  return { ...heading, children: [h("a", { ...properties, rel }, heading.children)] }
}

/**
 * A card with the page's content in it, its title the link, as every
 * card's is: `<article><h1><a>Title</a></h1>…<section itemprop=articleBody>`.
 * @param {any} article - makeHeader's result for no url: the <article>
 * @param {string | null} url - where the page is, or null for none
 * @param {any[]} body - embeddedContent's result
 */
function withContent(article, url, body) {
  const linkTitle = (child) => url && child.tagName === "h1" ? linkedTitle(child, { href: url }) : child
  return { ...article, children: [...article.children.map(linkTitle), h("section", { itemprop: "articleBody" }, body)] }
}

/**
 * A listed page's content, rendered for the listing: its read tree
 * (`hastAbstract`, which only a read changes, so a listing never
 * restales on another page's write), walked as that page - its relative
 * links and images resolve from it - and marked as embedded, so a
 * listing inside it is only cards. The date, image and description the
 * text supplied are left out, since the card shows them, and footnote
 * ids carry the page's class, so two posts' `[^1]` don't collide.
 * @param {any} found - the listed page
 * @param {any} context - the listing page's walk context
 */
function embeddedContent(found, context) {
  const abstract = found.metadata.hastAbstract
  if (!abstract?.children) return []
  const tree = structuredClone(abstract)
  const walked = { ...context, target: found, embedded: true, highlighted: false }
  writeWalk(tree, walked)
  if (walked.highlighted) context.highlighted = true
  const prefix = pageClasses(found.metadata.prettyURL, found.source).at(-1)
  const base = new URL(targetURL(found), "thismessage://")
  return tree.children
    .filter(node => !node.properties?.dataMetadata)
    .map(node => withFootnotePrefix(node, prefix))
    .map(node => withAbsoluteURLs(node, base))
}

/**
 * Every relative url left in a page's content - a link the walk didn't
 * rewrite, an SVG's src - made absolute from the page's own url, since a
 * browser reading it on another page would resolve it from there.
 * @param {any} node
 * @param {URL} base - the page's url
 */
function withAbsoluteURLs(node, base) {
  if (node.type !== "element") return node
  const absolute = (value) => typeof value === "string" && value && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(value)
    ? (({ pathname, search, hash }) => pathname + search + hash)(new URL(value, base))
    : value
  const { href, src } = node.properties ?? {}
  const properties = {
    ...node.properties,
    ...(href !== undefined ? { href: absolute(href) } : {}),
    ...(src !== undefined ? { src: absolute(src) } : {})
  }
  return { ...node, properties, children: (node.children ?? []).map(child => withAbsoluteURLs(child, base)) }
}

/**
 * GFM's footnote ids and the links to them, with a page's prefix:
 * `user-content-fn-1` is `page_blog_post-user-content-fn-1`.
 * @param {any} node
 * @param {string} prefix
 */
function withFootnotePrefix(node, prefix) {
  if (node.type !== "element") return node
  const { id, href } = node.properties ?? {}
  const properties = {
    ...node.properties,
    ...(typeof id === "string" && id.startsWith("user-content-") ? { id: `${prefix}-${id}` } : {}),
    ...(typeof href === "string" && href.startsWith("#user-content-") ? { href: `#${prefix}-${href.slice(1)}` } : {})
  }
  return { ...node, properties, children: (node.children ?? []).map(child => withFootnotePrefix(child, prefix)) }
}

/**
 * The page a card's path names. A source path with an extension is found
 * by source: routing it would name it by its own extension
 * (`hello-world.md`), which is not where it is served. Any other path is
 * the routed (or published) page, `.html` when it has no extension.
 * @param {string} written - the path as written, without its query
 * @param {string} routed - the published path it routes to
 * @param {any} target - the page being written
 * @param {any} api
 */
function cardTarget(written, routed, target, api) {
  const relative = !written.startsWith("/")
  const source = relative && path.extname(written) ? sourcePathOf(written, target) : undefined
  if (source) return api.targetBySource(source)
  const info = path.parse(routed)
  info.ext ||= ".html"
  delete info.base
  // Lowercased: every vowel target path is (config.js's router).
  return api.target(path.relative("/", path.format(info)).toLowerCase())
}

/**
 * The page a frontmatter value names, when it is a card's path
 * (`./post.md`, `~/blog/post.md`, `/blog/post`) and not a listing: the
 * html write renders it as a card, the way a paragraph that is only the
 * path is one. Undefined for any other value.
 * @param {unknown} value
 * @param {any} target - the page whose frontmatter it is
 * @param {any} api
 * @param {any} config
 */
function frontmatterCard(value, target, api, config) {
  if (typeof value !== "string" || !DIRECTIVE_PATH.test(value) || value.includes("?") || /\*$/.test(value)) return undefined
  const routed = value.startsWith("/") ? value : routeRelative(value, target, config)
  if (routed === undefined) return undefined
  const found = cardTarget(value, new URL(routed, "thismessage://").pathname, target, api)
  return found?.extension === ".html" ? found : undefined
}

/**
 * Where a card links: the page's url, or nowhere for a page with no
 * file (`html_file: false`), which is a card and nothing more.
 * @param {any} found
 */
const cardLink = (found) => isPageWithoutFile(found) ? null : found.metadata.prettyURL

/**
 * A reference card's <article> marked `reference`, which a listing's
 * cards aren't: `<a><article class=reference>`, or the article alone for
 * a page with no file. The editor's ingest reads it to put `/blog/post`
 * back.
 * @param {any} card - makeHeader's result
 */
function asReference(card) {
  const article = card.tagName === "article" ? card : card.children[0]
  article.properties.className = [...(article.properties.className ?? []), "reference"]
  return card
}

/**
 * A relative directive path as the absolute published path it names.
 * The glob's last segment (`*`, `**`) rides along untouched: the
 * cascade hashes and lowercases segments and leaves those alone.
 * @param {string} value - `./members##salt/*`, `../notes/x`
 * @param {{source?: string | null}} target - the page being written
 * @param {{router?: (sourcePath: string) => string}} config
 * @returns {string | undefined} `/studio/<hash>/*`, or undefined for a
 *   page with no source to resolve against (a stub)
 */
function routeRelative(value, target, config) {
  const sourcePath = sourcePathOf(value, target)
  if (sourcePath === undefined) return undefined
  const routed = config.router ? config.router(sourcePath) : sourcePath
  return "/" + routed.split(path.sep).join("/")
}

/**
 * A directive's path in Vowel's own spelling: `/` a published path,
 * `./` and `../` a source path from the page's file, `~/` a source path
 * from the project's root. Only a paragraph that is one of these is a
 * card or a listing.
 */
const DIRECTIVE_PATH = /^(\/|\.\.?\/|~\/)\S*$/

/**
 * The project-relative source path a `./`, `../` or `~/` path names.
 * @param {string} value - `./x.md`, `../notes/*`, `~/blog/x.md`
 * @param {{source?: string | null}} target - the page being written
 * @returns {string | undefined} undefined for a relative path on a page
 *   with no source to resolve against (a stub)
 */
function sourcePathOf(value, target) {
  if (value.startsWith("~/")) return path.normalize(value.slice(2))
  if (!target.source) return undefined
  return path.normalize(path.join(path.dirname(target.source), value))
}

/**
 * A link preview: a card, the same shape as a page's (per Sam), an
 * <article> of the linked page's title, description and image, its
 * title the link, which opens in a new tab like any link to another
 * site. A paragraph that is a url is one, and so is a frontmatter value.
 * @param {string} url
 * @param {{title?: string, description?: string, image?: string}} data - what api.url() fetched
 */
function linkPreview(url, data) {
  return h("article", { itemscope: true }, [
    linkedTitle(h("h1", data.title || url), externalProperties({ href: url })),
    data.description ? h("p", { itemprop: "description" }, data.description) : null,
    data.image ? h("img", { src: data.image, alt: "", itemprop: "image", loading: "lazy" }) : null
  ].filter(Boolean))
}

/**
 * A paragraph that is just a url is a link preview, a card for another
 * site's page. api.url() both
 * reads and asks: nothing fetched yet leaves the paragraph as written,
 * and the fetch landing restales this page.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const preview = {
  name: "preview",
  test: (node) => /^https?:\/\/\S+$/.test(previewText(node) ?? ""),
  transform: (node, index, parent, { api }) => {
    const url = previewText(node)
    const data = api.url(url)
    if (!data) return SKIP
    // A footnote's back-links follow its card, which a theme shows as
    // its title alone, in the line.
    const backLinks = node.children.slice(1).filter(isBackLink).flatMap(link => [{ type: "text", value: " " }, link])
    const card = linkPreview(url, data)
    return backLinks.length ? [card, ...backLinks] : card
  }
}

/** A citation's source, as the read leaves it: `<cite data-citation="~/x.md">`. */
const isCitationSource = (node) => isElement(node) && node.tagName === "cite" && typeof node.properties?.dataCitation === "string"

/**
 * Whether a footnote back-link returns to a block citation, which the
 * write removed (blockCitation). Keyed by the page, since an embedded
 * page's footnote ids can repeat this page's.
 * @param {any} link
 * @param {any} context
 */
const toRemovedReference = (link, context) => Boolean(context.removedReferences?.has(`${context.target.path}${link.properties.href}`))

/**
 * A card as a citation: the source's title is the cited work's
 * (`h1 > cite > a`), and the card is the page's `citation`.
 * @param {any} card - an <article>
 */
function asCitation(card) {
  const children = card.children.map(child => child.tagName === "h1" ? { ...child, children: [h("cite", child.children)] } : child)
  return { ...card, properties: { ...card.properties, itemprop: "citation" }, children }
}

/**
 * The card for a citation's source: a page's card with all its
 * metadata, its author after its title (per Sam: the theme decides what
 * a citation shows), or a url's link preview, its url as the title
 * until the fetch lands. Undefined, with a warning, for a path that
 * names no page.
 * @param {string} source
 * @param {any} node - the <cite> the read left, for the warning's place
 * @param {any} context
 */
function citationCard(source, node, context) {
  const { target, api, config, makeHeader, cardProperties } = context
  if (/^https?:\/\//.test(source)) return asCitation(linkPreview(source, api.url(source) ?? {}))
  const found = frontmatterCard(source, target, api, config)
  if (!found) {
    config.log?.("warn", `${at(node, target)}: the citation ${source} matches no page`)
    return undefined
  }
  const properties = ["title", "author", ...cardProperties(found.metadata).filter(name => name !== "title")]
  return asCitation(makeHeader(found.metadata, cardLink(found), api, config, found.source, properties))
}

/**
 * A citation's note (markdown/citations.js): the source's card, then
 * the note's back-links, as a link preview's are. A source that names
 * no page stays its path, as written (unresolvedPath).
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const citation = {
  name: "citation",
  test: (node) => isElement(node) && node.tagName === "p" && isCitationSource(node.children?.[0]),
  transform: (node, index, parent, context) => {
    const source = node.children[0].properties.dataCitation
    const backLinks = node.children.slice(1)
      .filter(link => isBackLink(link) && !toRemovedReference(link, context))
      .flatMap(link => [{ type: "text", value: " " }, link])
    const card = citationCard(source, node.children[0], context)
    // The line break between the note's paragraphs goes, so a theme can
    // run the comment on from the card.
    const [between, comment] = parent.children.slice(index + 1, index + 3)
    if (between?.type === "text" && !between.value.trim() && isElement(comment) && comment.tagName === "p") parent.children.splice(index + 1, 1)
    return card ? [card, ...backLinks] : h("p", [unresolvedPath(source), ...backLinks])
  }
}

/**
 * A paragraph of nothing but citations cites for the whole page: its
 * notes stay, and the paragraph, which would be a row of numbers, goes,
 * with the notes' back-links to it.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const blockCitation = {
  name: "block citation",
  test: (node) => isElement(node) && node.tagName === "p" && node.properties?.dataCitations !== undefined,
  transform: (node, index, parent, context) => {
    const references = (/** @type {any} */ element) => (element.children ?? []).flatMap(child => isElement(child) && "dataFootnoteRef" in (child.properties ?? {}) ? [child.properties.id] : references(child))
    context.removedReferences ??= new Set()
    references(node).forEach(id => context.removedReferences.add(`${context.target.path}#${id}`))
    return []
  }
}

/**
 * A footnote's back-link to a block citation, which is gone.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const removedBackLink = {
  name: "removed back-link",
  test: isBackLink,
  transform: (node, index, parent, context) => toRemovedReference(node, context) ? [] : SKIP
}

/**
 * A blockquote that cites a page in the project (its `cite`, from the
 * read) cites the page's url. A source that names no page cites nothing.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const quoteCitation = {
  name: "quote citation",
  test: (node) => isElement(node) && node.tagName === "blockquote" && /^(\.\.?\/|~\/)/.test(String(node.properties?.cite ?? "")),
  transform: (node, index, parent, { target, api, config }) => {
    const { cite, ...properties } = node.properties
    const found = frontmatterCard(String(cite), target, api, config)
    const url = found && cardLink(found)
    node.properties = url ? { ...properties, cite: url } : properties
  }
}

/** `[!TYPE]` at the very start of an alert, and the spaces after it. */
const ALERT_MARKER = /^\[!([a-z][\w-]*)\][ \t]*/i

/** A blockquote's first block, if it is a paragraph that opens with `[!TYPE]`. */
const alertParagraph = (node) => {
  const first = node.children?.find(isElement)
  const lead = first?.tagName === "p" ? first.children?.[0] : null
  return typeof lead?.value === "string" && ALERT_MARKER.test(lead.value) ? first : null
}

/**
 * A GFM alert, or an Obsidian callout: a blockquote whose first line is
 * `[!TYPE]`, any word, becomes `<aside class="alert type">` with a
 * heading. The rest of that line is the heading (`> [!NOTE] How to
 * render`, inline markdown and all), else the type in sentence case
 * (alertLabel). Both spellings work: GitHub's, with the text on the
 * next line - one paragraph, so the marker line is cut off the front of
 * it - and the marker alone, then a blank `>` line.
 * @type {import("../markdown/visitor.js").BlockRule}
 */
const alert = {
  name: "alert",
  test: (node) => isElement(node) && node.tagName === "blockquote" && alertParagraph(node) !== null,
  transform: (node) => {
    const paragraph = alertParagraph(node)
    const [lead, ...rest] = paragraph.children
    const marker = ALERT_MARKER.exec(lead.value)
    const type = marker[1].toLowerCase()

    // The marker's line ends at the first newline: what comes before it
    // is the title, what comes after is the paragraph.
    const inline = [{ type: "text", value: lead.value.slice(marker[0].length) }, ...rest]
    const breakAt = inline.findIndex(child => typeof child.value === "string" && child.value.includes("\n"))
    const lineEnd = breakAt === -1 ? inline.length : breakAt
    const split = breakAt === -1 ? null : inline[breakAt].value.indexOf("\n")
    const title = [
      ...inline.slice(0, lineEnd),
      ...(split === null ? [] : [{ type: "text", value: inline[breakAt].value.slice(0, split) }])
    ]
    const body = split === null ? [] : [
      { type: "text", value: inline[breakAt].value.slice(split + 1) },
      ...inline.slice(breakAt + 1)
    ]

    const hasTitle = title.some(child => child.type !== "text" || child.value.trim())
    const heading = h("h2", hasTitle ? trimText(title) : alertLabel(type))
    const hasBody = body.some(child => child.type !== "text" || child.value.trim())

    node.tagName = "aside"
    node.properties = { class: `alert ${type}` }
    const index = node.children.indexOf(paragraph)
    const kept = hasBody ? [{ ...paragraph, children: trimText(body) }] : []
    node.children = [heading, ...node.children.slice(0, index).filter(isElement), ...kept, ...node.children.slice(index + 1)]
  }
}

/**
 * Inline nodes with the whitespace trimmed from both ends of the run.
 * @param {any[]} nodes
 */
function trimText(nodes) {
  const last = nodes.length - 1
  return nodes
    .map((child, index) => {
      if (typeof child.value !== "string" || child.type !== "text") return child
      const start = index === 0 ? child.value.trimStart() : child.value
      return { ...child, value: index === last ? start.trimEnd() : start }
    })
    .filter(child => child.type !== "text" || child.value !== "")
}

const skipped = new Set(["pre", "code", "script", "style"])

const writeWalk = createVisitor({
  block: [blockCitation, citation, removedBackLink, internalLink, anchorLink, externalLink, wikilink, icon, diagram, highlight, captionedImage, image, directive, preview, alert, quoteCitation],
  skip: (node) => isElement(node) && skipped.has(node.tagName)
})

export { writeWalk, frontmatterCard, cardLink, asReference, linkPreview, linkedTitle, unresolvedPath }
