import path from "node:path"
import { hash } from "node:crypto"
import rehypePresetMinify from "rehype-preset-minify"
import rehypeStringify from "rehype-stringify"
import { fromMarkdown } from 'mdast-util-from-markdown'
import { frontmatter } from "micromark-extension-frontmatter"
import { frontmatterFromMarkdown } from 'mdast-util-frontmatter'
import { gfmFootnote } from "micromark-extension-gfm-footnote"
import { gfmFootnoteFromMarkdown } from "mdast-util-gfm-footnote"
import { gfmStrikethrough } from 'micromark-extension-gfm-strikethrough'
import { gfmStrikethroughFromMarkdown } from 'mdast-util-gfm-strikethrough'
import { gfmTable } from 'micromark-extension-gfm-table'
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table'
import { h } from 'hastscript'
import { readFileSync, existsSync } from "fs"
import { testURL, isImageReference, testHashtags, createHashtagPage, labelFromName, isPageWithoutFile, pageClasses, hashtagRegexSingle, imageSizes, mirrorPath } from "./../../utils.js"
import extractDate from "./../../extractDate.js"
import { reservedProperties, hiddenProperties } from "./../markdown/metadata.js"
import { toString as hastToString } from 'hast-util-to-string'
import { unified } from "unified"
import toc from "@jsdevtools/rehype-toc"
import slug from "rehype-slug"
import createDynamicImage, { dominantStyle, imageURL, faviconURL, rasterURL, touchIconURL } from "./image.js"
import { listPages } from "./../../utils.js"
import { pageRecordURI, siteOrigin } from "../atproto/record.js"
import { INTERACTIONS_KEY, recordWords } from "../atproto/interactions.js"
import { accountWebURL, recordWebURL } from "../atproto/appURLs.js"
import { richText } from "../atproto/facets.js"
import { STATUSES, EXPECTED } from "../markdown/frontmatter.js"
import { themeStylesheets, isVowelStylesheet, layoutStylesheet } from "../styles/theme.js"
import { displayPath } from "../../secretPaths.js"
import { VOWEL_VERSION } from "../../version.js"
import { socialLinksNav, socialLinksList } from "./socialLinks.js"
import { isExternalURL, externalProperties } from "./externalLinks.js"
import { HEADING_ID_PREFIX } from "./headingIds.js"
import { previewImagePath } from "../preview-images/index.js"
import { writeWalk, frontmatterCard, cardLink, asReference, linkPreview, linkedTitle, unresolvedPath } from "./writeRules.js"
import { ASIDE_PARTIAL, localNav, localNavButton, globalNavButton, navPartialPath, backlinksPartialPath, sequencePartialPath, createPartialStubs, expandPartial, withCurrent, partialsProcessor } from "./partials.js"

/** @import * as Votive from "votive" */
/** @import * as Vowel from "./../../index.js" */

const VOWEL_DIR = path.normalize(path.join(import.meta.dirname, "../../"))

// Compiled from ./editor via rollup.config.js (`npm run build:editor`
// from vowel's root), read once here and inlined into previewed pages:
// the live-reload client alone (live-reload.js, 6 KB) on every one, or
// under `vowel --editor` the Svedit editor, which carries the same
// client (main.js, 730 KB). See tasks/desktop-app-architecture.md,
// Part 3.
const liveReloadScript = readFileSync(path.join(import.meta.dirname, "bundle/live-reload.js"), "utf-8")
const editorClientScript = readFileSync(path.join(import.meta.dirname, "bundle/index.js"), "utf-8")

/**
 * @param {array} array
 * @param {number} num
 */
/**
 * The site's name: the root settings.md's `name:`, else the title of the
 * index page - but only an index the author actually wrote. The
 * synthesized one (source null) is a placeholder called "Home" and
 * doesn't name a site. Both reads are tracked, so a page that shows
 * the site title is rebuilt when either changes.
 *
 * Resolved here rather than written back as a setting by the folder
 * pass: a folder hook that reads a label it also writes sees its own
 * previous pass, and the row flipped on every build (see readFolder in
 * plugins/markdown/index.js).
 * @param {any} settings
 * @param {any} api
 * @returns {string | undefined}
 */
function siteName(settings, api) {
  // The root's own `name:` - index 0 of the cascade - not the nearest
  // folder's: the header names the site, whatever section a page is
  // in. Sections contribute to <title> instead (createTitle).
  const configured = settings.raw("fm_name")?.[0]?.at(-1)
  if (configured) return configured
  const index = api.target("index.html")
  if (!index?.source) return
  return index.metadata.title
}


/**
 * What a card shows when its listing names no `properties`: the title,
 * date, image and description, then every frontmatter property the page
 * itself shows (genericKeys), in the order the author wrote them.
 * @param {object} metadata
 * @returns {string[]}
 */
function defaultCardProperties(metadata) {
  return ["title", "icon", "date", "image", "description", ...genericKeys(metadata)]
}

/**
 * One property of a card, or nothing for a property the page doesn't
 * have. The four Vowel knows are their own elements, as on the page; any
 * other is a single-item <dl> with the key as its class, as on the page.
 * A name is looked up as written, then with the fm_ prefix.
 * @param {string} name
 * @param {any} metadata
 * @param {import("votive").PluginAPI} api
 */
function cardProperty(name, metadata, api) {
  if (name === "title") return h("h1", metadata.title)
  if (name === "date") return metadata.date ? makeTime(new Date(metadata.date)) : null
  if (name === "image") {
    const image = metadata.image || metadata.first_image
    const alt = metadata.image ? metadata.image_alt ?? "" : metadata.first_image_alt ?? ""
    return image ? createDynamicImage(image, api, alt, true) : null
  }
  if (name === "description") return metadata.description ? h("p", { itemprop: "description" }, metadata.description) : null
  if (name === "icon") return pageIcon(metadata.fm_icon, api)
  const value = metadata[name] ?? metadata["fm_" + name]
  if (value === undefined || value === null || value === "") return null
  // A card's title is its link, and the theme stretches that link over
  // the card, so nothing else in it is one: a url is text here.
  return h(`dl.fm_${name}`, [h("dt", name), h("dd", makeValue(value, undefined, true))])
}

/**
 * A page's card: its properties in an <article> carrying its classes,
 * its title the link to it (`linkedTitle`), so a screen reader names the
 * link by the title alone, and the theme makes the whole card clickable.
 * Every card has its title, first when its properties leave it out (per
 * Sam: a theme can hide it), so a card is always `article > h1 > a`.
 * @param {object} metadata
 * @param {string} url
 * @param {import("votive").PluginAPI} api
 * @param {Votive.VotiveConfig} config
 * @param {string} [source] - the page's source path, for its classes
 * @param {string[]} [properties] - what to show, in order; the listing's
 *   `properties`, else defaultCardProperties
 */
