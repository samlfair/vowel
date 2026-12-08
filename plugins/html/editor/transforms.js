// Block-level edits the editor's menus and shortcuts share: turning a
// block into another kind, moving, duplicating and deleting it.

import { generateId, emptyText, plainOf } from "./model.js"

/**
 * The node array and index that hold the block the selection is in:
 * for a caret in a paragraph inside a quote, the quote's body.
 * @param {any} selection
 * @returns {{arrayPath: any[], index: number} | null}
 */
export function blockAt(selection) {
  if (!selection) return null
  if (selection.type === "node") {
    return { arrayPath: selection.path, index: Math.min(selection.anchor_offset, selection.focus_offset) }
  }
  const path = selection.path
  const ownerPath = selection.type === "text" ? path.slice(0, -1) : path.slice(0, -1)
  const index = ownerPath.at(-1)
  if (typeof index !== "number") return null
  return { arrayPath: ownerPath.slice(0, -1), index }
}

/**
 * The top-level block (an index in the page's body) a selection is in.
 * @param {any} selection
 */
export function topIndex(selection) {
  if (!selection || selection.path?.[1] !== "body") return null
  if (selection.type === "node" && selection.path.length === 2) return Math.min(selection.anchor_offset, selection.focus_offset)
  const index = selection.path[2]
  return typeof index === "number" ? index : null
}

/**
 * Replaces the block at `index` of a node array with new nodes.
 * @param {any} tr
 * @param {any[]} arrayPath
 * @param {number} index
 * @param {Record<string, any>} nodes - the nodes to create
 * @param {string[]} ids - the new blocks, in order
 */
export function replaceBlock(tr, arrayPath, index, nodes, ids) {
  for (const node of Object.values(nodes)) tr.create(node)
  const current = tr.get(arrayPath)
  const next = [...current.nodes]
  next.splice(index, 1, ...ids)
  tr.set(arrayPath, { ...current, nodes: next })
}

/**
 * Inserts new blocks after `index` (or at 0 when index is -1).
 */
export function insertBlocks(tr, arrayPath, index, nodes, ids) {
  for (const node of Object.values(nodes)) tr.create(node)
  const current = tr.get(arrayPath)
  const next = [...current.nodes]
  next.splice(index + 1, 0, ...ids)
  tr.set(arrayPath, { ...current, nodes: next })
}

/** The path to the first text a block holds, for putting the caret in it. */
export function textPathIn(blockPath, node, lookup) {
  if (!node) return null
  if (node.content) return [...blockPath, "content"]
  if (node.type === "code_block") return [...blockPath, "code"]
  if (node.type === "list") return [...blockPath, "items", 0, "content"]
  if (node.body?.nodes?.length) {
    const first = lookup(node.body.nodes[0])
    return textPathIn([...blockPath, "body", 0], first, lookup)
  }
  return null
}

/** Puts the caret at a text path's offset, or selects the block. */
export function caretAt(tr, path, offset = 0, blockPath) {
  if (path) {
    tr.set_selection({ type: "text", path, anchor_offset: offset, focus_offset: offset })
    return
  }
  if (blockPath) {
    const index = blockPath.at(-1)
    tr.set_selection({ type: "node", path: blockPath.slice(0, -1), anchor_offset: index, focus_offset: index + 1 })
  }
}

/**
 * The kinds a block can be, for the "+" menu and the
 * block menu.
 */
