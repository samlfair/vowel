// The editor's document, built from the page's markdown, and back.
//
// The dev server parses the page (plugins/editor/source.js) and hands
// over each top-level block as mdast. A block becomes Svedit nodes when
// Svedit can hold it faithfully: prose with one level of marks, headings,
// flat or nested lists, quotes, alerts, code, rules and images. Anything
// else - raw HTML, a definition, bold inside italic - is a `raw` block:
// shown as the page renders it, and edited as its markdown. A table is
// a grid of cells, each its markdown; a listing, a card or a link
// preview is an `embed`, its one line of markdown, configured in a
// dialog. On
// save a block goes back as mdast only when it changed; the server
// copies every other block from the file as it was.

import { define_document_schema, fill_document_defaults } from "svedit"

export const INLINE_MARKS = ["strong", "emphasis", "inline_code", "highlight", "strikethrough", "link", "wikilink", "hashtag", "footnote"]

const BLOCK_TYPES = ["paragraph", "heading", "list", "blockquote", "alert", "code_block", "thematic_break", "image", "table", "embed", "raw"]
const QUOTE_TYPES = BLOCK_TYPES

const text = (allow_newlines, mark_types = INLINE_MARKS) => ({ type: "text", mark_types, allow_newlines })

export const schema = define_document_schema({
  page: { kind: "document", properties: { body: { type: "node_array", node_types: BLOCK_TYPES, default_node_type: "paragraph" } } },
  paragraph: { kind: "text", properties: { content: text(true) } },
  heading: { kind: "text", properties: { content: text(false), level: { type: "integer", min: 1, max: 6, default: 2 } } },
  list: {
    kind: "block",
    properties: {
      items: { type: "node_array", node_types: ["list_item"], default_node_type: "list_item" },
      ordered: { type: "boolean", default: false },
      start: { type: "integer", default: 1 },
      spread: { type: "boolean", default: false }
    }
  },
  // A task (GFM's `- [ ]`) has a checkbox, checked or not.
  list_item: { kind: "text", properties: { content: text(true), indent: { type: "integer", min: 0, max: 8, default: 0 }, task: { type: "boolean", default: false }, checked: { type: "boolean", default: false } } },
  blockquote: { kind: "block", properties: { body: { type: "node_array", node_types: QUOTE_TYPES, default_node_type: "paragraph" } } },
  alert: {
    kind: "block",
    properties: {
      variant: { type: "string", default: "note" },
      title: text(false, []),
      body: { type: "node_array", node_types: QUOTE_TYPES, default_node_type: "paragraph" }
    }
  },
  code_block: { kind: "block", properties: { code: text(true, []), language: { type: "string", default: "" }, meta: { type: "string", default: "" } } },
  thematic_break: { kind: "block", properties: {} },
  image: {
    kind: "block",
    properties: { url: { type: "string", default: "" }, alt: { type: "string", default: "" }, caption: { type: "string", default: "" } }
  },
  // Row by row, `columns` cells to a row, the first row the header.
  table: {
    kind: "block",
    properties: {
      cells: { type: "string_array", default: [] },
      columns: { type: "integer", default: 1 },
      align: { type: "string_array", default: [] }
    }
  },
  embed: { kind: "block", properties: { value: { type: "string", default: "" } } },
  raw: { kind: "block", properties: { markdown: { type: "string", default: "" } } },
  strong: { kind: "mark", properties: {} },
  emphasis: { kind: "mark", properties: {} },
  inline_code: { kind: "mark", properties: {} },
  highlight: { kind: "mark", properties: {} },
  strikethrough: { kind: "mark", properties: {} },
  link: { kind: "mark", properties: { href: { type: "string", default: "" } } },
  // `[[target]]` showing its label (the mark's text), and `#tag`.
  wikilink: { kind: "mark", properties: { target: { type: "string", default: "" } } },
  hashtag: { kind: "mark", properties: {} },
  // `[^label]`, showing its label (the mark's text), or a citation,
  // `[^source|comment]`, showing its comment, else its source's name.
  footnote: { kind: "mark", properties: { source: { type: "string", default: "" }, comment: { type: "string", default: "" } } }
})

// Only letters: Svedit paths mix string and number segments.
export function generateId(length = 16) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz"
  const values = crypto.getRandomValues(new Uint8Array(length))
  return [...values].map(value => alphabet[value % alphabet.length]).join("")
}

