// The editor's view of a markdown file, and the merge that writes an
// edit back into it.
//
// The file is parsed to mdast with the parser vowel reads pages with,
// and each top-level node keeps its exact slice of the text. The editor
// gets those nodes, and a save names them back by key (`o<offset>`):
// a node the editor didn't change is copied from the file byte for
// byte, a changed one is replaced, and everything the editor never
// saw - comments, link definitions, whitespace between blocks - stays
// where it was. The file is never re-serialized whole.
//
// Experimental, for `vowel --editor` only (tasks/2-in-progress/editor.md).

import { createHash } from "node:crypto"
import { fromMarkdown } from "mdast-util-from-markdown"
import { toMarkdown } from "mdast-util-to-markdown"
import { toString } from "mdast-util-to-string"
import { frontmatter } from "micromark-extension-frontmatter"
import { frontmatterFromMarkdown } from "mdast-util-frontmatter"
import { gfmFootnote } from "micromark-extension-gfm-footnote"
import { gfmFootnoteFromMarkdown, gfmFootnoteToMarkdown } from "mdast-util-gfm-footnote"
import { gfmStrikethrough } from "micromark-extension-gfm-strikethrough"
import { gfmStrikethroughFromMarkdown, gfmStrikethroughToMarkdown } from "mdast-util-gfm-strikethrough"
import { gfmTable } from "micromark-extension-gfm-table"
import { gfmTableFromMarkdown, gfmTableToMarkdown } from "mdast-util-gfm-table"
import { gfmTaskListItem } from "micromark-extension-gfm-task-list-item"
import { gfmTaskListItemFromMarkdown, gfmTaskListItemToMarkdown } from "mdast-util-gfm-task-list-item"
import { highlightMark } from "micromark-extension-highlight-mark"
import { highlightMarkFromMarkdown, highlightMarkToMarkdown } from "mdast-util-highlight-mark"
import { parseDocument } from "yaml"
import { citationSyntax, citationFromMarkdown } from "../markdown/citations.js"
import getMetadata, { findTitleNode } from "../markdown/metadata.js"

/** @param {string} text */
export function hashOf(text) {
  return createHash("sha1").update(text).digest("hex")
}

/**
 * The same micromark and mdast extensions as the markdown plugin's
 * readFile, so a block ends where vowel thinks it ends.
 * @param {string} text
 */
export function parse(text) {
  return fromMarkdown(text, {
    extensions: [frontmatter(), citationSyntax(), gfmFootnote(), gfmStrikethrough(), gfmTable(), gfmTaskListItem(), highlightMark()],
    mdastExtensions: [frontmatterFromMarkdown(), citationFromMarkdown(), gfmFootnoteFromMarkdown(), gfmStrikethroughFromMarkdown(), gfmTableFromMarkdown(), gfmTaskListItemFromMarkdown(), highlightMarkFromMarkdown]
  })
}

/** @param {any} node */
function isComment(node) {
  return node.type === "html" && /^\s*(?:<!--[\s\S]*?-->\s*)+$/.test(node.value)
}

/**
 * A node as plain data, without positions or the `data` vowel's reads
 * add, which is what the browser converts.
 * @param {any} node
 */
function bare(node, source) {
  const { position, data, children, ...rest } = node
  if (!children) return rest
  const own = INLINE_HOSTS.has(node.type) ? children.flatMap(child => child.type === "text" ? inlineLinks(child, source) : [child]) : children
  const cell = node.type === "tableCell" ? { markdown: writtenInside(node, source) } : {}
  return { ...rest, ...cell, children: own.map(child => bare(child, source)) }
}

// The blocks whose own text can hold a wikilink or a hashtag the editor
// shows as a link. Inside a mark (`**[[x]]**`) one stays text: the
// editor's marks don't nest.
const INLINE_HOSTS = new Set(["paragraph", "heading", "tableCell"])

