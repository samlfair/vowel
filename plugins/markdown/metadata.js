import { toString as mdastToString } from 'mdast-util-to-string'
import extractDate, { dateSpan } from "./../../extractDate.js"
import { testURL, labelFromName } from "./../../utils.js"
import path from "node:path"
import { displayPath } from "../../secretPaths.js"
import pathDate from "../../pathDate.js"
import { coerce, parseFrontmatter, toISODate } from "./frontmatter.js"

/**
 * An HTML comment, or several in a row with nothing else between them.
 * It stays in the page, but metadata never reads it (per Sam): a
 * comment is not a title, a date or a description, and it doesn't take
 * a block's place in the scan for one.
 * @param {any} node
 */
function isComment(node) {
  return node.type === "html" && /^\s*(?:<!--[\s\S]*?-->\s*)+$/.test(node.value)
}

/**
 * A reference or a listing directive (`/blog/post`, `/blog/**`,
 * `./drafts/*`) alone in a paragraph: an instruction to the html plugin,
 * not prose, so never the page's description (a section index's own
 * listing line was). Same test as writeRules' directive rule.
 * @param {any} block
 */
function isDirective(block) {
  const children = block.children ?? []
  return children.length === 1 && children[0].type === "text" && /^(\/|\.\.?\/|~\/)\S*$/.test(metadataText(block).trim())
}

/**
 * A node's text for metadata: mdastToString with its HTML comments left
 * out, at any depth. Where a comment sat between two words, the spaces
 * either side of it close up to one.
 * @param {any} node
 * @returns {string}
 */
function metadataText(node) {
  if (isComment(node)) return ""
  if (!node.children) return mdastToString(node)
  const text = node.children.map(metadataText).join("")
  if (!node.children.some(isComment)) return text
  return text.replace(/[ \t]{2,}/g, " ")
}

/**
 * An image the page's text names, as the browser resolves it from the
 * page: `pic.jpg` and `./pic.jpg` are the page's folder's, `../pic.jpg`
 * its parent's, `/pic.jpg` the root's. Stored as a path from the root,
 * the way the html write resolves the same image (`fromPage` in
 * writeRules.js), because a listing card and `og:image` read it from
 * pages in other folders. An external url is left as written. (A
 * frontmatter `image:` is a setting-style path instead: `resolvePath`.)
 * @param {string} url - as written
 * @param {string} folder - the page's target folder, project-relative ("" at the root)
 */
export function imageFromPage(url, folder) {
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("//")) return url
  const base = new URL(folder ? `/${folder.split(path.sep).join("/")}/` : "/", "thismessage://")
  return decodeURIComponent(new URL(url.replaceAll("#", "%23"), base).pathname)
}


/**
- menu_item: true | false
- secret_url: true | false
*/

// Frontmatter keys that are vowel's own controls rather than content, and
// so keep their bare name instead of being prefixed.
/**
 * Frontmatter keys that are recorded in metadata but never rendered into
 * the page. The editor reproduces a file's frontmatter from the source
 * (GET <page>?source), not from what it rendered, so a key can be kept
 * out of the page without being lost on save. `secret_key` is the case
 * that forced it: the page rendered its own key, and the secret URLs of
 * every page sharing that key follow from it.
 */
/**
 * Frontmatter keys that never render into the page.
 *
 * `published` is the old spelling of `status` (`published: false` was
 * a draft); Vowel no longer reads it, and a page that still has it
 * shouldn't show it (per Sam). `secret_key` was the first entry, gone
 * now that secrecy is a path property (see secretPaths.js).
 */
export const hiddenProperties = ["published"]

export const reservedProperties = [
  "rss_item",
  "sitemap_item",
  "html_file",
  "markdown_mirror",
  "global_nav_item",
  "local_nav_item",
  "theme",
  "logo",
  "wordmark"
]

/**
 * The labels Vowel stores without the `fm_` prefix, which is what a glob
 * filter names as written (plugins/html/globFilter.js): the keys kept as
 * the author wrote them, and the ones selectMetadata derives from
 * several sources - `date` is a frontmatter date or one read from the
 * text, `title` is a frontmatter title or the heading's, `tags` is the
 * frontmatter's and the page's hashtags. Filtering on `date` therefore
 * finds an inferred date too, which is what an author means by it; the
 * frontmatter's alone is `fm_date`, which a filter can also name. Every
 * other name is the author's own key, stored `fm_<key>`.
 */
export const unprefixedProperties = [
  ...reservedProperties,
  "title",
  "date",
  "description",
  "breadcrumb",
  "author",
  "image",
  "image_alt",
  "tags"
]