// `icon` names one of icons.js's ICONS.
export const BLOCK_KINDS = [
  { id: "paragraph", label: "Text", hint: "Plain text", icon: "text", keywords: "paragraph text plain" },
  { id: "heading2", label: "Heading 1", hint: "Section heading", icon: "heading", keywords: "heading title h2 large" },
  { id: "heading3", label: "Heading 2", hint: "Subsection heading", icon: "heading", keywords: "heading h3 medium" },
  { id: "heading4", label: "Heading 3", hint: "Small heading", icon: "heading", keywords: "heading h4 small" },
  { id: "bulleted", label: "Bulleted list", hint: "A simple list", icon: "list", keywords: "list bullet unordered ul" },
  { id: "numbered", label: "Numbered list", hint: "A list with numbers", icon: "list", keywords: "list numbered ordered ol" },
  { id: "quote", label: "Quote", hint: "A blockquote", icon: "quote", keywords: "quote blockquote citation" },
  { id: "note", label: "Alert", hint: "A note that stands out", icon: "info", keywords: "alert note info callout admonition" },
  { id: "tip", label: "Tip", hint: "An alert with a tip", icon: "tip", keywords: "alert tip success callout" },
  { id: "warning", label: "Warning", hint: "An alert with a warning", icon: "warning", keywords: "alert warning caution callout" },
  { id: "code", label: "Code", hint: "A code block", icon: "code", keywords: "code pre fence snippet" },
  { id: "divider", label: "Divider", hint: "A horizontal rule", icon: "divider", keywords: "divider rule hr line separator" },
  { id: "image", label: "Image", hint: "Upload or link an image", icon: "image", keywords: "image picture photo media upload" },
  { id: "table", label: "Table", hint: "Rows and columns", icon: "table", keywords: "table grid rows columns spreadsheet" },
  { id: "listing", label: "Page list", hint: "The pages in a folder, as cards", icon: "listing", keywords: "listing pages index folder glob children cards" },
  { id: "board", label: "Board", hint: "The pages in a folder, in columns by status", icon: "board", keywords: "kanban board columns status listing pages" },
  { id: "page", label: "Page", hint: "A new page inside this one, as a card", icon: "filePlus", keywords: "page subpage new child sub" },
  { id: "card", label: "Page card", hint: "One page, as a card", icon: "page", keywords: "card page reference mention link" },
  { id: "preview", label: "Link preview", hint: "A card for a link to another site", icon: "link", keywords: "bookmark link preview embed url web" },
  { id: "markdown", label: "Markdown", hint: "Write markdown directly", icon: "edit", keywords: "markdown raw source html table embed" }
]

/**
 * The text a block carries into its new kind.
 * @param {any} node
 * @param {Record<string, any>} nodes
 */
function carriedText(node, nodes) {
  if (node.content) return node.content
  if (node.type === "code_block") return { ...emptyText(), content: node.code.content }
  if (node.type === "list" && node.items.nodes.length) return nodes[node.items.nodes[0]].content
  if (node.body?.nodes?.length) {
    const first = nodes[node.body.nodes[0]]
    if (first?.content) return first.content
  }
  return { ...emptyText(), content: ["raw", "embed", "table"].includes(node.type) ? "" : plainOf(node.id, nodes) }
}

/**
 * Turns the block at a place into a kind from BLOCK_KINDS, keeping its
 * text. Mark nodes go along with the text that holds them.
 * @param {any} session
 * @param {{arrayPath: any[], index: number}} place
 * @param {string} kind
 * @param {{markdown?: string, url?: string, alt?: string}} [options]
 */