export const emptyText = () => ({ content: "", marks: [], annotations: [] })

const MARK_OF = { strong: "strong", emphasis: "emphasis", delete: "strikethrough", highlight: "highlight" }
const MDAST_OF = { strong: "strong", emphasis: "emphasis", strikethrough: "delete", highlight: "highlight" }

/**
 * Inline mdast as Svedit text, or null when a mark holds another mark
 * (Svedit's marks don't nest) or anything but text. A soft line break
 * is a space: the page shows it as one, and the paragraph rewraps only
 * if it is edited. A hard break is a newline.
 * @param {any[]} children
 * @param {(node: object) => string} create
 */
function inlineFrom(children, create) {
  const parts = []
  for (const child of children) {
    if (child.type === "text") {
      parts.push({ value: child.value.replace(/[ \t]*\n[ \t]*/g, " ") })
      continue
    }
    if (child.type === "break") {
      parts.push({ value: "\n" })
      continue
    }
    if (child.type === "inlineCode") {
      parts.push({ value: child.value, mark: { type: "inline_code" } })
      continue
    }
    if (child.type === "wikilink") {
      parts.push({ value: child.label ?? child.target, mark: { type: "wikilink", target: child.target } })
      continue
    }
    if (child.type === "hashtag") {
      parts.push({ value: child.value, mark: { type: "hashtag" } })
      continue
    }
    if (child.type === "footnoteReference") {
      parts.push({ value: child.label ?? child.identifier, mark: { type: "footnote" } })
      continue
    }
    if (child.type === "citation") {
      parts.push({ value: citationText(child.source, child.comment), mark: { type: "footnote", source: child.source, comment: child.comment } })
      continue
    }
    const flat = child.children?.every(grandchild => grandchild.type === "text")
    if (!flat) return null
    const value = child.children.map(grandchild => grandchild.value.replace(/\s*\n\s*/g, " ")).join("")
    if (MARK_OF[child.type]) {
      parts.push({ value, mark: { type: MARK_OF[child.type] } })
      continue
    }
    if (child.type === "link" && !child.title) {
      parts.push({ value, mark: { type: "link", href: child.url } })
      continue
    }
    return null
  }
  return parts.reduce((result, part) => {
    const start = result.content.length
    const content = result.content + part.value
    if (!part.mark || !part.value) return { ...result, content }
    const node_id = create(part.mark)
    return { ...result, content, marks: [...result.marks, { start_offset: start, end_offset: content.length, node_id }] }
  }, emptyText())
}

/**
 * Svedit text back to inline mdast.
 * @param {{content: string, marks: any[]}} value
 * @param {Record<string, any>} nodes
 */
export function inlineToMdast(value, nodes) {
  const content = value?.content ?? ""
  const marks = [...(value?.marks ?? [])].sort((a, b) => a.start_offset - b.start_offset)
  const textNodes = (string) => string.split("\n").flatMap((line, index) => [
    ...(index ? [{ type: "break" }] : []),
    ...(line ? [{ type: "text", value: line }] : [])
  ])
  const { children, cursor } = marks.reduce((result, mark) => {
    const node = nodes[mark.node_id]
    if (!node || mark.start_offset < result.cursor) return result
    const inner = content.slice(mark.start_offset, mark.end_offset)
    const before = textNodes(content.slice(result.cursor, mark.start_offset))
    // A wikilink, a hashtag and a footnote are written as they are typed, as html so
    // the server's serializer doesn't escape them.
    const built = node.type === "inline_code" ? { type: "inlineCode", value: inner }
      : node.type === "link" ? { type: "link", url: node.href || "", children: textNodes(inner) }
      : node.type === "wikilink" ? { type: "html", value: wikilinkText(node.target, inner) }
      : node.type === "hashtag" ? { type: "html", value: inner }
      : node.type === "footnote" ? { type: "html", value: node.source ? `[^${node.source}${node.comment ? `|${node.comment}` : ""}]` : `[^${inner}]` }
      : { type: MDAST_OF[node.type], children: textNodes(inner) }
    return { cursor: mark.end_offset, children: [...result.children, ...before, built] }
  }, { children: [], cursor: 0 })
  return [...children, ...textNodes(content.slice(cursor))]
}

/**
 * What a citation shows in the editor: its comment, else its source's
 * name (a site's host, a file's name).
 * @param {string} source
 * @param {string} comment
 */