function makeHeader(metadata, url, api, config, source, properties) {
  const listed = properties?.length ? properties : defaultCardProperties(metadata)
  const names = listed.includes("title") ? listed : ["title", ...listed]
  const treeMainHead = names.map(name => cardProperty(name, metadata, api)).filter(Boolean)
  const metaImage = metadata.image || metadata.first_image

  // A card carries its page's classes, as the page's <body> does, and is
  // an item of its own: the itemprops inside it (date, description,
  // image) describe that page, not the page it's listed on. A page with
  // no file (`html_file: false`) has no url, so its title links nowhere.
  // Its image's dominant color is the card's, for the card's own CSS.
  const children = url ? treeMainHead.map(child => child.tagName === "h1" ? linkedTitle(child, { href: url }) : child) : treeMainHead
  return h('article', {
    className: pageClasses(metadata.prettyURL, source),
    itemscope: true,
    style: dominantStyle(metaImage, api)
  }, children)
}

/**
 * A collection's classes, by the convention for what Vowel didn't name,
 * one for each level of its NSID as a page has one for each folder
 * (pageClasses), plus the bare `collection` (per Sam): `app.bsky.feed.post`
 * is `collection collection_app collection_app_bsky collection_app_bsky_feed
 * collection_app_bsky_feed_post`. Segments are joined by `_`, which an
 * NSID never contains, so CSS needs no escaped dots.
 * @param {string} collection - an NSID
 * @returns {string[]}
 */
function collectionClasses(collection) {
  const segments = collection.split(".")
  return ["collection", ...segments.map((_, index) => `collection_${segments.slice(0, index + 1).join("_")}`)]
}

/**
 * A collection's name for a person: its NSID's last segment, camelCase
 * read as words and sentence-cased (`post` is "Post", `quoteRepost` is
 * "Quote repost"). The NSID itself is the heading's value.
 * @param {string} collection
 */
function collectionName(collection) {
  const last = collection.split(".").at(-1) ?? collection
  return labelFromName(last.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase())
}

/**
 * A record property's class: `property_` and its name as written, an
 * `_` in it read as `-`, as in every Vowel class (pageClasses).
 * @param {string} name
 */
const propertyClass = (name) => `property_${name.replaceAll("_", "-")}`

/** A property's value as the page shows it: a web url a link, a list a list, anything else its text. */
function propertyValue(value) {
  if (Array.isArray(value)) return h("ul", value.map(item => h("li", propertyValue(item))))
  if (typeof value === "string" && /^https?:\/\//i.test(value)) return h("a", externalProperties({ href: value }), value)
  return String(value)
}

/** Whether a value is a scalar, or a list of scalars: what a record's properties show. */
const isShowable = (value) => {
  const scalar = (item) => ["string", "number", "boolean"].includes(typeof item)
  return scalar(value) || (Array.isArray(value) && value.length > 0 && value.every(scalar))
}

/**
 * A record's other properties, each a <dl> with its name as its <dt>
 * and its class: what isn't its words (recordWords), its `$type`, a
 * structure (an embed, a reply's references, a blob) or the page itself
 * - a bookmark's `subject` is this page, which every interaction here
 * points to.
 * @param {any} record
 * @param {Set<string>} self - this page's url and AT-URI
 */
function recordProperties(record, self) {
  const words = ["title", "name", "text", "content", "facets", "createdAt", "publishedAt", "langs", "$type"]
  return Object.entries(record ?? {})
    .filter(([name, value]) => !words.includes(name) && isShowable(value) && !self.has(String(value)))
    .map(([name, value]) => h("dl", { className: [propertyClass(name)] }, [h("dt", name), h("dd", propertyValue(value))]))
}

/**
 * One interaction. Each is an item of its own (itemscope), so its
 * author and date are its properties, not the page's. Who is a <data>:
 * the handle to read, the DID as its value. Who and when both link to
 * the record (per Sam), where an app convention knows its page
 * (appURLs.js), so a record with no date is still linked. A mark (a record with no words: a like, a bookmark) is
 * who, when and its properties. A message (a title or a text) is an
 * <article>: who and when in its <header>, its title a heading, its
 * text a <blockquote> citing the record - a quotation from another
 * source - in the record's language, with its facets as links when
 * every one is reliable (facets.js), and then its properties.
 * @param {any} interaction
 * @param {Set<string>} self - this page's url and AT-URI
 */
function makeInteraction(interaction, self) {
  const record = interaction.record ?? {}
  const { title, text, facets, date, langs } = recordWords(record)
  const linked = (href, node) => node && href ? h("a", externalProperties({ href }), node) : node
  const author = linked(accountWebURL(interaction.did), h("data", { itemprop: "author", value: interaction.did }, interaction.handle ?? interaction.did))
  const when = linked(recordWebURL(interaction.uri), date ? makeTime(new Date(date)) : null)
  const properties = recordProperties(record, self)
  if (!title && !text) return h("li", { itemscope: true }, [author, when, ...properties].filter(Boolean))
  return h("li", h("article", { itemscope: true }, [
    h("header", [author, when].filter(Boolean)),
    title ? h("h3", { itemprop: "name" }, title) : null,
    text ? h("blockquote", { cite: interaction.uri, itemprop: "text", lang: langs[0] }, richText(text, facets).nodes) : null,
    ...properties
  ].filter(Boolean)))
}

/**
 * A page's AT Protocol interactions: one group per collection, in the
 * order `atproto_interactions:` lists them, each a <section> with the
 * collection's classes and its count (`data-count`), a heading naming
 * it - its name for a person, its NSID as the value - and a list of its
 * records, oldest first (a screen reader announces the list's length).
 * Nested by collection because a collection is a kind of record with
 * its own meaning - a like is not a reply - and Vowel can't know what
 * kinds a site will collect (a recipe's suggested additions, a song's
 * remixes, a paper's citations). Anything from a DID or at an AT-URI in
 * `atproto_hide` is left out.
 * @param {any[] | undefined} interactions
 * @param {unknown[]} collections - the setting's order
 * @param {unknown[]} hidden
 * @param {Set<string>} self - this page's url and AT-URI
 */
function makeInteractions(interactions, collections = [], hidden = [], self = new Set()) {
  const shown = (interactions ?? []).filter(interaction => !hidden.includes(interaction.did) && !hidden.includes(interaction.uri))
  if (!shown.length) return null
  const kinds = [...new Set([...collections, ...shown.map(interaction => interaction.collection)])].map(String)
  const groups = kinds.flatMap(collection => {
    const records = shown.filter(interaction => interaction.collection === collection)
    if (!records.length) return []
    return [h("section", { className: collectionClasses(collection), dataCount: String(records.length) }, [
      h("h2", h("data", { value: collection }, collectionName(collection))),
      h("ul", records.map(interaction => makeInteraction(interaction, self)))
    ])]
  })
  return h("section#interactions", { "aria-label": "Interactions" }, groups)
}

/** The site's own links, prerendered on hover (moderate eagerness). */
const SPECULATION_RULES = JSON.stringify({
  prerender: [{ where: { href_matches: "/*" }, eagerness: "moderate" }]
})

/**
 * How many links a hast tree holds.
 * @param {any} node
 * @returns {number}
 */
function linkCount(node) {
  const own = node.tagName === "a" ? 1 : 0
  const children = node.children ?? []
  return children.reduce((sum, child) => sum + linkCount(child), own)
}

/**
 * The nav, or null when it has fewer links than `minimum`: a nav is only
 * rendered when there is somewhere else to go (per Sam). A trail that is
 * only the home crumb, a table of contents with one heading, an aside
 * with one page are left out of the page, rather than hidden with CSS.
 * The header's menu is no exception: it starts with the home page (per
 * Sam, Dec 1), so a site's second page makes two. Social links are exempt: one
 * link is still a `rel="me"` verification.
 * @param {any} nav - a hast element, or null
 * @param {number} [minimum]
 */
function navWithChoices(nav, minimum = 2) {
  if (!nav) return null
  return linkCount(nav) >= minimum ? nav : null
}

/**
 * The favicon's MIME type from its extension, for `<link rel=icon>`.
 * @param {string} iconPath
 */
function iconType(iconPath) {
  const ext = path.extname(iconPath).toLowerCase()
  const types = { ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" }
  return types[ext]
}

/** @param {Date} date */
function makeTime(date) {
  // Every date that reaches here was coerced to ISO at read
  // (frontmatter.js) or produced by extractDate; an Invalid Date would
  // throw in toISOString, so a null child (which hastscript drops) is
  // the guard for a value that arrived some other way.
  if (isNaN(Number(date))) return null
  return h("time",
    {
      datetime: date.toISOString(),
      itemprop: "date"
    },
    // In UTC, as a date is stored: at UTC midnight, local time west of
    // UTC is still the day before, and every date showed a day early.
    date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    })
  )
}