/**
 * A "#" heading is the page title only in first position (frontmatter
 * aside). Anywhere else it is an ordinary heading, demoted by
 * normalizeHeadingLevels.
 * @param {object} tree
 */
export function findTitleNode(tree) {
  const [first] = tree.children.filter(child => child.type !== "yaml" && !isComment(child))
  if (!first) return null
  if (first.type !== "heading" || first.depth !== 1) return null
  return first
}

/** The block containers a heading can sit in: a heading is never inside a paragraph. */
const HEADING_CONTAINERS = new Set(["root", "blockquote", "list", "listItem", "footnoteDefinition"])

/**
 * Every heading in a tree, in a blockquote, a list or a footnote too.
 * @param {object} node
 * @returns {object[]}
 */
function headingsIn(node) {
  if (node.type === "heading") return [node]
  if (!HEADING_CONTAINERS.has(node.type)) return []
  return node.children.flatMap(headingsIn)
}

/**
 * One h1 per page, the title. When any other heading is an h1, every
 * heading but the title moves down a level, so the outline keeps its
 * shape: a `#` then a `##` is an h2 then an h3. An h6 stays an h6. It
 * replaced mdast-normalize-headings, which shifted every heading to
 * make the first one the h1, a different rule that would fight this one;
 * the first version here demoted only the h1s and flattened what
 * followed them.
 * @param {object} tree
 */
export function normalizeHeadingLevels(tree) {
  const titleNode = findTitleNode(tree)
  const headings = headingsIn(tree).filter(heading => heading !== titleNode)
  if (!headings.some(heading => heading.depth === 1)) return
  for (const heading of headings) {
    heading.depth = Math.min(heading.depth + 1, 6)
  }
}

/**
 * Marks a recognized date so it renders as <time>, keeping the author's
 * wording. The editor reads the element's text back, so that wording
 * survives the round trip and the markup is simply re-inferred on the
 * next build.
 * @param {object} paragraph
 * @param {Date} date
 */
function markAsTime(paragraph, date) {
  paragraph.children = [{
    type: "time",
    datetime: date.toISOString(),
    children: paragraph.children
  }]
}

/**
 * Recognizable data that may precede the content. A block is data only
 * when the property it would fill is still empty: a date line on a page
 * whose frontmatter has a `date:`, or a second date line, is content,
 * and the scan stops there (per Sam). Returns what the block is: "date"
 * or "image" for natural metadata, which the html plugin lifts out of
 * the content and renders with the page's metadata (the source is never
 * changed); "skip" for a line that is neither metadata nor content (a
 * listing, a bare url); false for content. Adding another inferred
 * property later (an ISBN, say) means adding a branch here, not new
 * plumbing.
 *
 * @param {object} block
 * @param {object} metadata
 * @param {string} folder - the page's target folder, for a relative image
 * @returns {boolean} whether the block was recognizable data
 */
function recognizeData(block, metadata, folder) {
  if (block.type !== "paragraph") return false
  const children = block.children.filter(child => !isComment(child))
  const [child] = children

  const imageFilled = Boolean(metadata.fm_image || metadata.inferred_image)

  // An image, alone or with its caption after it on the same line: the
  // html write makes the pair a <figure> and lifts it whole. The caption
  // is not a property of the page.
  if (child?.type === "image") {
    if (imageFilled) return false
    metadata.inferred_image = imageFromPage(child.url, folder)
    metadata.inferred_alt_text = child.alt
    return "image"
  }

  if (children.length !== 1) return false

  const text = metadataText(block)

  if (isDirective(block)) return "skip"

  if (testURL(text)) {
    const url = new URL(text)
    if (text.match(/\.(jpeg|jpg|png)$/)) {
      if (imageFilled) return false
      metadata.inferred_image = url
    } else {
      metadata.inferred_link = url
    }
    return "skip"
  }

  // A date is a property of the page only when the author wrote it as
  // the whole paragraph and nothing else: one unmarked text node. Bold,
  // italic, a link, or code around it makes it prose that happens to
  // contain a date - the paragraph is saying something, not declaring a
  // field. (Siblings are already excluded by the single-child check
  // above.)
  if (child.type !== "text") return false

  // And it has to *be* the date, not mention one. mdast hands back
  // "Published on 2026-03-04 by us." as a single text node, so the
  // single-child check above cannot tell that apart from a bare date.
  const span = dateSpan(text)
  if (!span || span.trim() !== text.trim()) return false

  const date = extractDate(text)
  if (!date) return false
  if (metadata.fm_date || metadata.inferred_date) return false

  // Stored as ISO, like a frontmatter date (frontmatter.js, toISODate):
  // one format in the column, which sorts lexically.
  metadata.inferred_date = toISODate(date)
  markAsTime(block, date)
  return "date"
}