export function citationText(source, comment) {
  if (comment.trim()) return comment.trim()
  if (/^https?:\/\//.test(source)) {
    try {
      return new URL(source).hostname.replace(/^www\./, "")
    } catch {
      return source
    }
  }
  return source.split("/").at(-1).replace(/\.md$/, "") || source
}

/**
 * A wikilink as markdown: `[[target]]`, or `[[target|label]]` when it
 * shows other words.
 * @param {string} target
 * @param {string} label
 */
export function wikilinkText(target, label) {
  const name = target.trim() || label.trim()
  return label.trim() && label.trim() !== name ? `[[${name}|${label}]]` : `[[${name}]]`
}

/**
 * A paragraph that is one path or url: a listing (`/blog/*`), a card
 * (`./post.md`), or a link preview (`https://…`), as the html plugin's
 * directive and preview rules read them (writeRules.js).
 */
export const DIRECTIVE_PATH = /^(\/|\.\.?\/|~\/)\S*$/
const PREVIEW_URL = /^https?:\/\/\S+$/

/**
 * What an embed's line is.
 * @param {string} value
 * @returns {"listing" | "card" | "preview" | null}
 */
export function embedKind(value) {
  const line = value.trim()
  if (PREVIEW_URL.test(line)) return "preview"
  if (!DIRECTIVE_PATH.test(line)) return null
  const pathPart = line.split("?")[0]
  return /\*$/.test(pathPart) ? "listing" : "card"
}

/**
 * A table's cells as a GFM table. A pipe in a cell is escaped, and a
 * newline is a space: a cell is one line.
 * @param {{cells: string[], columns: number, align: string[]}} node
 */
export function tableMarkdown({ cells, columns, align }) {
  const cell = (value) => (value ?? "").replace(/\n+/g, " ").replace(/(?<!\\)\|/g, "\\|").trim()
  const rows = Array.from({ length: Math.ceil(cells.length / columns) }, (_, row) => cells.slice(row * columns, row * columns + columns).map(cell))
  const line = (values) => `| ${values.map(value => value || " ").join(" | ")} |`.replace(/ {2,}\|/g, " |")
  const rule = Array.from({ length: columns }, (_, index) => ({ left: ":--", center: ":-:", right: "--:" })[align[index]] ?? "---")
  const [header = [], ...body] = rows
  return [line(header), `| ${rule.join(" | ")} |`, ...body.map(line)].join("\n")
}

const ALERT = /^\[!([A-Za-z][\w-]*)\][ \t]*([^\n]*)(?:\n|$)/

/**
 * Builds the Svedit nodes for one mdast block into `nodes`.
 * @param {any} block - mdast
 * @param {string} markdown - the block's text in the file
 * @param {Record<string, any>} nodes
 * @param {{embed?: boolean}} [hints] - `embed`: the page renders this
 *   paragraph as something else (a listing, a card), so it is raw
 * @returns {string} the top node's id
 */
export function blockFromMdast(block, markdown, nodes, hints = {}) {
  const add = (node) => {
    const id = generateId()
    nodes[id] = { ...node, id }
    return id
  }
  const raw = () => add({ type: "raw", markdown })
  const attempt = (built) => {
    const scratch = {}
    const id = built(scratch)
    if (!id) return raw()
    Object.assign(nodes, scratch)
    return id
  }
  return attempt(scratch => convert(block, scratch, { ...hints, markdown, top: true }))
}

/**
 * @param {any} block
 * @param {Record<string, any>} nodes
 * @param {{embed?: boolean, top?: boolean}} hints
 * @returns {string | null}
 */