/**
 * Renders one frontmatter value by its type. Arrays become lists and
 * objects nested description lists, so the shape survives into the HTML
 * and the editor can read it back without being told what it was.
 * @param {unknown} value
 * @param {any} [page] - `{target, api, config, domain}`, for a value that is a card or a link preview
 * @param {boolean} [plain] - no links: the value is inside a card
 */
function makeValue(value, page, plain = false) {
  if (Array.isArray(value)) {
    return h("ul", value.map(item => h("li", makeValue(item, page, plain))))
  }

  if (value instanceof Date) return makeTime(value)

  // A yes or no is a checkbox, as a task list item is: shown, not set.
  if (typeof value === "boolean") return h("input", { type: "checkbox", checked: value, disabled: true })

  if (value && typeof value === "object") {
    const rows = Object.entries(value).flatMap(([key, nested]) => {
      return [h("dt", key), h("dd", makeValue(nested, page, plain))]
    })
    return h("dl", rows)
  }

  if (typeof value !== "string") return String(value)

  // A card's path names a page (`related: ./post.md`), which renders as
  // its card, as the same path alone in a paragraph does. Only on the
  // page itself: a card's own properties stay text, so cards never nest.
  const card = page && frontmatterCard(value, page.target, page.api, page.config)
  if (card) return asReference(makeHeader(card.metadata, cardLink(card), page.api, page.config, card.source))
  // A path that names no page is text, but never a secret folder's salt.
  if (/^(\/|\.\.?\/|~\/)\S*$/.test(value)) return unresolvedPath(value)

  // extractDate returns an Invalid Date for things that merely look
  // date-shaped (a version string, an ISBN), so the guard matters.
  const date = extractDate(value)
  if (date && !isNaN(date)) return makeTime(date)

  if (!testURL(value) || plain) return value

  // A url to another site is its link preview, as the url alone in a
  // paragraph is; a link until the page has been fetched, and a link to
  // this site always, since a path to one of its pages is the card.
  const fetched = page && /^https?:\/\//i.test(value) && isExternalURL(value, page.domain) ? page.api.url(value) : undefined
  if (fetched) return linkPreview(value, fetched)
  return h("a", { href: value }, value)

  return value
}

/**
 * The page's own frontmatter, one single-item <dl> per property, rendered
 * as children of <main> beside section#content. Properties vowel handles
 * specially get their own element instead - a bare <time> or <picture>,
 * identified by itemprop - since a description list adds nothing there.
 *
 * Only frontmatter is rendered. Data inferred from the content (a date the
 * author wrote at the top of the page) stays where they put it, marked up
 * in place by the markdown plugin.
 *
 * @param {object} metadata
 * @param {import("votive").PluginAPI} api
 * @param {Votive.VotiveConfig} config
 */
/**
 * An element with one more class. Frontmatter properties carry their key
 * this way (`fm_date`, `fm_description`), which is how the editor tells
 * them from the same properties written in the text: those have the
 * itemprop and no class.
 * @param {any} node - a hast element, or nothing
 * @param {string} name
 */
function withClass(node, name) {
  if (!node) return node
  const className = [...(node.properties?.className ?? []), name]
  return { ...node, properties: { ...node.properties, className } }
}

/**
 * Natural metadata, lifted out of the content: the date line, image and
 * description the author wrote in the text, which the read marked
 * (`data-metadata`, metadata.js) and the write walk has already turned
 * into a <time>, a <picture> and a paragraph. Each becomes a direct
 * child of <main>, like its frontmatter equivalent but without the
 * `fm_` class; the rule that closed a description renders as nothing.
 * The source is untouched - only where the output puts them.
 * @param {any} tree - the walked content; the marked blocks are removed from it
 * @returns {any[]}
 */
function naturalMetadata(tree) {
  const isMarked = (node) => Boolean(node.properties?.dataMetadata)
  const marked = tree.children.filter(isMarked)
  tree.children = tree.children.filter(node => !isMarked(node))

  return marked.flatMap(node => {
    const { dataMetadata: kind, ...properties } = node.properties
    if (kind === "end") return []
    if (kind === "description") return [{ ...node, properties }]
    // A captioned image is a <figure> (writeRules.js) and is lifted
    // whole. The itemprop goes on its image, not the figure: an image is
    // the property, and the caption is not part of it.
    if (node.tagName === "figure") {
      const [image, ...caption] = node.children
      return [{ ...node, properties, children: [{ ...image, properties: { ...image.properties, itemprop: kind } }, ...caption] }]
    }
    // A date or an image paragraph only wrapped the one element that is
    // the metadata: the <time>, or the <picture> (an <img> until the
    // image has been read).
    const element = node.children.find(child => child.type === "element")
    if (!element) return []
    return [{ ...element, properties: { ...element.properties, itemprop: kind } }]
  })
}

/**
 * The frontmatter keys a page shows as generic properties: the author's
 * own, the keys Vowel doesn't read. A key Vowel reads is an instruction
 * (`styles`, `tags`, `html_file`, `position`, `atproto_lexicon`) or is
 * drawn as its own element (title, slogan, date, image, description),
 * and a `<dl>` of it repeated it as content: `styles: home.css` showed
 * on the page. hiddenProperties never render. Nothing is lost by
 * leaving a key off the page: the editor takes frontmatter from the
 * source file. Two keys Vowel reads are shown: `tags`, as links to
 * their tag pages, and `status`, only when it's the author's own word
 * ("evergreen"); Vowel's four (published, hidden, …) are instructions.
 * @param {any} metadata
 * @returns {string[]}
 */