/**
 * The index of the rule that ends a description, when only data (a
 * date, an image) stands between it and the paragraph at `from - 1`;
 * else -1. A trial run: nothing is recognized into the page's metadata
 * or its blocks.
 * @param {object[]} blocks
 * @param {number} from
 * @param {object} metadata
 * @param {string} folder
 */
function ruleAfterData(blocks, from, metadata, folder) {
  const trial = { ...metadata }
  for (const [offset, block] of blocks.slice(from).entries()) {
    if (block.type === "thematicBreak") return from + offset
    const recognized = recognizeData(structuredClone(block), trial, folder)
    if (recognized !== "image" && recognized !== "date") return -1
  }
  return -1
}

/**
 * Marks a block as natural metadata - written in the text, not the
 * frontmatter - for the html plugin to lift out of the content
 * (`data-metadata`, which it removes): "date", "image", "description",
 * or "end" for the rule that closed the description, which renders as
 * nothing. A description is marked as one where it is rendered.
 * @param {object} block
 * @param {"date" | "image" | "description" | "end"} kind
 */
function markAsNatural(block, kind) {
  const itemprop = kind === "description" ? { itemprop: "description" } : {}
  const hProperties = { ...block.data?.hProperties, ...itemprop, dataMetadata: kind }
  block.data = { ...block.data, hProperties }
}

/**
 * The frontmatter block into metadata, under frontmatter.js's rules:
 * unparseable YAML goes back into the content, and every key vowel
 * reads is checked and coerced, with one error line per problem.
 * @param {object} tree
 * @param {object} node
 * @param {object} metadata
 * @param {string} filePath
 * @param {string} folder - what `./` paths resolve against
 * @param {(message: string) => void} report
 */
function readFrontmatter(tree, node, metadata, filePath, folder, report) {
  const read = parseFrontmatter(tree, node, filePath, report)
  if (!read) return

  const parsed = read.values
  const frontmatter = coerce(parsed, filePath, folder, report, read.points)

  for (const key in frontmatter) {
    const name = reservedProperties.includes(key) ? key : "fm_" + key
    metadata[name] = frontmatter[key]
  }

  // Recorded because presence alone cannot distinguish a property the
  // author wrote from one selectMetadata derived: breadcrumb defaults to
  // the file's name, and would otherwise render as though it had been
  // declared.
  // The keys as written, so a coerced-away key still counts as declared.
  metadata.frontmatter_keys = Object.keys(parsed)
}

/**
 * @param {object} tree
 * @param {string} filePath - project-relative
 * @param {string | null} targetPath - project-relative, or null for a
 *   source that routes nowhere
 * @param {(message: string) => void} [report] - where a problem with the
 *   file's frontmatter is told (frontmatter.js); the caller's error log
 */
