// Read mode's two marks, strikethrough and highlight, made in the file
// without the editor (per Sam, Dec 11). The page a reader sees is the
// build's, so a selection arrives as text: what was selected, and a
// little of what comes before and after it. It is found in the page's
// markdown, and the mark's delimiters (`==`, `~~`) are inserted or
// removed there. Nothing else in the file is touched, and the result is
// parsed again to check that markdown reads it as the mark.
//
// What can't be found exactly once, or would be found in text the
// build changes (a wikilink's label, a footnote's number), is refused
// with a reason rather than guessed at.

import { toString } from "mdast-util-to-string"
import { parse } from "./source.js"

/** A reader's marks, by the mdast type each is read as. */
const DELIMITERS = { highlight: "==", delete: "~~" }

/** Where a mark can go: inside one of these, and not across them. */
const PHRASING = new Set(["paragraph", "heading", "tableCell", "emphasis", "strong", "delete", "highlight", "link", "linkReference"])

/** Rendered as text, not as the markdown wrote it. */
const UNMAPPED = new Set(["inlineCode", "code"])

/** Not in the page's text at all. */
const SKIPPED = new Set(["yaml", "html", "definition", "image", "imageReference", "footnoteReference"])

/**
 * The page's text as the build shows it, one character at a time, each
 * with the offset it came from in the file and the text node it is in
 * (null where it has no place a mark could start or end).
 * @param {any} tree
 * @param {string} source
 */
function pageText(tree, source) {
  const chars = []
  const offsets = []
  const owners = []
  const parents = new Map()
  const push = (text, offset = null, owner = null) => {
    for (let index = 0; index < text.length; index++) {
      chars.push(text[index])
      offsets.push(offset === null ? null : offset + index)
      owners.push(offset === null ? null : owner)
    }
  }
  const walk = (node) => {
    if (SKIPPED.has(node.type)) return
    if (node.type === "text") {
      const start = node.position?.start.offset
      if (start === undefined) return push(node.value)
      const written = source.slice(start, node.position.end.offset)
      const places = textOffsets(node.value, written)
      return node.value.split("").forEach((char, index) => push(char, places[index] === null ? null : start + places[index], node))
    }
    if (UNMAPPED.has(node.type)) return push(node.value ?? "")
    if (node.type === "break") return push("\n")
    const block = !PHRASING.has(node.type) || node.type === "paragraph" || node.type === "heading" || node.type === "tableCell"
    if (block) push("\n")
    for (const child of node.children ?? []) {
      parents.set(child, node)
      walk(child)
    }
    if (block) push("\n")
  }
  walk(tree)
  return { chars, offsets, owners, parents }
}

/**
 * Where each character of a text node's value is in what was written:
 * the same, but that a line inside a quote or a list starts with its
 * container's prefix (`> `, an indent), which the value leaves out, and
 * that an escape (`\\*`) or an entity (`&amp;`) is written longer than it
 * reads, so its character has no place of its own (null).
 * @param {string} value
 * @param {string} written
 */
