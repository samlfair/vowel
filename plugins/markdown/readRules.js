import { createVisitor } from "./visitor.js"
import { normalizeLink } from "./links.js"
import { emojiFor } from "./emoji.js"
import { toTitleCase } from "../../utils.js"

/**
 * The read walk: one pass over the mdast that records what the page
 * says about itself and marks it up in place. Reading, per Sam's
 * convention - metadata extraction and the AST mutation that goes with
 * it happen together, in readFile, once.
 *
 * Context: `{ filePath, tags: string[], links: string[] }`. The caller
 * copies `tags` and `links` onto metadata afterwards.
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
  block: [link, reference],
  skip: (node) => skipped.has(node.type)
})

export { readWalk, HASHTAG, WIKILINK, SHORTCODE }
