// Read mode's two marks, strikethrough and highlight, made in the file
// without the editor (per Sam, Dec 11). The page a reader sees is the
// build's, so a selection arrives as text: what was selected, and a
// little of what comes before and after it. It is found in the page's
// markdown, and the mark's delimiters (`==`, `~~`) are inserted or
// removed there. Nothing else in the file is touched, and the result is
// parsed again to check that markdown reads it as the mark.
//
// A selection across paragraphs is a mark in each, and one that ends
// inside bold text or a link a mark outside it and one inside. What
// can't be found exactly once, or would be found in text the build
// changes (a wikilink's label, a footnote's number), is refused with a
// reason rather than guessed at.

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
  const widths = []
  const owners = []
  const parents = new Map()
  const ranges = new Map()
  const push = (text, offset = null, owner = null, width = 1) => {
    for (let index = 0; index < text.length; index++) {
      chars.push(text[index])
      offsets.push(offset === null ? null : offset + index)
      widths.push(width)
      owners.push(offset === null ? null : owner)
    }
  }
  const walk = (node) => {
    const begin = chars.length
    visit(node)
    ranges.set(node, [begin, chars.length])
  }
  const visit = (node) => {
    if (SKIPPED.has(node.type)) return
    if (node.type === "text") {
      const start = node.position?.start.offset
      if (start === undefined) return push(node.value)
      const written = source.slice(start, node.position.end.offset)
      const places = textOffsets(node.value, written)
      return node.value.split("").forEach((char, index) => {
        const place = places[index]
        push(char, place ? start + place.at : null, node, place?.width)
      })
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
  return { chars, offsets, widths, owners, parents, ranges }
}

/**
 * Where each character of a text node's value is in what was written,
 * and how many characters it was written with: one, but two for an
 * escape (`\\*`) and more for an entity (`&amp;`). A line inside a quote
 * or a list starts with its container's prefix (`> `, an indent), which
 * the value leaves out. A character found nowhere has no place (null).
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
      places.push({ at, width: entity.length })
      at += entity.length
      continue
    }
    if (written[at] === char) {
      places.push({ at, width: 1 })
      at++
      continue
    }
    if (written[at] === "\\" && written[at + 1] === char) {
      places.push({ at, width: 2 })
      at += 2
      continue
    }
    // Anything else: the rest of the node has no place.
    return [...places, ...Array(value.length - index).fill(null)]
  }
  return places
}

/**
 * The page's text without its whitespace, with each character's index
 * in the original. A selection is matched without whitespace, because
 * the page and the markdown space it differently: a soft line break is
 * a space, and two built paragraphs have nothing between them.
 * @param {string[]} chars
 */
function compact(chars) {
  const text = []
  const indexes = []
  chars.forEach((char, index) => {
    if (/\s/.test(char)) return
    text.push(char)
    indexes.push(index)
  })
  return { text: text.join(""), indexes }
}

/** @param {string} text */
const strip = (text) => (text ?? "").replace(/\s+/g, "")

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
  const wanted = strip(selected)
  if (!wanted) return null
  const found = []
  for (let at = text.indexOf(wanted); at !== -1; at = text.indexOf(wanted, at + 1)) found.push(at)
  if (found.length < 2) return found.length ? { at: found[0], length: wanted.length } : null
  const lead = strip(before)
  const trail = strip(after)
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
 * The places in the file to wrap in one mark each, for the page's
 * characters `from` to `to`: one per paragraph, heading or cell the
 * selection crosses, and inside one, one per stretch of it that opens
 * and closes at one level. A selection that ends inside bold text or a
 * link is marked outside it and inside it, so `word here` in
 * `**bold word** here` is `**bold ==word==** ==here==`. Code is marked
 * whole or not at all, and a mark of the same kind that the selection
 * reaches into is taken in whole, to be folded into the new one.
 */
function spansFor(page, type, from, to) {
  const { offsets, widths, ranges } = page
  const overlaps = (node) => {
    const [start, end] = ranges.get(node) ?? [0, 0]
    return end > from && start <= to
  }
  const covered = (node) => {
    const [start, end] = ranges.get(node)
    return start >= from && end - 1 <= to
  }

  /** One container's children, as stretches. */
  function runs(container) {
    const spans = []
    let run = null
    // A stretch begins where its first piece does and ends where its
    // last one does.
    const extend = (start, end) => (run ? (run[1] = end) : (run = [start, end]))
    const close = () => {
      if (run) spans.push(run)
      run = null
    }
    for (const child of container.children ?? []) {
      const [start, end] = ranges.get(child) ?? [0, 0]
      // What has no text (a footnote's number, an image) goes in a
      // stretch it is inside.
      if (start === end) {
        if (run && start > from && start <= to) extend(run[0], child.position.end.offset)
        continue
      }
      if (!overlaps(child)) continue
      if (child.type === "text") {
        if (covered(child)) {
          extend(child.position.start.offset, child.position.end.offset)
          continue
        }
        let first = Math.max(from, start)
        let last = Math.min(to, end - 1)
        while (first <= last && offsets[first] === null) first++
        while (last >= first && offsets[last] === null) last--
        if (first <= last) extend(offsets[first], offsets[last] + widths[last])
        continue
      }
      if (covered(child) || UNMAPPED.has(child.type) || child.type === type || !child.children) {
        extend(child.position.start.offset, child.position.end.offset)
        continue
      }
      close()
      spans.push(...runs(child))
    }
    close()
    return spans
  }

  /** The paragraphs, headings and cells the selection crosses. */
  function blocks(node) {
    if (!overlaps(node) || UNMAPPED.has(node.type)) return []
    if (node.type === "paragraph" || node.type === "heading" || node.type === "tableCell") return runs(node)
    return (node.children ?? []).flatMap(blocks)
  }
  return blocks
}

/** A stretch without the spaces at its ends, or null if it is all space. */
function trimSpan(source, [start, end]) {
  let first = start
  let last = end
  while (first < last && /\s/.test(source[first])) first++
  while (last > first && /\s/.test(source[last - 1])) last--
  return first < last ? [first, last] : null
}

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
  const page = pageText(tree, source)
  const { owners, parents } = page
  const place = findSelection(compact(page.chars), request)
  if (!place) return refuse("This text is in the page more than once, or isn't in its markdown as it reads here, so it can't be marked.")
  const indexes = compact(page.chars).indexes
  const from = indexes[place.at]
  const to = indexes[place.at + place.length - 1]

  // The first and last characters that have a place in the file.
  let first = from
  let last = to
  while (first <= last && !owners[first]) first++
  while (last >= first && !owners[last]) last--
  if (first > last) return refuse("The page shows this text differently from its markdown, so it can't be marked.")

  // Inside one of that mark already: take it away.
  const startChain = [owners[first], ...ancestors(owners[first], parents)]
  const endChain = new Set([owners[last], ...ancestors(owners[last], parents)])
  const existing = startChain.find(node => endChain.has(node) && node.type === request.type)
  if (existing) return finish(source, unwrap(existing), request.type, -1)
  if (request.remove) return refuse("The selection isn't in that mark.")

  const spans = spansFor(page, request.type, from, to)(tree).map(span => trimSpan(source, span)).filter(Boolean)
  if (!spans.length) return refuse("There is no text here to mark.")

  // The same mark inside a stretch is folded into the new one.
  const inner = nodesOf(tree, request.type).filter(node => spans.some(([start, end]) => node.position.start.offset >= start && node.position.end.offset <= end))
  const edits = [
    ...inner.flatMap(unwrap),
    ...spans.flatMap(([start, end]) => [{ at: start, remove: 0, insert: delimiter }, { at: end, remove: 0, insert: delimiter }])
  ]
  return finish(source, edits, request.type, spans.length - inner.length)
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