function genericKeys(metadata) {
  const ownStatus = !STATUSES.includes(metadata.fm_status)
  return (metadata.frontmatter_keys || []).filter(key => {
    if (hiddenProperties.includes(key)) return false
    if (key === "status") return ownStatus
    if (key === "tags") return true
    return !(key in EXPECTED)
  })
}

/**
 * @param {any} metadata
 * @param {import("votive").PluginAPI} api
 * @param {Votive.VotiveConfig} config
 * @param {any[]} [natural]
 * @param {any} [target] - the page, to resolve a frontmatter card's path
 * @param {unknown} [domain] - the site's, so a url to it isn't a link preview
 */
function makeFrontmatter(metadata, api, config, natural = [], target, domain) {
  const page = target ? { target, api, config, domain } : undefined
  const properties = genericKeys(metadata)

  const known = [pageIcon(metadata.fm_icon, api)].filter(Boolean)

  if (metadata.fm_date) {
    known.push(withClass(makeTime(new Date(metadata.fm_date)), "fm_date"))
  }

  if (metadata.fm_image) {
    known.push(withClass(createDynamicImage(metadata.fm_image, api, metadata.fm_image_alt ?? "", true) ?? plainImage(metadata.fm_image, metadata.fm_image_alt ?? ""), "fm_image"))
  }

  if (metadata.fm_description) {
    known.push(h("p.fm_description", { itemprop: "description" }, metadata.fm_description))
  }

  const generic = properties.map(key => {
    const name = reservedProperties.includes(key) ? key : "fm_" + key
    const value = key === "tags" ? tagLinks(metadata.fm_tags) : makeValue(metadata[name], page)
    return h(`dl.fm_${key}`, [h("dt", key), h("dd", value)])
  })

  return [...known, ...natural, ...generic]
}

/**
 * A page's own `icon:`, beneath its title with its other metadata, in
 * `<main>` and in its cards (per Sam, Dec 7): an image reference is an
 * <img>, decoration beside the title, so its alt is empty; a png or
 * jpeg is its smallest derivative, and an SVG carries its own url as
 * every SVG Vowel places does. Anything else is a property, a <dl>.
 * Never a folder's `icon`, which is the favicon: every page in the
 * folder would show it.
 * @param {unknown} value
 * @param {import("votive").PluginAPI} api
 */