function textOffsets(value, written) {
  const places = []
  let at = 0
  for (let index = 0; index < value.length; index++) {
    const char = value[index]
    if (index > 0 && value[index - 1] === "\n") {
      while (at < written.length && written[at] !== char && /[ \t>]/.test(written[at])) at++
    }
    const entity = written[at] === "&" ? written.slice(at).match(/^&(?:#\d+|#x[\da-f]+|\w+);/i)?.[0] : null
    if (entity && entity.length > 1) {
      places.push(null)
      at += entity.length
      continue
    }
    if (written[at] === char) {
      places.push(at)
      at++
      continue
    }
    if (written[at] === "\\" && written[at + 1] === char) {
      places.push(null)
      at += 2
      continue
    }
    // Anything else: the rest of the node has no place.
    return [...places, ...Array(value.length - index).fill(null)]
  }
  return places
}

/**
 * Whitespace runs as one space, the way a page shows them, with each
 * character's index in the original.
 * @param {string[]} chars
 */
function collapse(chars) {
  const text = []
  const indexes = []
  chars.forEach((char, index) => {
    const space = /\s/.test(char)
    if (space && text.at(-1) === " ") return
    text.push(space ? " " : char)
    indexes.push(index)
  })
  return { text: text.join(""), indexes }
}

/** @param {string} text */
const squash = (text) => (text ?? "").replace(/\s+/g, " ")

/** How many characters two strings share at their ends (`fromEnd`) or starts. */
function shared(a, b, fromEnd) {
  const limit = Math.min(a.length, b.length)
  let count = 0
  while (count < limit && (fromEnd ? a[a.length - 1 - count] === b[b.length - 1 - count] : a[count] === b[count])) count++
  return count
}

/**
 * The one place the selection is: every occurrence of its text, scored
 * by how much of its surroundings match. Null when there is none, or
 * no single best.
 */
function findSelection(page, { selected, before, after }) {
  const { text } = page
  const wanted = squash(selected)
  if (!wanted) return null
  const found = []
  for (let at = text.indexOf(wanted); at !== -1; at = text.indexOf(wanted, at + 1)) found.push(at)
  if (found.length < 2) return found.length ? { at: found[0], length: wanted.length } : null
  const lead = squash(before)
  const trail = squash(after)
  const scored = found.map(at => ({ at, score: shared(text.slice(0, at), lead, true) + shared(text.slice(at + wanted.length), trail, false) }))
  const best = Math.max(...scored.map(item => item.score))
  const winners = scored.filter(item => item.score === best)
  return winners.length === 1 ? { at: winners[0].at, length: wanted.length } : null
}

/** A node's ancestors, nearest first. */
function ancestors(node, parents) {
  const chain = []
  for (let current = parents.get(node); current; current = parents.get(current)) chain.push(current)
  return chain
}

/** The delimiters a mark was written with: their lengths at its start and end. */
function delimiters(node) {
  const first = node.children?.[0]
  const last = node.children?.at(-1)
  if (!first || !last) return null
  return { open: first.position.start.offset - node.position.start.offset, close: node.position.end.offset - last.position.end.offset }
}

/** The edits that take a mark's delimiters away. */
const unwrap = (node) => {
  const lengths = delimiters(node)
  if (!lengths) return []
  return [
    { at: node.position.start.offset, remove: lengths.open, insert: "" },
    { at: node.position.end.offset - lengths.close, remove: lengths.close, insert: "" }
  ]
}

/** Edits applied from the end, so each one's offsets still hold. */
function applyEdits(text, edits) {
  return [...edits]
    .sort((a, b) => b.at - a.at)
    .reduce((result, edit) => result.slice(0, edit.at) + edit.insert + result.slice(edit.at + edit.remove), text)
}

/** Every node of a type in a tree. */
function nodesOf(tree, type) {
  const found = []
  const walk = (node) => {
    if (node.type === type) found.push(node)
    for (const child of node.children ?? []) walk(child)
  }
  walk(tree)
  return found
}

const refuse = (message) => ({ error: "unmarkable", message })

/**
 * Marks a selection in a markdown file, or takes a mark away.
 * `type` is `highlight` or `delete` (strikethrough). Adding where the
 * selection is already inside that mark takes the mark away, as a
 * toggle does; `remove` only ever takes it away.
 * @param {string} source - the file's text
 * @param {{type: "highlight" | "delete", remove?: boolean, selected: string, before?: string, after?: string}} request
 * @returns {{text: string} | {error: string, message: string}}
 */
export function markSelection(source, request) {
  const delimiter = DELIMITERS[request.type]
  if (!delimiter) return refuse(`${request.type} isn't a mark a reader can make.`)
  const tree = parse(source)
  const { chars, offsets, owners, parents } = pageText(tree, source)
  const collapsed = collapse(chars)

  // The selection's spaces at either end stay outside the mark.
  const selected = request.selected ?? ""
  const lead = selected.match(/^\s*/)[0]
  const trimmed = selected.trim()
  const trail = selected.slice(lead.length + trimmed.length)
  const place = findSelection(collapsed, { selected: trimmed, before: (request.before ?? "") + lead, after: trail + (request.after ?? "") })
  if (!place) return refuse("This text is in the page more than once, or isn't in its markdown as it reads here, so it can't be marked.")

  const first = collapsed.indexes[place.at]
  const last = collapsed.indexes[place.at + place.length - 1]
  const startOwner = owners[first]
  const endOwner = owners[last]
  if (!startOwner || !endOwner || offsets[first] === null || offsets[last] === null) {
    return refuse("The selection starts or ends in text the page shows differently from its markdown, so it can't be marked.")
  }

  // The innermost element both ends are in. A mark must open and close
  // inside one, so an end inside a link or bold text moves out to take
  // all of it.
  const startChain = [startOwner, ...ancestors(startOwner, parents)]
  const endChain = new Set([endOwner, ...ancestors(endOwner, parents)])
  const shared = startChain.find(node => endChain.has(node))
  const common = shared?.type === "text" ? parents.get(shared) : shared
  if (!common || !PHRASING.has(common.type)) return refuse("A mark is made within one paragraph, heading or cell at a time.")

  // Inside that mark already: take it away.
  const existing = [common, ...ancestors(common, parents)].find(node => node.type === request.type)
  if (existing) return finish(source, unwrap(existing), request.type, -1)
  if (request.remove) return refuse("The selection isn't in that mark.")

  const childOf = (owner) => [owner, ...ancestors(owner, parents)].find(node => parents.get(node) === common)
  const startNode = childOf(startOwner)
  const endNode = childOf(endOwner)
  const start = startNode === startOwner ? offsets[first] : startNode.position.start.offset
  const end = endNode === endOwner ? offsets[last] + 1 : endNode.position.end.offset

  // The same mark inside the selection is folded into the new one.
  const inner = nodesOf(common, request.type).filter(node => node !== common && node.position.start.offset >= start && node.position.end.offset <= end)
  const edits = [
    ...inner.flatMap(unwrap),
    { at: start, remove: 0, insert: delimiter },
    { at: end, remove: 0, insert: delimiter }
  ]
  return finish(source, edits, request.type, 1 - inner.length)
}

/**
 * The file with the edits made, checked by parsing it again: there are
 * as many of the mark more (or fewer) as the edits meant, and the rest
 * of the page reads as it did.
 */
function finish(source, edits, type, change) {
  const text = applyEdits(source, edits)
  const before = parse(source)
  const after = parse(text)
  const counted = nodesOf(after, type).length - nodesOf(before, type).length
  const sameText = squash(toString(after)) === squash(toString(before))
  if (counted !== change || !sameText) return refuse("Markdown wouldn't read the mark here: its delimiters need a space or a word's edge beside them.")
  return { text }
}