function getMetadata(tree, filePath, targetPath, report = () => {}) {
  const metadata = {}

  const frontmatterNode = tree.children.find(child => child.type === "yaml")
  // Paths resolve against where the page is published - the target's
  // folder, which for a secret folder is the hashed one - or, for a
  // source with no target, where it would have been.
  const folder = path.dirname(targetPath ?? filePath).replace(/^\.$/, "")
  if (frontmatterNode) readFrontmatter(tree, frontmatterNode, metadata, filePath, folder, report)

  const titleNode = findTitleNode(tree)
  if (titleNode) {
    metadata.inferred_title = metadataText(titleNode).trim() || labelFromName(path.parse(filePath).name)
  }

  // Everything up to the first block that is not recognizable data is
  // metadata; that first block is where the content begins, and it also
  // supplies the description.
  const blocks = tree.children.filter(child => child.type !== "yaml" && child !== titleNode && !isComment(child))

  for (const [index, block] of blocks.entries()) {
    const recognized = recognizeData(block, metadata, folder)
    if (recognized === "skip") continue
    if (recognized) {
      markAsNatural(block, recognized)
      continue
    }

    // One paragraph and then a rule: the author ended their metadata
    // with the rule, so the paragraph *is* the description - stated,
    // not guessed, so it outranks a slogan. With a `description:` in the
    // frontmatter it is an ordinary paragraph, and the rule an ordinary
    // rule. (`text` then `---` on the next line is a heading in
    // markdown, not a paragraph and a rule; it takes a blank line.)
    // The rule may come after more data: a paragraph, an image and the
    // rule is the same metadata as an image, a paragraph and the rule
    // (per Sam, Dec 2). That data is recognized here, after the
    // paragraph.
    const rule = !metadata.fm_description && block.type === "paragraph" ? ruleAfterData(blocks, index + 1, metadata, folder) : -1
    if (rule !== -1) {
      metadata.declared_description = metadataText(block).trim()
      markAsNatural(block, "description")
      for (const data of blocks.slice(index + 1, rule)) markAsNatural(data, recognizeData(data, metadata, folder))
      markAsNatural(blocks[rule], "end")
      break
    }

    // Otherwise the content's first paragraph is the description; only
    // a paragraph is prose (per Sam, Dec 9). A code block, a list, a
    // quote, an alert, a heading or a table first was its text.
    const paragraph = blocks.slice(index).find(candidate => candidate.type === "paragraph" && !isDirective(candidate))
    if (!metadata.fm_description && paragraph) metadata.inferred_description = metadataText(paragraph).trim()
    break
  }

  // The title is the single exception to leaving data in place: it is
  // hoisted out of the content and rendered as main's first child.
  if (titleNode) {
    tree.children.splice(tree.children.indexOf(titleNode), 1)
  }

  // Through displayPath first: a secret segment carries its salt in the
  // source filename, and inferred_label feeds both `title` and
  // `breadcrumb`. This is the one place a filename becomes text a reader
  // sees, so it is the one place the salt has to be stripped.
  const pathInfo = path.parse(displayPath(filePath))

  // A date the author wrote wins; failing that, the one the path spells
  // (`journal/2024/april/1.md`).
  if (!metadata.fm_date && !metadata.inferred_date) {
    const date = pathDate(displayPath(filePath))
    if (date) metadata.inferred_date = toISODate(date)
  }

  metadata.inferred_label = labelFromName(pathInfo.name)

  // A two-digit prefix is a position (`32-how-to-draw.md` is 32), which
  // orders a list only when every page in it has one (sortPages). It
  // stays in the title and the url (per Sam): a title the author writes
  // replaces it anyway.
  const prefix = pathInfo.name.match(/^(\d{2})-/)
  if (prefix) metadata.inferred_position = Number(prefix[1])

  // What a [[wikilink]] matches, the way Obsidian matches: the filename
  // without its extension, case-insensitively, plus any `aliases:` the
  // author declared. Lowercased here once so the lookup is one equality
  // (writeRules.js, resolveNote).
  metadata.note_key = pathInfo.name.toLowerCase()
  if (Array.isArray(metadata.fm_aliases)) metadata.note_aliases = metadata.fm_aliases.map(alias => String(alias).toLowerCase())

  if (targetPath) {
    const targetInfo = path.parse(targetPath)
    // Only the root's index.html is `/`; `blog/index.html` is a page
    // called index, at `/blog/index`.
    const name = targetInfo.name === "index" && !targetInfo.dir ? "" : targetInfo.name
    // FIXME the prettyURL should include the preceding slash
    metadata.prettyURL = (new URL(`${targetInfo.dir}/${name}`, "thismessage:/")).pathname
  }

  selectMetadata(metadata)

  return metadata
}



function selectMetadata(metadata) {
  const date =
    metadata.fm_date
    || metadata.inferred_date

  if (date) {
    metadata.date = date
  }

  const title =
    metadata.fm_title
    || metadata.inferred_title
    || metadata.inferred_label

  if (title) {
    metadata.title = title
  }

  // The file's name, not its title (per Sam): a label that reads badly
  // is the author's cue to write `breadcrumb:`.
  const breadcrumb =
    metadata.fm_breadcrumb
    || metadata.inferred_label

  if (breadcrumb) {
    metadata.breadcrumb = breadcrumb
  }

  const description =
    metadata.fm_description
    || metadata.declared_description
    || metadata.fm_slogan
    || metadata.inferred_description

  if (description) {
    metadata.description = description
  }

  // The page's own author, for its feed entry. The site's `author` in
  // settings.md is the feed's; Atom applies it to any entry without one.
  if (metadata.fm_author) {
    metadata.author = metadata.fm_author
  }

  const image =
    metadata.fm_image
    || metadata.inferred_image

  if (image) {
    metadata.image = image
    // The hero's alt (per Sam, Nov 11 and 20): `image_alt:` for a
    // frontmatter image, else empty, since a hero illustrates a title
    // already there; an image in the text keeps the alt written there.
    metadata.image_alt = metadata.fm_image
      ? metadata.fm_image_alt ?? ""
      : metadata.inferred_alt_text ?? ""
  }
}

export default getMetadata
