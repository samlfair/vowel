// Any block typed as markdown, as the page would read it. The common
// ones turn as they are typed (Editor.svelte's shortcuts: "# ", "- ",
// "> "); the rest when Enter ends the paragraph: `> [!note] Title`, an
// image, a listing (`/blog/*`), raw HTML, a table's first row. The
// server reads the line as a page's body is read (`editor-parse`), so
// what becomes a block here is what the page would show.

import { command } from "./socket.js"
import { blocksFromParsed, generateId, emptyText } from "./model.js"
import { replaceBlock, insertBlocks, caretAt, textPathIn, tableFromRow, insertParagraphAfter } from "./transforms.js"

// A first look, so an ordinary paragraph's Enter never waits on the
// server: the line starts as some block's syntax does.
const LOOKS_LIKE = /^(>|\[!|[-*+] |\d+[.)] |#{1,6} |\*\*\*|___|~~~|```|!\[|<[A-Za-z!]|\/\S*$|\.\.?\/\S+$|~\/\S+$|\|.*\|$|https?:\/\/\S+$)/

/**
 * Where the paragraph with the caret is, if Enter at its end could make
 * it a block: its place, and the markdown it is. A quote's only
 * paragraph is the quote's text, so `> [!note] Title` is typed as an
 * alert.
 * @param {any} session
 */
export function typedAtCaret(session) {
  const selection = session?.selection
  if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null
  const ownerPath = selection.path.slice(0, -1)
  const owner = session.get(ownerPath)
  if (owner?.type !== "paragraph" || owner.content.marks.length) return null
  const text = owner.content.content
  if (selection.anchor_offset !== text.length || !LOOKS_LIKE.test(text)) return null
  const own = { arrayPath: ownerPath.slice(0, -1), index: ownerPath.at(-1) }
  const parentPath = own.arrayPath.slice(0, -1)
  const parent = session.get(parentPath)
  const quoted = parent?.type === "blockquote" && parent.body.nodes.length === 1
  // An alert's marker is a quote's first line; typed bare, it is quoted
  // here, as Obsidian takes it.
  const alert = !quoted && /^\[![A-Za-z][\w-]*\]/.test(text)
  return {
    own,
    place: quoted ? { arrayPath: parentPath.slice(0, -1), index: parentPath.at(-1) } : own,
    markdown: quoted || alert ? `> ${text}` : text
  }
}

/**
 * Turns the paragraph into the blocks its markdown is, or, when it is
 * only a paragraph after all, does what Enter does at its end.
 * @param {any} session
 * @param {{own: any, place: any, markdown: string}} typed
 */
export async function typeBlock(session, typed) {
  const doc = session.doc
  const built = tableFromRow(typed.markdown) ?? await parsed(typed.markdown)
  // Typing went on while the server read it: that wins.
  if (session.doc !== doc) return
  const { arrayPath, index } = typed.place
  const allowed = session.inspect(arrayPath)?.node_types ?? []
  const first = built?.nodes[built.ids[0]]
  const changed = built && !(built.ids.length === 1 && first.type === "paragraph")
  if (!changed || !built.ids.every(id => allowed.includes(built.nodes[id].type))) {
    insertParagraphAfter(session, typed.own)
    return
  }
  const tr = session.tr
  replaceBlock(tr, arrayPath, index, built.nodes, built.ids)
  const last = built.ids.length - 1
  const lastNode = built.nodes[built.ids[last]]
  const lookup = id => built.nodes[id] ?? session.doc.nodes[id]
  // In a list or an alert, the caret goes to the end of its text, so the
  // next Enter goes on with it; an alert with only its marker line gets
  // an empty paragraph to write in. In code, the caret goes into the
  // code. After anything else, a new paragraph.
  if (lastNode.type === "alert" && !lastNode.body.nodes.length) {
    const blockPath = [...arrayPath, index + last]
    const id = generateId()
    tr.create({ id, type: "paragraph", content: emptyText() })
    tr.set([...blockPath, "body"], { ...lastNode.body, nodes: [id] })
    caretAt(tr, [...blockPath, "body", 0, "content"], 0)
  } else if (lastNode.type === "code_block") {
    caretAt(tr, [...arrayPath, index + last, "code"], 0)
  } else if (lastNode.type === "list" || lastNode.type === "alert") {
    const blockPath = [...arrayPath, index + last]
    const textPath = lastNode.type === "list"
      ? [...blockPath, "items", lastNode.items.nodes.length - 1, "content"]
      : textPathIn(blockPath, lastNode, lookup)
    const end = textPath ? textOf(textPath, blockPath, lastNode, lookup) : 0
    caretAt(tr, textPath, end, blockPath)
  } else {
    const id = generateId()
    insertBlocks(tr, arrayPath, index + last, { [id]: { id, type: "paragraph", content: emptyText() } }, [id])
    caretAt(tr, [...arrayPath, index + last + 1, "content"], 0)
  }
  session.apply(tr)
}

/** The length of the text at a path inside a block just built. */
function textOf(textPath, blockPath, node, lookup) {
  const rest = textPath.slice(blockPath.length)
  const value = rest.reduce((current, key) => {
    if (current === undefined) return undefined
    if (typeof key === "number") return lookup(current.nodes[key])
    return current[key]
  }, node)
  return value?.content?.length ?? 0
}

/** The blocks the server reads in the markdown, footnote definitions aside. */
async function parsed(markdown) {
  const result = await command("editor-parse", { markdown }).catch(() => ({ blocks: [] }))
  const blocks = result.blocks.filter(block => block.type !== "footnoteDefinition" && block.type !== "definition")
  return blocks.length ? blocksFromParsed(blocks) : null
}