function convert(block, nodes, hints) {
  const add = (node) => {
    const id = generateId()
    nodes[id] = { ...node, id }
    return id
  }
  const inline = (children) => inlineFrom(children, mark => add(mark))

  if (block.type === "paragraph") {
    const only = block.children.length === 1 ? block.children[0] : null
    const line = hints.markdown?.trim() ?? ""
    const sole = only?.type === "text" || (only?.type === "link" && only.children?.[0]?.value === only.url)
    if (sole && embedKind(line)) return add({ type: "embed", value: line })
    if (hints.embed) return null
    const [first, ...rest] = block.children
    const captionOnly = rest.every(child => child.type === "text")
    if (first?.type === "image" && captionOnly && !first.title) {
      const caption = rest.map(child => child.value).join("").trim()
      return add({ type: "image", url: first.url, alt: first.alt ?? "", caption })
    }
    const content = inline(block.children)
    return content && add({ type: "paragraph", content })
  }

  if (block.type === "heading") {
    const content = inline(block.children)
    return content && add({ type: "heading", level: block.depth, content })
  }

  if (block.type === "thematicBreak") return add({ type: "thematic_break" })

  if (block.type === "table") {
    const rows = block.children.map(row => row.children.map(cell => cell.markdown ?? ""))
    const columns = Math.max(1, ...rows.map(row => row.length))
    const cells = rows.flatMap(row => [...row, ...Array(columns - row.length).fill("")])
    const align = Array.from({ length: columns }, (_, index) => block.align?.[index] ?? "")
    return add({ type: "table", cells, columns, align })
  }

  if (block.type === "code") {
    if (!block.lang && block.meta) return null
    return add({ type: "code_block", code: { ...emptyText(), content: block.value }, language: block.lang ?? "", meta: block.meta ?? "" })
  }

  if (block.type === "list") {
    const items = listItems(block, 0, inline, add)
    if (!items) return null
    const spread = Boolean(block.spread || block.children.some(item => item.spread))
    return add({ type: "list", ordered: Boolean(block.ordered), start: block.start ?? 1, spread, items: { nodes: items, marks: [], annotations: [] } })
  }

  if (block.type === "blockquote") {
    const [first, ...rest] = block.children
    const firstText = first?.type === "paragraph" && first.children[0]?.type === "text" ? first.children[0].value : ""
    const marker = firstText.match(ALERT)
    if (marker) {
      // The marker line is the alert's type and title; whatever followed
      // it in the paragraph is the alert's first paragraph.
      const remainder = [{ ...first.children[0], value: firstText.slice(marker[0].length) }, ...first.children.slice(1)]
        .filter(child => child.type !== "text" || child.value)
      const leading = remainder.length ? [{ type: "paragraph", children: remainder }] : []
      const body = [...leading, ...rest].map(child => convert(child, nodes, {}))
      if (body.some(id => !id)) return null
      return add({ type: "alert", variant: marker[1].toLowerCase(), title: { ...emptyText(), content: marker[2].trim() }, body: { nodes: body, marks: [], annotations: [] } })
    }
    const body = block.children.map(child => convert(child, nodes, {}))
    if (body.some(id => !id)) return null
    return add({ type: "blockquote", body: { nodes: body, marks: [], annotations: [] } })
  }

  return null
}

/**
 * A list's items, flattened with their depth as `indent`. Only an item
 * that is one paragraph, and maybe a nested list of the same kind, can
 * be flattened.
 * @returns {string[] | null}
 */
function listItems(list, indent, inline, add) {
  const ids = []
  for (const item of list.children) {
    const [paragraph, nested, ...extra] = item.children
    if (extra.length) return null
    if (paragraph && paragraph.type !== "paragraph") return null
    const content = paragraph ? inline(paragraph.children) : { content: "", marks: [], annotations: [] }
    if (!content) return null
    const task = item.checked === true || item.checked === false
    ids.push(add({ type: "list_item", content, indent, task, checked: item.checked === true }))
    if (!nested) continue
    if (nested.type !== "list" || Boolean(nested.ordered) !== Boolean(list.ordered)) return null
    const children = listItems(nested, indent + 1, inline, add)
    if (!children) return null
    ids.push(...children)
  }
  return ids
}

/**
 * A Svedit node back to mdast, the way the server serializes it.
 * @param {string} id
 * @param {Record<string, any>} nodes
 * @returns {any}
 */
