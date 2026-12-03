import { createVisitor } from "./visitor.js"
import { normalizeLink } from "./links.js"
import { emojiFor } from "./emoji.js"
import { toTitleCase } from "../../utils.js"
import { citationIdentifier, isURLSource } from "./citations.js"

/**
 * The read walk: one pass over the mdast that records what the page
 * says about itself and marks it up in place. Reading, per Sam's
 * convention - metadata extraction and the AST mutation that goes with
 * it happen together, in readFile, once.
 *
 * Context: `{ filePath, tags: string[], links: string[], citations: Map }`.
 * The caller copies `tags` and `links` onto metadata afterwards, and
 * makes a footnote definition for each of `citations` (citations.js).
 */

/** `#tag`, preceded by the start of the text or whitespace. */
const HASHTAG = /(^|\s)#([\w\-\/]+)\b/

/**
 * `#tag` becomes a link to the tag page and is recorded. Runs on every
 * text node outside code and links, so a tag in the middle of a
 * sentence counts (the old paragraph-is-one-text-node rule did not).
 * The class is what lets the editor's serializer write `#tag` back
 * rather than a generic link.
 * @type {import("./visitor.js").InlineRule}
 */
const hashtag = {
  name: "hashtag",
  pattern: HASHTAG,
  resolve: (match, context) => {
    const [, before, tag] = match
    if (!context.tags.includes(tag)) context.tags.push(tag)
    const link = {
      type: "link",
      url: `/tags/${tag}`,
      data: { hProperties: { className: ["hashtag"], rel: ["tag"] } },
      children: [{ type: "text", value: `#${tag}` }]
    }
    return before ? [{ type: "text", value: before }, link] : link
  }
}

/**
 * An explicit link to a page in this site is recorded for backlinks;
 * the node itself is left alone. See links.js for what counts.
 * @type {import("./visitor.js").BlockRule}
 */
const link = {
  name: "link",
  test: (node) => node.type === "link",
  transform: (node, index, parent, context) => {
    record(context, node.url)
  }
}

/**
 * A bare reference paragraph - a line that is just `/blog/post`,
 * `./post.md` or `~/blog/post.md` - is a link too, in Vowel's own
 * spelling (links.js). The html write renders it as a reference card.
 * @type {import("./visitor.js").BlockRule}
 */
const reference = {
  name: "reference",
  test: (node) => node.type === "paragraph"
    && node.children?.length === 1
    && node.children[0].type === "text"
    && /^(\/|\.\.?\/|~\/)\S*$/.test(node.children[0].value.trim()),
  transform: (node, index, parent, context) => {
    record(context, node.children[0].value.trim(), "path")
  }
}

/**
 * @param {{ filePath: string, links: string[] }} context
 * @param {string} href
 * @param {"link" | "path"} [kind]
 */
function record(context, href, kind = "link") {
  const normalized = normalizeLink(href, context.filePath, kind)
  if (normalized && !context.links.includes(normalized)) context.links.push(normalized)
}

/**
 * A citation (citations.js) as a GFM footnote reference. Each distinct
 * source and comment is one note, so citing it again reuses its number,
 * as a repeated GFM label does. A source in the project is a link, for
 * backlinks; a url is not.
 * @param {any} node - a `citation`
 * @param {{ filePath: string, links: string[], citations: Map<string, any> }} context
 */
function citationReference(node, context) {
  // Keyed by the file a path names, so `./x.md` and `~/x.md` are one source.
  const resolved = isURLSource(node.source) ? node.source : normalizeLink(node.source, context.filePath, "path") ?? node.source
  const key = `${resolved}|${node.comment}`
  const known = context.citations.get(key)
  const taken = new Set([...context.citations.values()].map(entry => entry.identifier))
  const identifier = known?.identifier ?? citationIdentifier(resolved, node.comment, taken)
  if (!known) context.citations.set(key, { identifier, source: node.source, comment: node.comment, position: node.position })
  if (!isURLSource(node.source)) record(context, node.source, "path")
  return { type: "footnoteReference", identifier, label: identifier, position: node.position }
}

/** @type {import("./visitor.js").BlockRule} */
const citation = {
  name: "citation",
  test: (node) => node.type === "citation",
  transform: (node, index, parent, context) => citationReference(node, context)
}