function pageIcon(value, api) {
  if (value === undefined || value === null || value === "") return null
  if (!isImageReference(value)) return h("dl.fm_icon", [h("dt", "icon"), h("dd", String(value))])
  const src = imageURL(String(value), api, imageSizes[0])
  const svg = path.extname(String(src).split(/[?#]/)[0]).toLowerCase() === ".svg"
  return h("img.fm_icon", { src, alt: "", style: svg ? `--url-source: url("${src}")` : undefined })
}

/**
 * A reference to another page as a wiki shows one, after Notion: a
 * paragraph of its icon and its title, the title its link
 * (`p.reference>a[rel=bookmark]`). An image icon is `img.fm_icon`, a
 * text one (an emoji) `span.fm_icon`; with none, the layout's CSS draws
 * a page.
 * @param {any} found - the page referred to
 * @param {string | null} url - where it is, or null for a page with no file
 * @param {any} api
 */
function referenceLine(found, url, api) {
  const value = found.metadata.fm_icon
  const image = isImageReference(value) ? pageIcon(value, api) : null
  const text = value === undefined || value === null || value === "" || image ? null : h("span.fm_icon", String(value))
  const content = [image ?? text, String(found.metadata.title ?? "")].filter(Boolean)
  const classes = ["reference", ...pageClasses(found.metadata.prettyURL, found.source)]
  return h("p", { className: classes }, url ? [h("a", { href: url, rel: "bookmark" }, content)] : content)
}

/**
 * An image Vowel doesn't resize (an SVG, a webp, a gif, another site's)
 * as the page's hero: an <img>, an SVG carrying its own url as every
 * SVG Vowel places does, so a stylesheet can mask it.
 * @param {string} src
 * @param {string} alt
 */
function plainImage(src, alt) {
  const svg = path.extname(String(src).split(/[?#]/)[0]).toLowerCase() === ".svg"
  return h("img", { src, alt, itemprop: "image", style: svg ? `--url-source: url("${src}")` : undefined })
}

/**
 * A page's frontmatter `tags` as a list of links to their tag pages,
 * each `rel=tag`, as a hashtag in the text is (per Sam, Dec 3),
 * each the tag's name as written (per Sam: no "#" and no class; an
 * author who wants a "#" adds it in CSS). A leading "#" in the
 * frontmatter is the author's habit, not part of the name. Tag pages
 * are served at lowercased urls, as every url is.
 * @param {unknown} tags
 */
function tagLinks(tags) {
  const names = [tags].flat()
    .map(tag => String(tag ?? "").trim().replace(/^#/, ""))
    .filter(Boolean)
  return h("ul", names.map(name => h("li", h("a", { href: `/tags/${name.toLowerCase()}`, rel: "tag" }, name))))
}

/** @type {Votive.ProcessorWrite} */
function writeFile(target, { settings, api, config }) {

  const isRoot = target.path === "index.html"


  // A tag page used to delete itself here when no page carried its tag
  // any more, because nothing retracted a target its creator stopped
  // creating. It is a stub now: it exists exactly while the markdown
  // enumerator still lists that tag, and stops existing - row and file -
  // the moment it does not. No self-deleting targets.

  const { metadata, ...rest } = target
  // A deleted page (`status: deleted`) is kept only for atproto-publish;
  // there is nothing to render.
  if (metadata.fm_status === "deleted") return undefined
  const abstract = metadata.hastAbstract

  /** @param {string} filePath */
  function listFolders(filePath) {
    if (!filePath) return []

    const pathInfo = path.parse(filePath)
    const dir = pathInfo.dir && pathInfo.dir
    return [...listFolders(
      dir
    ), filePath]
  }

  const parsedPath = path.parse("" + target.path)

  const targetAsDir = path.relative("", path.format({
    dir: parsedPath.dir,
    name: parsedPath.name
  }))

  const ancestorFolders = listFolders(rest.dir)
  ancestorFolders.unshift("")

  const treeStyleSheets = []

  // The theme's built-in sheets come from the settings cascade (the
  // folder pass is their one writer). The project's own come from a
  // listing: every .css target with a source - a file the author wrote,
  // not one vowel generated - in this page's folder and each ancestor,
  // root first so a subfolder's loads after, and overrides, the root's.
  // The chain ends with the page's own name as a folder, because that
  // is the chain its settings cascade uses (votive's pageSettingsFolder:
  // shop.html is the index of shop/, and gets shop/'s sheets). A listing
  // rather than a second writer to the same label: folder membership
  // tracks a sheet appearing or disappearing, which is all a <link>
  // needs. (Order among the two groups is cosmetic: every theme sheet
  // is in an @layer, and an unlayered project sheet wins over any layer
  // wherever it appears.)
  // Vowel's own sheets sit at the root beside the project's, each with
  // a source path (they are stubs), so they are excluded by name:
  // another folder's colors-<key>.css, and syntax-highlighting.css,
  // which is linked below only on pages with code - it used to be
  // picked up here as a project sheet on every page.
  // The nav partial carries this page's folder chain: the header nav's
  // lists and the project stylesheets along it (see partials.js). One
  // read for both; a page whose own name is a folder takes that chain.
  const navPartial = api.target(navPartialPath(targetAsDir)) ?? api.target(navPartialPath(rest.dir))
  const projectSheets = navPartial?.metadata.sheets ?? []

  // The theme's sheets come from the same function the styles processor
  // enumerates from, so a sheet that is linked is a sheet that exists.
  // This page's theme is its folder's (a theme cascades like any
  // setting); the root's decides which theme gets the plain file names.
  const builtInSheets = themeStylesheets(settings.lastNonNull("theme"), settings.raw("theme")?.[0]?.at(-1))

  // The layout is the folder's `layout`, else the blog, after the theme:
  // it places what the theme styles (per Sam, Dec 7). Any built-in theme
  // links one, `reset` included; a theme Vowel doesn't know links none.
  const themeSheets = builtInSheets.length ? [...builtInSheets, layoutStylesheet(settings.lastNonNull("fm_layout"))] : []

  // The sheets a `styles:` names: each settings.md's along the chain,
  // root first, then the page's own frontmatter. A path is a URL path
  // from the root (frontmatter.js resolves it); a URL - a web font's
  // stylesheet - is linked as written. A path to no file is skipped,
  // with a warning: the <link> would 404. api.target() tracks it, so
  // the file appearing later relinks the page.
  // An empty `styles:` in a folder's settings.md is a null in the list.
  const listed = [...new Set([...(settings.flat("fm_styles") ?? []), ...(metadata.fm_styles ?? [])])]
    .filter(entry => typeof entry === "string")
  const external = listed.filter(entry => /^[a-z][a-z0-9+.-]*:|^\/\//i.test(entry))
  const named = listed
    .filter(entry => !external.includes(entry))
    .map(entry => ({ entry, sheet: entry.replace(/^\/+/, "").split("/").join(path.sep) }))
  const missing = named.filter(({ sheet }) => !api.target(sheet))
  missing.forEach(({ entry }) => config.log?.("warn", `${target.source ?? target.path}: styles names ${entry}, which isn't in the project`))
  const namedSheets = named.filter(({ sheet }) => !missing.some(gone => gone.sheet === sheet)).map(({ sheet }) => sheet)

  // A stub stylesheet has a source path like any other source, so the
  // `sheet.source` test alone no longer separates vowel's sheets from the
  // project's - exclude them by name instead, or every theme sheet would
  // be linked twice.
  const sheets = [...new Set([...themeSheets, ...projectSheets.map(sheet => sheet.path), ...namedSheets])]
  const projectHash = new Map(projectSheets.map(sheet => [sheet.path, sheet.hash]))

  sheets.forEach(sheet => {
        // Content hash, not Math.random() - a random value here changed
        // on every rebuild regardless of whether the CSS actually did,
        // which meant this <link>'s href always differed from the
        // previous build, which meant the live-reload client's head-diff always
        // saw a "change" and always fell back to a full page reload
        // instead of a selective DOM patch. See
        // tasks/css-cache-buster-bug.md. Hashing the raw source (stored
        // at read time, styles/index.js's readCSS) rather than the
        // minified output - the processed CSS isn't persisted back into
        // the database, only written to disk - and lightningcss's
        // transform is deterministic for a fixed target-browser config,
        // so identical raw source always produces identical output.
        // Bonus over Math.random(): api.target() registers a real
        // dependency from this page to the stylesheet it references.
        // A project sheet's hash rode in with the nav partial (one read for
        // the whole chain); a theme sheet's is read here, tracked.
        const cacheBuster = projectHash.has(sheet) ? projectHash.get(sheet) : (api.target(sheet)?.metadata?.hash ?? "")
        treeStyleSheets.push(
          h('link', {
            rel: "stylesheet",
            href: `/${sheet}?${cacheBuster}`
          })
        )
  })
  external.forEach(href => treeStyleSheets.push(h('link', { rel: "stylesheet", href })))

  // The document title: the page's own title, then every folder from
  // the page's up to the root, then the site's name, then the page's
  // own slogan, hyphen-delimited - "Hats - Shop - Site - Warm heads".
  // The homepage is the site's front door and shows the site's name and
  // its slogan.
  function createTitle() {
    if (isRoot) {
      return [site || metadata?.title, metadata?.fm_slogan]
        .filter(a => a)
        .join(" - ")
    }

    // Every folder between the page and the root, leaf first, by the
    // label its breadcrumb shows: its index page's. `name:` is the
    // site's, so the root (index 0) is left to `site`.
    const folders = ancestorFolders
      .map((folder, index) => index === 0 ? null : folderCrumb(folder, index).label)
      .slice(1)
      .reverse()
    const parts = [metadata.title, ...folders, site, metadata.fm_slogan].filter(a => a)
    return parts.length ? parts.join(" - ") : "Website"
  }


  /**
   * A folder's crumb, deduced from the path at render time rather than
   * read from a `breadcrumbs` setting the folder pass used to write.
   *
   * The folder pass is gone, and this is a better place for it anyway:
   * the lookup is tracked, so renaming a section's index page restales
   * every page whose breadcrumb names it - which the setting never did.
   *
   * A folder with an index page is a link and takes that page's own
   * breadcrumb. A folder without one is just a label: vowel no longer
   * generates a page per folder, so linking there would 404.
   */
  // A secret folder's target segment is a hash, so its readable name has
  // to come from the page's own *source* path - de-salted, because the
  // source keeps the salt and the salt must never reach the page. The
  // page has one ancestor per target segment and one per source segment,
  // aligned by depth, which is what lets the two be zipped.
  const sourceFolderNames = target.source
    ? displayPath(target.source).split(path.sep).slice(0, -1)
    : []

  function folderCrumb(folderPath, index) {
    if (!folderPath) {
      const home = api.target("index.html")
      return { label: home?.metadata?.breadcrumb || "Home", href: "/" }
    }

    // A folder's index is `<folder>.html`, from an authored `<folder>.md`
    // beside it or the generated stub.
    const indexTarget = api.target(`${folderPath}.html`)
    // index 0 is the root, so ancestor i is source segment i - 1.
    const sourceName = sourceFolderNames[index - 1]
    const label = indexTarget?.metadata?.breadcrumb
      || labelFromName(sourceName ?? folderPath.split(path.sep).at(-1))
    // folderPath is a stored folder (path.sep); an href is a url.
    return { label, href: indexTarget ? "/" + folderPath.split(path.sep).join("/") : null }
  }

  const site = siteName(settings, api)
  const title = createTitle()


  const treeHead = h('head', [
    h('meta', {
      charset: "UTF-8",
    }),
    h("meta", {
      name: "viewport",
      content: "width=device-width, initial-scale=1.0"
    }),
    // Follow the operating system's text size where the browser can
    // (Dynamic Type, Android's font scale). Safe because no sheet sets
    // the root's font size.
    h("meta", {
      name: "text-scale",
      content: "scale"
    }),
    // What made the page, as WordPress and Hugo say it: name and version.
    h("meta", {
      name: "generator",
      content: `Vowel ${VOWEL_VERSION}`
    }),
    // A link to another page of the site is prerendered when the reader
    // hovers it, so following it is instant. A static site has nothing
    // behind a link that a prerender could set off, and a browser without
    // speculation rules ignores the script.
    h("script", { type: "speculationrules" }, SPECULATION_RULES),
    h('title', title),
    h('meta', {
      property: "og:title",
      content: title
    }),
    h('meta', {
      property: "og:description",
      content: metadata.description,
    }),
    // The plain description most search engines read; og: is for
    // link previews.
    ...(metadata.description ? [h('meta', { name: "description", content: metadata.description })] : []),
    ...treeStyleSheets,
  ])

  const settingsDomain = settings.lastNonNull("fm_domain")
  if (settingsDomain) {
    const { href } = new URL(metadata.prettyURL, siteOrigin(settingsDomain))

    treeHead.children.push(
      h("meta", {
        property: "og:url",
        content: href
      }),
      h("link", {
        rel: "canonical",
        href
      })
    )
  }

  // The page's markdown mirror (markdown/mirror.js), linked only while
  // it exists. A tracked read: the page is rebuilt when its mirror is
  // declared or removed, and not when the mirror is rewritten.
  const mirror = api.target(mirrorPath(target.path))
  if (mirror) {
    treeHead.children.push(h("link", {
      rel: "alternate",
      type: "text/markdown",
      href: "/" + mirror.path.split(path.sep).join("/")
    }))
  }

  // The page's AT Protocol record, for readers that verify a document
  // against its site: standard.site's convention, so only for a
  // site.standard.document, and only for a page that can be one - it
  // needs a title and a date (its `publishedAt`). Worked out here, from
  // the settings this write reads and so is rebuilt by, rather than
  // stored by a transform that only reruns when the page is re-read.
  const record = pageRecordURI(target, settings)
  if (record.warning) config.log?.("warn", `${target.path}: ${record.warning}`)
  const standardDocument = typeof record.uri === "string" && record.uri.split("/")[3] === "site.standard.document"
  if (standardDocument && metadata.title && metadata.date) {
    treeHead.children.push(h("link", {
      rel: "site.standard.document",
      href: record.uri
    }))
  }

  // The page's own image (`image:`, or one at the top of its text)
  // wins (per Sam, Dec 2); else its preview image (plugins/preview-
  // images), when the root settings.md has `preview_images:` and the
  // image has been drawn, versioned by its content's hash, since a
  // network caches a preview by its url (a tracked read, so the page is
  // rewritten when the image is drawn again); else the site's
  // `fallback_image` (a setting, so a folder can have its own), so a
  // link preview always has one. An image is the largest derivative of
  // a png or jpeg (image.js), since the original is not published, and
  // an SVG's PNG copy, since link previews don't draw SVG.
  // Absolute with a `domain`, as Open Graph requires and og:url is:
  // most link-preview scrapers don't resolve a relative one.
  const previewSetting = settings.raw("fm_preview_images")?.[0]?.at(-1)
  const previewsOn = (previewSetting === true || typeof previewSetting === "string") && target.write !== false
  const preview = previewsOn && !metadata.image ? api.target(previewImagePath(target.path)) : undefined
  const previewHash = preview?.metadata?.hash
  const ogImagePath = previewHash
    ? `/${String(preview.path).split(path.sep).join("/")}?${previewHash}`
    : rasterURL(metadata.image || settings.lastNonNull("fm_fallback_image"), api, imageSizes.at(-1))
  const ogImage = ogImagePath && settingsDomain && !testURL(ogImagePath)
    ? new URL(ogImagePath, siteOrigin(settingsDomain)).href
    : ogImagePath
  if (ogImage) {
    treeHead.children.push(h("meta", {
      property: "og:image",
      content: ogImage
    }))
  }
  if (previewHash) {
    treeHead.children.push(
      h("meta", { property: "og:image:width", content: "1200" }),
      h("meta", { property: "og:image:height", content: "630" }),
      h("meta", { name: "twitter:card", content: "summary_large_image" })
    )
  }


  /* FIXME this could be a section title */
  if (site) {
    treeHead.children.push(h("meta", {
      property: "og:site_name",
      content: site
    }))
  }

  // `icon` is a path, everywhere (Sam, Sept 19) - a URL path from the
  // root, resolved at read like `logo` (frontmatter.js). The type is
  // taken from its extension; a browser ignores a wrong one, but a
  // right one lets it pick between several. Without one, the project's
  // own favicon.png, else the logo, else Vowel's placeholder
  // (plugins/images). A png or jpeg icon or logo is linked as its square
  // copy (faviconURL). A tracked read, so a favicon.png that appears
  // later is linked.
  // An `icon` that isn't an image reference is text, and no favicon.
  const iconSetting = isImageReference(settings.lastNonNull("fm_icon")) ? settings.lastNonNull("fm_icon") : undefined
  const ownFavicon = api.target("favicon.png") ? "/favicon.png" : undefined
  const icon = faviconURL(iconSetting, api)
    ?? ownFavicon
    ?? faviconURL(settings.lastNonNull("logo"), api)
    ?? "/favicon-placeholder.png"
  treeHead.children.push(h("link", {
    href: icon,
    rel: "icon",
    type: iconType(icon)
  }))
  // The same icon as a square PNG, for iOS's home screen and Safari's
  // fallbacks, which take neither an SVG nor a page's favicon list:
  // the copy the images plugin makes of a png, jpeg or SVG icon or logo.
  const touchIcon = touchIconURL(iconSetting, api)
    ?? (ownFavicon ? undefined : touchIconURL(settings.lastNonNull("logo"), api))
  if (touchIcon) treeHead.children.push(h("link", { href: touchIcon, rel: "apple-touch-icon" }))

  // The header nav is a partial: the lists for this page's folder chain,
  // computed once per pass by createPartialStubs and rendered once by
  // the partials processor. A page whose own name is a folder (shop.html
  // beside shop/) takes that folder's chain, which ends in its own
  // list; otherwise its folder's. The first lookup may miss - votive
  // tracks the miss, so the page is rebuilt if that folder appears.
  const treeNav = navWithChoices(navPartial ? withCurrent(navPartial.metadata.hast, metadata.prettyURL) : null)

  let treeBreadcrumbs = []

  // Always an <a>, with or without an href: the breadcrumb's CSS styles
  // its links, and a <span> among them broke it. A crumb has no href
  // only when its folder has no index page to go to.
  treeBreadcrumbs.push(
    ...ancestorFolders
      .map(folderCrumb)
      .filter(crumb => crumb.label)
      .map(crumb => h('a', crumb.href ? { href: crumb.href } : {}, crumb.label))
  )

  if (!isRoot) {
    treeBreadcrumbs.push(
      h('a', {
        href: target.metadata.prettyURL,
        'aria-current': 'page'
      }, metadata.breadcrumb)
    )
  }


  const homeLink = []


  // The smallest derivative of a png or jpeg (image.js): the original
  // is not published. An SVG is linked as it is.
  const logo = imageURL(settings.lastNonNull("logo"), api, imageSizes[0])
  const wordmark = imageURL(settings.lastNonNull("wordmark"), api, imageSizes[0])

  const identityElements = []

  // The link names the site in text - its `name:`, else the homepage's
  // title, which a generated homepage has too - so its images are
  // decorative: `alt=""`, and no aria-label to contradict it.

  if(logo) {
    identityElements.push(h("img#logo", {
      src: logo,
      style: `--url-source: url("${logo}")`,
      alt: ""
    }))
  }

  if(wordmark) {
    identityElements.push(h("img#wordmark", {
      src: wordmark,
      style: `--url-source: url("${wordmark}")`,
      alt: ""
    }))
  }

  const identity = h("a", {
    href: "/",
    rel: "home"
  }, [...identityElements, site ? h("b", site) : null].filter(Boolean))


  // if (site) {
  //   headerElements.push(h('a#title', { href: "/", rel: "home" }, site))
  // }

  // Both navs are popovers (per Sam, Dec 7), each opened by a button in
  // the header: the global nav's first, the local nav's before it. The
  // local nav holds the social links, so it is there for them alone
  // too. The global nav is in the aside, after <main>.
  const socialList = socialLinksList(settings, api, { "aria-label": "Social links" })
  const headerNav = treeNav
    ? { ...treeNav, children: [...treeNav.children, socialList].filter(Boolean) }
    : socialList ? localNav([socialList]) : null
  const asidePartial = api.target(ASIDE_PARTIAL)
  const asideTree = navWithChoices(asidePartial ? withCurrent(asidePartial.metadata.hast, metadata.prettyURL) : null)
  // The social links end the global nav (per Sam, Dec 8), and are in
  // the footer only where there is none. A list of their own: a hast
  // node in two parents would be visited twice.
  const asideSocial = asideTree ? socialLinksList(settings, api, { "aria-label": "Social links" }) : null
  const asideNav = asideTree && asideSocial ? { ...asideTree, children: [...asideTree.children, asideSocial] } : asideTree
  const treeHeader = h('header', [
    asideNav ? globalNavButton() : null,
    identity,
    headerNav ? localNavButton() : null,
    headerNav
  ].filter(Boolean))


  // Every heading's id is prefixed (headingIds.js), so none can be the
  // page's own: a heading called "Content" was section#content's.
  const slugger = unified()
    .use(slug, { prefix: HEADING_ID_PREFIX })
    .use(toc, {
      // No class per level, item and link: the nesting is the <ol>
      // structure, and `nav[aria-label=Contents]` is the hook. An empty
      // string is how rehype-toc turns each one off.
      cssClasses: { toc: "", list: "", listItem: "", link: "" },
      customizeTOC: (toc) => {
        toc.properties = {
          "aria-label": "Contents"
        }
      }
    })

  const treeContentSlugged = slugger.runSync(abstract)

  const treeTableOfContents = treeContentSlugged.children.shift()

  // One walk for everything that renders against other targets, settings
  // or the url store: relative links, wikilinks, icons, code highlighting,
  // images, directives, link previews and alerts. See writeRules.js.
  // After the slugger, so a listing's headings stay out of the contents.
  const walked = { target, api, config, settings, makeHeader, makeTable, referenceLine, cardProperties: defaultCardProperties, highlighted: false, diagrams: { count: 0 } }
  writeWalk(abstract, walked)

  // After the walk, so a natural image is already its <picture>.
  const natural = naturalMetadata(abstract)
  const treeMainHead = makeFrontmatter(metadata, api, config, natural, target, settings.lastNonNull("fm_domain"))

  const tableOfContents = navWithChoices(treeTableOfContents)
  if (tableOfContents) treeMainHead.push(tableOfContents)

  if (walked.highlighted) {
    // syntax-highlighting.css is always declared by the styles processor
    // (a stub); a page only decides whether to link it.
    treeHead.children.push(h('link', { rel: "stylesheet", href: "/syntax-highlighting.css" }))
  }

  // Who links here: a partial, declared only for a page something links
  // to (see partials.js). Outside section#content, beside the breadcrumbs
  // and the contents, because it is generated: the editor ingests
  // #content and must not see it. A page with no linkers reads a miss,
  // which votive tracks, so the first linker rebuilds it.
  const backlinksPartial = target.source ? api.target(backlinksPartialPath(target.path)) : undefined
  const treeBacklinks = backlinksPartial ? backlinksPartial.metadata.hast : null

  // The order buttons, a partial too, declared only for a page in a
  // folder with a numerical order (partials.js, sequenceStubs).
  const sequencePartial = target.source ? api.target(sequencePartialPath(target.path)) : undefined
  const treeSequence = sequencePartial ? sequencePartial.metadata.hast : null

  // AT Protocol interactions, when the site collects them: what `vowel
  // fetch` wrote to the URL store (atproto/interactions.js),
  // read like a link preview. Never fetched by the build.
  const interactionCollections = settings.raw("fm_atproto_interactions")?.[0]
  // What the page is to AT Protocol: a property naming it is left out.
  const interactionSelf = new Set([
    settingsDomain ? new URL(metadata.prettyURL, siteOrigin(settingsDomain)).href : undefined,
    pageRecordURI(target, settings).uri
  ].filter(Boolean))
  const treeInteractions = Array.isArray(interactionCollections) && interactionCollections.length && target.source
    ? makeInteractions(api.url(INTERACTIONS_KEY)?.pages?.[metadata.prettyURL], interactionCollections, settings.flat("fm_atproto_hide"), interactionSelf)
    : null

  const treeMain = h('main',
    {
      itemscope: true,
      // The page image's dominant color, for anything in <main> to use.
      style: dominantStyle(metadata.image, api)
    },
    [
      // The title is main's first child: the one piece of data hoisted out
      // of the content regardless of where the author placed it.
      ...(metadata.title ? [h("h1", metadata.fm_title ? { className: ["fm_title"] } : {}, metadata.title)] : []),
      // A slogan is the page's, not the site's: under its title. An
      // itemprop, not an id: a listing can hold several, one per card.
      ...(metadata.fm_slogan ? [h("p.fm_slogan", { itemprop: "slogan" }, metadata.fm_slogan)] : []),
      navWithChoices(h('nav', {
        'aria-label': 'Breadcrumbs'
      }, treeBreadcrumbs)),
      treeMainHead,
      h('section#content', abstract),
      treeSequence,
      treeBacklinks,
      treeInteractions
    ].filter(Boolean))

  // The aside tree is one partial, the same on every page. Without a
  // nav worth rendering there is no aside at all.
  const treeAside = asideNav ? h("aside", asideNav) : null

  // "Made with Vowel", unless `shoutout: false` (per Sam, Dec 3): in a
  // page's frontmatter for that page, in a settings.md for its folder
  // and below. The page's own wins, then the nearest folder's.
  const shoutout = metadata.fm_shoutout ?? settings.lastNonNull("fm_shoutout")
  const treeFooter = h('footer', [
    asideNav ? null : socialLinksNav(settings, api),
    h('section#copyright', `© ${new Date().getFullYear()}`),
    shoutout === false ? null : h('section#shoutout', [
      "Made with ",
      h('a', isExternalURL("https://vowel.cc", settings.lastNonNull("fm_domain"))
        ? externalProperties({ href: "https://vowel.cc" })
        : { href: "https://vowel.cc" }, "Vowel"),
    ])
  ].filter(Boolean))

  const treeBody = h("body", { className: pageClasses(target.metadata.prettyURL, target.source) }, [
    treeHeader,
    treeMain,
    treeAside,
    treeFooter
  ])

  const tree = h(
    null,
    [
      {
        type: "doctype",
        name: 'html'
      },
      h('html',
        {
          lang: "en"
        },
        [
          treeHead,
          treeBody
        ]
      )
    ]
  )

  // Not caught here: a throw is votive's to report (attempt.js), as one
  // error line naming the page, and the page stays stale. Caught and
  // logged here, it was marked fresh, and the old page stayed up.
  const data = unified()
    .use(rehypePresetMinify)
    // `<!doctype html>`: the minify preset turns on tightDoctype, and a
    // doctype without its space is a parse error to a validator.
    .use(rehypeStringify, { tightDoctype: false })
    .stringify(tree)

  return {
    data
  }
}

/**
 * The table view of a glob directive: one row per page, one column per
 * named property. `title` links to the page, `image` renders it, `date`
 * is a <time>, an array is joined, anything else is text. A property
 * no page has still gets its column - the author asked for it.
 * @param {string[]} classes
 * @param {string[]} properties
 * @param {any[]} targets
 * @param {import("votive").PluginAPI} api
 * @param {(target: any) => any[]} [contentOf] - a `content` column's
 *   cell, under ?content
 */
function makeTable(classes, properties, targets, api, contentOf) {
  const valueOf = (metadata, name) => metadata[name] ?? metadata["fm_" + name]

  const cell = (target, name) => {
    if (name === "content" && contentOf) return h("td", contentOf(target))
    const value = valueOf(target.metadata, name)
    if (name === "title" && isPageWithoutFile(target)) return h("td", value ?? "")
    if (name === "title") return h("td", h("a", { href: target.metadata.prettyURL }, value ?? target.metadata.prettyURL))
    if (value === undefined || value === null) return h("td")
    if (name === "image") return h("td", createDynamicImage(String(value), api, "") ?? String(value))
    if (name === "date") return h("td", makeTime(new Date(value)))
    if (Array.isArray(value)) return h("td", value.join(", "))
    return h("td", String(value))
  }

  // In a <figure>, like a markdown table (markdown/index.js). The
  // directive's parameters stay on the <table>, where the editor reads them.
  return h("figure.table", h("table", { class: classes }, [
    h("thead", h("tr", properties.map(name => h("th", name)))),
    h("tbody", targets.map(target => h("tr", properties.map(name => cell(target, name)))))
  ]))
}

/**
 * Injects votive's live-reload client and the dev-preview save widget into
 * a served HTML page - dev-server only, never touches what's written to
 * disk. This is the one place the CLI's own browser tab and an embedder
 * pointing a native window at the same server (vowel-desktop) actually
 * share UI - it's the same served HTML either way, so there's nothing
 * per-host to build. See tasks/desktop-app-architecture.md, Part 3.
 * @param {Buffer} body
 */
/**
 * What the in-page editor and the settings panel need to save: the
 * page's source path and text, and the root settings.md's. Put into the
 * page here, in the preview only - a served file is never what was
 * written to disk, and the source path of a secret page carries its
 * salt, which is fine in the author's own browser and nowhere else.
 * `settings` is the folder's view; the root slot of `markdown` is the
 * root settings.md, or null when the project has none yet.
 */
function previewSource(target, settings, config) {
  const rootSettings = settings?.raw?.("markdown")?.[0]
  // A page Vowel makes (a homepage, a folder's index, a tag page) has a
  // stub's source path but no file, and is no path to the editor, which
  // then says it is generated rather than that its file is missing.
  const file = target?.source && existsSync(path.join(config.sourceFolder, target.source)) ? target.source : null
  return {
    path: file,
    markdown: target?.metadata?.markdown ?? null,
    settings: { path: "settings.md", markdown: rootSettings?.at(-1) ?? null },
    // The in-page editor is not part of 1.0: its bundle, and this, are
    // in the page only when the dev server was started with
    // `vowel --editor` (config.editor).
    editor: config?.editor === true
  }
}

function handlePreviewRequest(body, { target, settings, config } = {}) {
  const html = body.toString("utf-8")
  const fileSplit = html.split("</body>")
  if (config?.editor !== true) {
    fileSplit.splice(1, 0, `<script type="module">${liveReloadScript}</script>`)
    return fileSplit.join("")
  }
  // "<" escaped so a "</script>" inside the markdown cannot end the tag.
  const source = JSON.stringify(previewSource(target, settings, config)).replaceAll("<", "\\u003c")
  fileSplit.splice(1, 0, `<script type="application/json" id="vowel-source">${source}</script><script type="module">${editorClientScript}</script>`)
  return fileSplit.join("")
}

// Vowel always synthesizes a 404.html target (see readFolder in
// markdown/index.js) - when a requested .html page doesn't exist, serve
// that instead of an empty 404 body.
function handlePreviewError() {
  return "404.html"
}

const writeHTML = {
  extensions: [".html"],
  format: "text",
  // The partials (header nav per folder, the aside tree) are stubs this
  // processor declares and the partials processor reads.
  createStubs: ({ api }) => createPartialStubs(api),
  expandStubs: expandPartial,
  writeFile,
  handlePreviewRequest,
  handlePreviewError
}


/** @type {Votive.VotivePlugin} */
const vowelWriteHTMLPlugin = {
  name: "vowel-write-html",
  processors: [writeHTML, partialsProcessor],
}

export default vowelWriteHTMLPlugin