// The read rules' patterns (plugins/markdown/readRules.js), global. An
// embed (`![[x]]`) is left as text.
const WIKILINK = /(?<!!)\[\[([^\]|#]+)(#[^\]|]+)?(\|[^\]]+)?\]\]/g
const HASHTAG = /(^|\s)#([\w\-\/]+)\b/g

/**
 * A text node split around its wikilinks and hashtags, which become
 * `wikilink {target, label}` and `hashtag {value}` nodes for the editor.
 * A hashtag the file escapes (`\#not-a-tag`) stays text, so a save
 * writes the escape back.
 * @param {any} node - mdast text, with its position
 * @param {string} source - the whole file
 */
function inlineLinks(node, source) {
  const value = node.value
  const written = node.position ? source.slice(node.position.start.offset, node.position.end.offset) : value
  const links = [...value.matchAll(WIKILINK)].map(match => ({
    start: match.index,
    end: match.index + match[0].length,
    node: { type: "wikilink", target: (match[1] + (match[2] ?? "")).trim(), label: match[3] ? match[3].slice(1) : null }
  }))
  const tags = [...value.matchAll(HASHTAG)]
    .filter(match => !written.includes(`\\#${match[2]}`))
    .map(match => ({ start: match.index + match[1].length, end: match.index + match[0].length, node: { type: "hashtag", value: `#${match[2]}` } }))
  const found = [...links, ...tags]
    .sort((a, b) => a.start - b.start)
    .filter((entry, index, all) => !all.slice(0, index).some(other => entry.start < other.end))
  if (!found.length) return [node]
  const { parts, cursor } = found.reduce((result, entry) => ({
    parts: [...result.parts, ...(entry.start > result.cursor ? [{ type: "text", value: value.slice(result.cursor, entry.start) }] : []), entry.node],
    cursor: entry.end
  }), { parts: [], cursor: 0 })
  return cursor < value.length ? [...parts, { type: "text", value: value.slice(cursor) }] : parts
}

/**
 * A node's contents as the file writes them: a table cell's markdown,
 * escapes and all, which the editor edits as text.
 * @param {any} node
 * @param {string} source
 */
function writtenInside(node, source) {
  const first = node.children[0]?.position
  const last = node.children.at(-1)?.position
  if (!first || !last) return ""
  return source.slice(first.start.offset, last.end.offset).trim()
}

/**
 * Every top-level node with its role in the page:
 * - `frontmatter`, the YAML block
 * - `title`, a `#` heading in first position
 * - `natural`, metadata written in the text (a date line, an image, a
 *   description and its rule), which the page shows above the content
 * - `note`, a footnote or link definition, shown below the content
 * - `hidden`, an HTML comment, which the editor never shows
 * - `body`, everything else: the blocks the editor edits
 * @param {string} text
 * @param {string} filePath - project-relative
 */
export function classify(text, filePath) {
  const tree = parse(text)
  const nodes = [...tree.children]
  const titleNode = findTitleNode(tree)
  // getMetadata marks natural metadata on the nodes it recognizes, and
  // splices the title out of the tree, which is why `nodes` is a copy.
  getMetadata(tree, filePath, null)

  return nodes.map(node => {
    const start = node.position.start.offset
    const end = node.position.end.offset
    const natural = node.data?.hProperties?.dataMetadata
    const role = node.type === "yaml" ? "frontmatter"
      : node === titleNode ? "title"
      : isComment(node) ? "hidden"
      : node.type === "definition" || node.type === "footnoteDefinition" ? "note"
      : natural ? "natural"
      : "body"
    return { key: `o${start}`, start, end, role, natural: natural ?? null, type: node.type, text: text.slice(start, end), node }
  })
}

/**
 * Markdown typed in the editor, read as blocks of a page's body: no
 * title and no natural metadata, which only the top of a file has.
 * @param {string} markdown
 */
export function parseBlocks(markdown) {
  const tree = parse(markdown)
  return tree.children.map(node => ({
    type: node.type,
    text: markdown.slice(node.position.start.offset, node.position.end.offset),
    mdast: bare(node, markdown)
  }))
}

/**
 * What the editor opens with.
 * @param {string} text
 * @param {string} filePath
 */
export function openFile(text, filePath) {
  const blocks = classify(text, filePath)
  const yamlBlock = blocks.find(block => block.role === "frontmatter")
  const titleBlock = blocks.find(block => block.role === "title")
  const document = yamlBlock ? parseDocument(yamlBlock.node.value) : null
  const yamlError = document?.errors?.[0]?.message ?? null
  const data = document && !yamlError ? document.toJS() ?? {} : {}
  const fmTitle = typeof data.title === "string" && data.title ? data.title : null

  const title = fmTitle
    ? { source: "frontmatter", value: fmTitle }
    : titleBlock
      ? { source: "heading", value: toString(titleBlock.node) }
      : { source: "filename", value: null }

  return {
    path: filePath,
    hash: hashOf(text),
    title,
    frontmatter: { data, error: yamlError },
    blocks: blocks
      .filter(block => ["body", "natural", "note"].includes(block.role))
      .map(block => ({ key: block.key, role: block.role, natural: block.natural, type: block.type, text: block.text, mdast: bare(block.node, text), plain: toString(block.node) }))
  }
}

// Vowel's own syntax inside a text node, which the serializer would
// otherwise escape into something else: `[[wikilinks]]`, footnote and
// citation references, `![[embeds]]`.
const PROTECTED = /!?\[\[[^\]\n]+\]\]|\[\^[^\]\n]+\]/g

/**
 * Text the editor sends is literal: a wikilink or a hashtag it means
 * comes as html (model.js). So in a block's own text, hashtag-shaped
 * text is escaped (`\\#not-a-tag`), which the read leaves as text.
 * @param {any} node
 */
function protect(node) {
  if (!node.children) return node
  const host = INLINE_HOSTS.has(node.type)
  const children = node.children.flatMap(child => {
    if (child.type !== "text") return [protect(child)]
    const parts = []
    const value = child.value
    const tags = host ? [...value.matchAll(HASHTAG)].map(match => ({ index: match.index + match[1].length, 0: `#${match[2]}`, escape: true })) : []
    const matches = [...[...value.matchAll(PROTECTED)], ...tags]
      .sort((a, b) => a.index - b.index)
      .filter((match, index, all) => !all.slice(0, index).some(other => match.index < other.index + other[0].length))
    const last = matches.reduce((cursor, match) => {
      if (match.index > cursor) parts.push({ type: "text", value: value.slice(cursor, match.index) })
      parts.push({ type: "html", value: match.escape ? `\\${match[0]}` : match[0] })
      return match.index + match[0].length
    }, 0)
    if (last < value.length) parts.push({ type: "text", value: value.slice(last) })
    return parts
  })
  return { ...node, children }
}

// Marks written with delimiters, which markdown reads only when they
// hug their text: `== page==` is two pairs of equals signs.
const DELIMITED = new Set(["strong", "emphasis", "delete", "highlight"])

/**
 * A mark's space at either end, moved outside it, so a selection
 * that took a space with its words still saves as the mark. A mark of
 * only spaces is its spaces.
 * @param {any} node
 */
function hug(node) {
  if (!node.children) return node
  const children = node.children.flatMap(child => {
    const inner = hug(child)
    if (!DELIMITED.has(inner.type)) return [inner]
    const first = inner.children[0]
    const last = inner.children.at(-1)
    const lead = first?.type === "text" ? first.value.match(/^\s*/)[0] : ""
    const trail = last?.type === "text" ? last.value.slice(first === last ? lead.length : 0).match(/\s*$/)[0] : ""
    if (!lead && !trail) return [inner]
    const trimmed = inner.children
      .map((grandchild, index, all) => {
        if (grandchild.type !== "text") return grandchild
        const start = index === 0 ? lead.length : 0
        const end = index === all.length - 1 ? grandchild.value.length - trail.length : grandchild.value.length
        return { ...grandchild, value: grandchild.value.slice(start, end) }
      })
      .filter(grandchild => grandchild.type !== "text" || grandchild.value)
    const kept = trimmed.length ? [{ ...inner, children: trimmed }] : []
    return [
      ...(lead ? [{ type: "text", value: lead }] : []),
      ...kept,
      ...(trail ? [{ type: "text", value: trail }] : [])
    ]
  })
  return { ...node, children }
}

/**
 * One block back to markdown, without its trailing newline.
 * @param {any} node
 */
export function serializeBlock(node) {
  const markdown = toMarkdown({ type: "root", children: [protect(hug(node))] }, {
    extensions: [gfmStrikethroughToMarkdown(), highlightMarkToMarkdown, gfmTableToMarkdown(), gfmFootnoteToMarkdown(), gfmTaskListItemToMarkdown()],
    bullet: "-",
    emphasis: "_",
    strong: "*",
    fences: true,
    rule: "-",
    listItemIndent: "one"
  })
  return markdown.replace(/\n+$/, "")
}

/**
 * A title as a `#` heading, escaped the way the serializer escapes text.
 * @param {string} title
 */
function titleHeading(title) {
  return serializeBlock({ type: "heading", depth: 1, children: [{ type: "text", value: title }] })
}

/**
 * The text a client entry stands for: markdown as written, or mdast to
 * serialize, or nothing when the block is unchanged.
 * @param {{markdown?: string, mdast?: any}} entry
 */
function entryText(entry) {
  if (typeof entry.markdown === "string") return entry.markdown.replace(/\n+$/, "")
  if (entry.mdast) return serializeBlock(entry.mdast)
  return null
}

/**
 * Indexes of the longest increasing subsequence: the blocks that kept
 * their order, so every other block is the one that moved.
 * @param {number[]} values
 * @returns {Set<number>} positions in `values`
 */
function longestIncreasing(values) {
  const tails = []
  const previous = values.map(() => -1)
  values.forEach((value, index) => {
    const low = tails.findIndex(tail => values[tail] >= value)
    const at = low === -1 ? tails.length : low
    previous[index] = at > 0 ? tails[at - 1] : -1
    tails[at] = index
  })
  const kept = new Set()
  const walk = (index) => {
    if (index === -1) return
    kept.add(index)
    walk(previous[index])
  }
  walk(tails.length ? tails[tails.length - 1] : -1)
  return kept
}

/**
 * Finds where each block of the version the editor opened is in the
 * file now. When the file is the one it opened, every key is where it
 * was; when the file changed on disk since, a block is found by its
 * exact text, the nearest match to where it was, and a block that was
 * edited on disk is not found at all.
 * @param {ReturnType<typeof classify>} blocks - the file now
 * @param {Array<{key: string, text: string}>} base
 * @param {boolean} same - the file is the version the editor opened
 * @returns {Map<string, ReturnType<typeof classify>[number]>}
 */
function locate(blocks, base, same) {
  const byKey = new Map(blocks.map(block => [block.key, block]))
  if (same) return new Map(base.filter(entry => byKey.has(entry.key)).map(entry => [entry.key, byKey.get(entry.key)]))

  const used = new Set()
  const found = new Map()
  for (const entry of base) {
    const offset = Number(entry.key.slice(1))
    const candidates = blocks.filter(block => !used.has(block) && block.text === entry.text && block.role !== "frontmatter" && block.role !== "title")
    if (!candidates.length) continue
    const nearest = candidates.reduce((best, block) => Math.abs(block.start - offset) < Math.abs(best.start - offset) ? block : best)
    used.add(nearest)
    found.set(entry.key, nearest)
  }
  return found
}

/**
 * Sets and removes frontmatter keys in the YAML document, which keeps
 * its comments and key order.
 * @param {string | null} yaml - the frontmatter's YAML, or null for none
 * @param {{set?: Record<string, unknown>, unset?: string[]}} properties
 * @returns {string | null} the new YAML, or null when nothing is left
 */
function editYAML(yaml, { set = {}, unset = [] }) {
  const document = parseDocument(yaml ?? "")
  if (document.errors.length) throw new Error(`The frontmatter isn't valid YAML, so its properties can't be changed here: ${document.errors[0].message}`)
  if (!document.contents) document.contents = document.createNode({})
  for (const key of unset) document.delete(key)
  for (const [key, value] of Object.entries(set)) document.set(key, value)
  const empty = !document.contents?.items?.length && !document.commentBefore && !document.comment
  if (empty) return null
  // As an author writes YAML: `[a, b]`, not the library's `[ a, b ]`,
  // and a long line left whole rather than folded.
  return document.toString({ flowCollectionPadding: false, lineWidth: 0 })
}

/**
 * Writes an edit into a markdown file.
 *
 * @param {string} text - the file as it is now
 * @param {string} filePath
 * @param {object} edit
 * @param {string | null} edit.hash - the version the editor opened
 * @param {Array<{key: string, text: string}>} [edit.base] - the body as the editor opened it
 * @param {Array<{key?: string, markdown?: string, mdast?: any}>} [edit.blocks] - the body now, in order
 * @param {Array<{key: string, text: string, markdown?: string, delete?: boolean}>} [edit.patches] - natural metadata and notes, edited in place
 * @param {string[]} [edit.append] - new notes, at the end
 * @param {string} [edit.title]
 * @param {{set?: object, unset?: string[]}} [edit.properties]
 * @param {boolean} [edit.force] - write over blocks that changed on disk
 * @returns {{text: string, keys: Array<string|null>, conflicts: string[], merged: boolean}}
 */
export function mergeEdit(text, filePath, edit) {
  const blocks = classify(text, filePath)
  const same = edit.hash === hashOf(text)
  const base = edit.base ?? []
  const entries = edit.blocks ?? base.map(({ key }) => ({ key }))
  const patches = edit.patches ?? []
  const found = locate(blocks, [...base, ...patches.map(({ key, text }) => ({ key, text }))], same)

  // A block the editor changed or deleted that changed on disk too.
  const listed = new Set(entries.map(entry => entry.key).filter(Boolean))
  const changedHere = entries.filter(entry => entry.key && entryText(entry) !== null)
  const deletedHere = base.filter(entry => !listed.has(entry.key))
  const conflicts = [...changedHere, ...deletedHere, ...patches]
    .filter(entry => !found.has(entry.key))
    .map(entry => (base.find(item => item.key === entry.key) ?? entry).text ?? "")
  if (conflicts.length && !edit.force) return { text, keys: [], conflicts, merged: !same }

  // Which of the editor's blocks stayed in order, by where they are now.
  // A block the editor left alone that changed on disk is the disk's
  // now: it stays where it is, as a block the editor never had.
  const placed = entries
    .map((entry, position) => ({ entry, position, block: entry.key ? found.get(entry.key) : undefined }))
    .filter(item => item.block || !item.entry.key || entryText(item.entry) !== null)
  const anchored = placed.filter(item => item.block)
  const kept = longestIncreasing(anchored.map(item => blocks.indexOf(item.block)))
  const anchoredSet = new Set(anchored.filter((_, index) => kept.has(index)).map(item => item.entry))

  // Every block of the file, as a slot of output. A block the editor had
  // and no longer keeps in place goes (a moved one comes back as an
  // insert); a block it never had - comments, notes, anything added on
  // disk - stays.
  const baseBlocks = new Set(base.map(entry => found.get(entry.key)).filter(Boolean))
  const slots = blocks.map(block => ({ block, text: block.text, removed: false, before: [], after: [] }))
  const slotOf = new Map(slots.map(slot => [slot.block, slot]))
  for (const slot of slots) {
    if (!baseBlocks.has(slot.block)) continue
    const entry = entries.find(item => item.key && found.get(item.key) === slot.block)
    if (!entry || !anchoredSet.has(entry)) slot.removed = true
  }

  // Inserts go after the block before them in the editor's order, or
  // before the first block that stayed, or after the page's metadata.
  const firstAnchor = placed.find(item => anchoredSet.has(item.entry))
  const head = [...slots].reverse().find(slot => ["frontmatter", "title", "natural"].includes(slot.block.role))
  const inserted = new Map()
  // Inserts with nothing to go after: a file with no blocks at all.
  const insertsAtStart = []
  placed.reduce((previous, item) => {
    if (anchoredSet.has(item.entry)) {
      const slot = slotOf.get(item.block)
      const replacement = entryText(item.entry)
      if (replacement !== null) slot.text = replacement
      inserted.set(item.position, { slot, part: "self" })
      return { slot, list: slot.after }
    }
    const textOut = entryText(item.entry) ?? item.block?.text ?? ""
    const piece = { text: textOut, position: item.position }
    if (previous) {
      previous.list.push(piece)
      return previous
    }
    if (firstAnchor) {
      slotOf.get(firstAnchor.block).before.push(piece)
      return null
    }
    if (head) {
      head.after.push(piece)
      return { slot: head, list: head.after }
    }
    insertsAtStart.push(piece)
    return null
  }, null)

  // Natural metadata and notes are edited in place.
  for (const patch of patches) {
    const block = found.get(patch.key)
    if (!block) continue
    const slot = slotOf.get(block)
    if (patch.delete) slot.removed = true
    else if (typeof patch.markdown === "string") slot.text = patch.markdown.replace(/\n+$/, "")
  }

  // The title and the frontmatter.
  const yamlSlot = slots.find(slot => slot.block.role === "frontmatter")
  const titleSlot = slots.find(slot => slot.block.role === "title")
  const yamlNow = yamlSlot ? yamlSlot.block.node.value : null
  const fmTitle = yamlNow ? parseDocument(yamlNow).get("title") : undefined
  const properties = { set: { ...(edit.properties?.set ?? {}) }, unset: [...(edit.properties?.unset ?? [])] }
  if (typeof edit.title === "string") {
    const title = edit.title.trim()
    if (titleSlot && !fmTitle && title) titleSlot.text = titleHeading(title)
    else if (title) properties.set.title = title
    else properties.unset.push("title")
  }
  const touchesYAML = Object.keys(properties.set).length || properties.unset.length
  const yamlOut = touchesYAML ? editYAML(yamlNow, properties) : yamlNow
  if (yamlSlot && touchesYAML) {
    if (yamlOut === null) yamlSlot.removed = true
    else yamlSlot.text = `---\n${yamlOut}---`
  }

  // Joined back up. A gap between two blocks is kept when they are
  // still neighbors; any new neighbor gets a blank line.
  const sequence = slots.flatMap(slot => [
    ...slot.before.map(piece => ({ piece })),
    ...(slot.removed ? [] : [{ slot }]),
    ...slot.after.map(piece => ({ piece }))
  ])
  // New notes go at the end of the file, where footnotes are written.
  const appended = (edit.append ?? []).filter(note => note.trim()).map(note => ({ piece: { text: note.replace(/\n+$/, "") } }))
  const start = [...insertsAtStart.map(piece => ({ piece })), ...sequence, ...appended]
  const prefix = blocks.length ? text.slice(0, blocks[0].start) : ""
  const tail = blocks.length ? text.slice(blocks.at(-1).end) : text
  const newYAML = !yamlSlot && touchesYAML && yamlOut !== null ? `---\n${yamlOut}---\n\n` : ""

  const positions = new Map()
  const output = start.reduce((written, item, index) => {
    const next = start[index + 1]
    const own = item.slot ? item.slot.block : null
    const following = next?.slot ? next.slot.block : null
    const originalNext = own ? blocks[blocks.indexOf(own) + 1] : null
    const originalGap = own && originalNext ? text.slice(own.end, originalNext.start) : null
    const gap = !next
      ? (tail || "\n")
      : own && following && following === originalNext ? originalGap
      : "\n\n"
    const textOut = item.slot ? item.slot.text : item.piece.text
    const at = written.length
    if (item.piece) positions.set(item.piece.position, at)
    if (item.slot) positions.set(item.slot, at)
    return written + textOut + gap
  }, prefix + newYAML)

  const keys = entries.map((_, position) => {
    const record = inserted.get(position)
    const at = record ? positions.get(record.slot) : positions.get(position)
    return at === undefined ? null : `o${at}`
  })

  return { text: output, keys, conflicts, merged: !same }
}