/** @param {any} node */
const isCitation = (node) => node.type === "citation"

/**
 * A paragraph of nothing but citations cites its sources for the whole
 * page: their notes are made, and the paragraph, marked
 * `data-citations`, is removed at write with its back-links.
 * @type {import("./visitor.js").BlockRule}
 */
const blockCitation = {
  name: "block citation",
  test: (node) => node.type === "paragraph"
    && node.children.some(isCitation)
    && node.children.every(child => isCitation(child) || (child.type === "text" && !child.value.trim())),
  transform: (node, index, parent, context) => ({
    ...node,
    data: { ...node.data, hProperties: { ...node.data?.hProperties, dataCitations: true } },
    children: node.children.filter(isCitation).map(child => citationReference(child, context))
  })
}

/**
 * The citations in a blockquote, not in a quote nested inside it.
 * @param {any} node
 * @returns {any[]}
 */
const quotedCitations = (node) => (node.children ?? []).flatMap(child => isCitation(child) ? [child] : child.type === "blockquote" ? [] : quotedCitations(child))

/**
 * A blockquote that cites a source has it as its `cite`, the last one
 * when it cites several (per Sam). A source path is the page's url once
 * the html write resolves it.
 * @type {import("./visitor.js").BlockRule}
 */
const quoteCitation = {
  name: "quote citation",
  test: (node) => node.type === "blockquote",
  transform: (node) => {
    const last = quotedCitations(node).at(-1)
    if (last) node.data = { ...node.data, hProperties: { ...node.data?.hProperties, cite: last.source } }
  }
}

/** `[[Name]]`, `[[Name#Section]]`, `[[Name|the words]]`, any combination. */
const WIKILINK = /\[\[([^\]|#]+)(#[^\]|]+)?(\|[^\]]+)?\]\]/

/** `:name:` or `:folder/name:` */
const SHORTCODE = /:([a-z0-9_+-]+(?:\/[a-z0-9_+-]+)?):/

/**
 * `[[Hello World]]` is parsed here and resolved at write (the html
 * plugin's writeRules.js), because resolution needs every target to
 * exist and has to run again when the note appears. The node carries
 * its parameters - name, section, label - so the write has what it
 * needs and the editor can put `[[...]]` back. Recorded in `links` as
 * `[[Name]]`, which is how the linked page finds its backlink.
 * @type {import("./visitor.js").InlineRule}
 */
const wikilink = {
  name: "wikilink",
  pattern: WIKILINK,
  resolve: (match, context) => {
    const [, name, section, label] = match
    // Recorded by the note's key - the last path segment, lowercased -
    // which is what resolves it at write (writeRules.js, resolveNote)
    // and what the backlink index matches (partials.js).
    const key = name.trim().replace(/^\/+/, "").split("/").at(-1)?.trim().toLowerCase()
    const reference = `[[${key}]]`
    if (key && !context.links.includes(reference)) context.links.push(reference)
    return {
      type: "wikilink",
      name: name.trim(),
      section: section ? section.slice(1).trim() : undefined,
      children: [{ type: "text", value: label ? label.slice(1) : name.trim() }]
    }
  }
}

/**
 * An emoji's name is the character itself, since a shortcode is a way
 * of typing one and the emoji is valid markdown on its own. Anything
 * else is an icon in the project, resolved at write: `:fa/surfer:` is
 * `fa/surfer.svg`, and `:surfer:` is `surfer.svg` at the root. With no
 * such file it is put back as written, like GitHub's unknown emoji.
 * @type {import("./visitor.js").InlineRule}
 */
const shortcode = {
  name: "shortcode",
  pattern: SHORTCODE,
  resolve: (match) => {
    const [, name] = match
    const emoji = name.includes("/") ? undefined : emojiFor(name)
    if (emoji) return { type: "text", value: emoji }
    return { type: "icon", name }
  }
}

/** No tags inside code, and no link inside a link. */
const skipped = new Set(["code", "inlineCode", "yaml", "html", "link", "linkReference", "definition"])

const readWalk = createVisitor({
  inline: [hashtag, wikilink, shortcode],
  block: [link, reference, citation, blockCitation, quoteCitation],
  skip: (node) => skipped.has(node.type)
})

export { readWalk, HASHTAG, WIKILINK, SHORTCODE }