export function toMdast(id, nodes) {
  const node = nodes[id]
  if (!node) return null
  const inline = (value) => inlineToMdast(value, nodes)
  switch (node.type) {
    case "paragraph": return { type: "paragraph", children: inline(node.content) }
    case "heading": return { type: "heading", depth: node.level || 2, children: inline(node.content) }
    case "thematic_break": return { type: "thematicBreak" }
    case "code_block": return { type: "code", lang: node.language || null, meta: node.meta || null, value: node.code?.content ?? "" }
    case "image": {
      const caption = node.caption ? [{ type: "text", value: ` ${node.caption}` }] : []
      return { type: "paragraph", children: [{ type: "image", url: node.url, alt: node.alt || "" }, ...caption] }
    }
    case "raw": return { type: "html", value: node.markdown }
    case "embed": return { type: "html", value: node.value }
    case "table": return { type: "html", value: tableMarkdown(node) }
    case "blockquote": return { type: "blockquote", children: node.body.nodes.map(child => toMdast(child, nodes)) }
    case "alert": {
      const line = `[!${(node.variant || "note").toUpperCase()}]${node.title?.content ? ` ${node.title.content}` : ""}`
      const [first, ...rest] = node.body.nodes.map(child => toMdast(child, nodes))
      // GitHub's form: the marker's line, then the first paragraph on the
      // next line of the same paragraph, with no blank line between.
      if (first?.type === "paragraph") return { type: "blockquote", children: [{ type: "paragraph", children: [{ type: "html", value: `${line}\n` }, ...first.children] }, ...rest] }
      return { type: "blockquote", children: [{ type: "paragraph", children: [{ type: "html", value: line }] }, ...(first ? [first] : []), ...rest] }
    }
    case "list": return listToMdast(node, nodes)
    default: return null
  }
}

/**
 * Flat items with an indent back to nested lists. An item deeper than
 * the one before it is that item's child, at most one level deeper.
 */
function listToMdast(list, nodes) {
  const make = () => ({ type: "list", ordered: Boolean(list.ordered), start: list.ordered ? list.start ?? 1 : null, spread: Boolean(list.spread), children: [] })
  const root = make()
  const stack = [{ list: root, indent: 0 }]
  for (const itemId of list.items.nodes) {
    const item = nodes[itemId]
    const indent = Math.min(item.indent ?? 0, stack.length)
    while (stack.length > indent + 1) stack.pop()
    const listItem = { type: "listItem", spread: Boolean(list.spread), checked: item.task ? Boolean(item.checked) : null, children: [{ type: "paragraph", children: inlineToMdast(item.content, nodes) }] }
    if (indent === stack.length) {
      const parentItem = stack.at(-1).list.children.at(-1)
      const nested = make()
      nested.start = null
      if (parentItem) {
        parentItem.children.push(nested)
        stack.push({ list: nested, indent })
      }
    }
    stack.at(-1).list.children.push(listItem)
  }
  return root
}

/**
 * A Svedit node's text, for matching it to the rendered page.
 * @param {string} id
 * @param {Record<string, any>} nodes
 */
export function plainOf(id, nodes) {
  const node = nodes[id]
  if (!node) return ""
  if (node.content) return node.content.content
  if (node.type === "code_block") return node.code?.content ?? ""
  if (node.type === "raw") return node.markdown
  if (node.type === "embed") return node.value
  if (node.type === "table") return node.cells.join(" ")
  if (node.type === "image") return `${node.alt} ${node.caption}`
  if (node.items) return node.items.nodes.map(child => plainOf(child, nodes)).join(" ")
  if (node.body) return [node.title?.content ?? "", ...node.body.nodes.map(child => plainOf(child, nodes))].join(" ")
  return ""
}

/**
 * The document for a page's body blocks.
 * @param {Array<{key: string, text: string, mdast: any}>} blocks
 * @param {Map<string, {embed?: boolean}>} hints - by key
 * @returns {{doc: any, keys: Map<string, string>}} keys: top node id → block key
 */
export function buildDocument(blocks, hints = new Map()) {
  const nodes = {}
  const keys = new Map()
  const body = blocks.map(block => {
    const id = blockFromMdast(block.mdast, block.text, nodes, hints.get(block.key))
    keys.set(id, block.key)
    return id
  })
  const pageId = generateId()
  nodes[pageId] = { id: pageId, type: "page", body: { nodes: body, marks: [], annotations: [] } }
  return { doc: fill_document_defaults({ document_id: pageId, nodes }, schema), keys }
}

/**
 * Blocks the server parsed from typed markdown (`editor-parse`), as
 * nodes for the page: the new nodes, and the blocks' ids in order.
 * @param {{type: string, text: string, mdast: any}[]} blocks
 */
export function blocksFromParsed(blocks) {
  const { doc } = buildDocument(blocks.map((block, index) => ({ ...block, key: `t${index}` })))
  const { [doc.document_id]: page, ...nodes } = doc.nodes
  return { nodes, ids: page.body.nodes }
}

/**
 * A block as the server will serialize it, to tell whether it changed:
 * the same string at open and at save means the file's text is kept.
 * @param {string} id
 * @param {Record<string, any>} nodes
 */
export function fingerprint(id, nodes) {
  return JSON.stringify(toMdast(id, nodes))
}