export function turnInto(session, place, kind, options = {}) {
  const { arrayPath, index } = place
  const array = session.get(arrayPath)
  const node = session.get([...arrayPath, index])
  if (!node) return
  const nodes = session.doc.nodes
  const content = carriedText(node, nodes)
  const created = {}
  const add = (fields) => {
    const id = generateId()
    created[id] = { id, ...fields }
    return id
  }
  const paragraph = () => add({ type: "paragraph", content })

  const build = {
    paragraph: () => [paragraph()],
    heading2: () => [add({ type: "heading", level: 2, content })],
    heading3: () => [add({ type: "heading", level: 3, content })],
    heading4: () => [add({ type: "heading", level: 4, content })],
    bulleted: () => node.type === "list" ? null : [add({ type: "list", ordered: false, items: { nodes: [add({ type: "list_item", content, indent: 0 })], marks: [], annotations: [] } })],
    numbered: () => node.type === "list" ? null : [add({ type: "list", ordered: true, items: { nodes: [add({ type: "list_item", content, indent: 0 })], marks: [], annotations: [] } })],
    quote: () => [add({ type: "blockquote", body: { nodes: [paragraph()], marks: [], annotations: [] } })],
    note: () => [add({ type: "alert", variant: "note", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
    tip: () => [add({ type: "alert", variant: "tip", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
    warning: () => [add({ type: "alert", variant: "warning", title: emptyText(), body: { nodes: [paragraph()], marks: [], annotations: [] } })],
    code: () => [add({ type: "code_block", code: { ...emptyText(), content: content.content }, language: "", meta: "" })],
    divider: () => [add({ type: "thematic_break" }), add({ type: "paragraph", content: emptyText() })],
    image: () => [add({ type: "image", url: options.url ?? "", alt: options.alt ?? "", caption: "" })],
    table: () => [add({ type: "table", columns: 2, cells: [content.content, "", "", ""], align: ["", ""] })],
    listing: () => [add({ type: "embed", value: options.value ?? "./*" })],
    board: () => [add({ type: "embed", value: options.value ?? "./*?view=kanban" })],
    card: () => [add({ type: "embed", value: options.value ?? "" })],
    preview: () => [add({ type: "embed", value: options.value ?? "" })],
    markdown: () => [add({ type: "raw", markdown: options.markdown ?? content.content })]
  }

  // A list switching between bullets and numbers keeps its items.
  if ((kind === "bulleted" || kind === "numbered") && node.type === "list") {
    const tr = session.tr
    tr.set([...arrayPath, index, "ordered"], kind === "numbered")
    session.apply(tr)
    return
  }

  const ids = build[kind]?.()
  if (!ids) return
  const allowed = session.inspect(arrayPath)?.node_types ?? []
  if (!ids.every(id => allowed.includes(created[id].type))) return

  const tr = session.tr
  replaceBlock(tr, arrayPath, index, created, ids)
  const focusIndex = kind === "divider" ? index + 1 : index
  const focusId = ids[kind === "divider" ? 1 : 0]
  const focusPath = textPathIn([...arrayPath, focusIndex], created[focusId], id => created[id] ?? nodes[id])
  const offset = focusPath && kind !== "divider" ? (created[focusId].content ?? content).content?.length ?? 0 : 0
  caretAt(tr, focusPath, offset, [...arrayPath, focusIndex])
  session.apply(tr)
  return array
}

/**
 * Deep-copies a block with new ids.
 * @param {string} id
 * @param {Record<string, any>} nodes
 * @param {Record<string, any>} into
 * @returns {string}
 */
function copyNode(id, nodes, into) {
  const node = nodes[id]
  const newId = generateId()
  const copy = { ...node, id: newId }
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === "object" && Array.isArray(value.nodes)) {
      copy[key] = { ...value, nodes: value.nodes.map(child => copyNode(child, nodes, into)) }
    } else if (value && typeof value === "object" && Array.isArray(value.marks) && typeof value.content === "string") {
      copy[key] = { ...value, marks: value.marks.map(mark => ({ ...mark, node_id: copyNode(mark.node_id, nodes, into) })) }
    }
  }
  into[newId] = copy
  return newId
}

/** Duplicates the block at a place, below it. */
export function duplicateBlock(session, { arrayPath, index }) {
  const id = session.get(arrayPath).nodes[index]
  const created = {}
  const copy = copyNode(id, session.doc.nodes, created)
  const tr = session.tr
  insertBlocks(tr, arrayPath, index, created, [copy])
  caretAt(tr, null, 0, [...arrayPath, index + 1])
  session.apply(tr)
}

/** Moves the block at a place up (-1) or down (1). */
export function moveBlock(session, { arrayPath, index }, direction) {
  const array = session.get(arrayPath)
  const target = index + direction
  if (target < 0 || target >= array.nodes.length) return
  const next = [...array.nodes]
  const [id] = next.splice(index, 1)
  next.splice(target, 0, id)
  const tr = session.tr
  tr.set(arrayPath, { ...array, nodes: next })
  const selection = session.selection
  const moved = selection?.type === "text" && selection.path[arrayPath.length] === index
    ? { ...selection, path: [...arrayPath, target, ...selection.path.slice(arrayPath.length + 1)] }
    : { type: "node", path: arrayPath, anchor_offset: target, focus_offset: target + 1 }
  tr.set_selection(moved)
  session.apply(tr)
}

/** Deletes the block at a place, leaving an empty paragraph in an emptied page. */
export function deleteBlock(session, { arrayPath, index }) {
  const array = session.get(arrayPath)
  const next = array.nodes.filter((_, position) => position !== index)
  const tr = session.tr
  if (!next.length) {
    const id = generateId()
    tr.create({ id, type: "paragraph", content: emptyText() })
    next.push(id)
  }
  tr.set(arrayPath, { ...array, nodes: next })
  const focus = Math.min(index, next.length - 1)
  const focusNode = tr.get([...arrayPath, focus])
  caretAt(tr, textPathIn([...arrayPath, focus], focusNode, id => tr.get(id)), 0, [...arrayPath, focus])
  session.apply(tr)
}

/** Inserts an empty paragraph after a place and puts the caret in it. */
export function insertParagraphAfter(session, { arrayPath, index }, text = "") {
  const id = generateId()
  const tr = session.tr
  insertBlocks(tr, arrayPath, index, { [id]: { id, type: "paragraph", content: { ...emptyText(), content: text } } }, [id])
  caretAt(tr, [...arrayPath, index + 1, "content"], text.length)
  session.apply(tr)
}
