import {
  Session,
  Command,
  SelectAllCommand,
  AddNewLineCommand,
  BreakTextNodeCommand,
  InsertDefaultNodeCommand,
  UndoCommand,
  RedoCommand,
  SelectParentCommand,
  ToggleMarkCommand,
  define_keymap
} from "svedit"

import Overlays from "./Overlays.svelte"
import * as components from "./nodes/index.js"
import { schema, generateId, emptyText } from "./model.js"
import { topIndex, moveBlock, insertBlocks, replaceBlock, caretAt } from "./transforms.js"

/** The text node the caret is in, with where it sits. */
function caretIn(session) {
  const selection = session.selection
  if (selection?.type !== "text") return null
  const ownerPath = selection.path.slice(0, -1)
  const node = session.get(ownerPath)
  return { selection, node, ownerPath, collapsed: selection.anchor_offset === selection.focus_offset }
}

/** Enter in a code block is a new line in it. */
class CodeNewLine extends Command {
  is_enabled() {
    const caret = caretIn(this.context.session)
    return Boolean(this.context.editable && caret?.node?.type === "code_block")
  }
  execute() {
    this.context.session.apply(this.context.session.tr.insert_text("\n"))
  }
}

/**
 * Enter in a list item: a new item at the same depth, or, in an empty
 * item, out of the list - an empty nested item first steps out a level.
 */
class ListEnter extends Command {
  is_enabled() {
    const caret = caretIn(this.context.session)
    return Boolean(this.context.editable && caret?.collapsed && caret.node?.type === "list_item")
  }
  execute() {
    const session = this.context.session
    const { node, ownerPath, selection } = caretIn(session)
    const itemIndex = ownerPath.at(-1)
    const listPath = ownerPath.slice(0, -2)
    const list = session.get(listPath)

    if (!node.content.content) {
      if (node.indent > 0) {
        const tr = session.tr
        tr.set([...ownerPath, "indent"], node.indent - 1)
        session.apply(tr)
        return
      }
      // Out of the list: the empty item becomes a paragraph after the
      // items before it, and the items after it a list of their own.
      const arrayPath = listPath.slice(0, -1)
      const listIndex = listPath.at(-1)
      const before = list.items.nodes.slice(0, itemIndex)
      const after = list.items.nodes.slice(itemIndex + 1)
      const created = {}
      const paragraphId = generateId()
      created[paragraphId] = { id: paragraphId, type: "paragraph", content: emptyText() }
      const ids = []
      if (before.length) {
        const id = generateId()
        created[id] = { ...list, id, items: { nodes: before, marks: [], annotations: [] } }
        ids.push(id)
      }
      ids.push(paragraphId)
      if (after.length) {
        const id = generateId()
        created[id] = { ...list, id, start: 1, items: { nodes: after, marks: [], annotations: [] } }
        ids.push(id)
      }
      const tr = session.tr
      replaceBlock(tr, arrayPath, listIndex, created, ids)
      caretAt(tr, [...arrayPath, listIndex + (before.length ? 1 : 0), "content"], 0)
      session.apply(tr)
      return
    }

    // A new item at the same depth, with the text after the caret.
    const offset = selection.anchor_offset
    const text = node.content.content
    const keep = { ...node.content, content: text.slice(0, offset), marks: node.content.marks.filter(mark => mark.end_offset <= offset) }
    const moved = node.content.marks
      .filter(mark => mark.start_offset >= offset)
      .map(mark => ({ ...mark, start_offset: mark.start_offset - offset, end_offset: mark.end_offset - offset }))
    const id = generateId()
    const tr = session.tr
    tr.set([...ownerPath, "content"], keep)
    insertBlocks(tr, [...listPath, "items"], itemIndex, { [id]: { id, type: "list_item", indent: node.indent, task: Boolean(node.task), checked: false, content: { ...emptyText(), content: text.slice(offset), marks: moved } } }, [id])
    caretAt(tr, [...listPath, "items", itemIndex + 1, "content"], 0)
    session.apply(tr)
  }
}

/** Tab and shift+Tab nest a list item and take it back out. */
class Indent extends Command {
  constructor(direction, context) {
    super(context)
    this.direction = direction
  }
  is_enabled() {
    const caret = caretIn(this.context.session)
    return Boolean(this.context.editable && caret?.node?.type === "list_item")
  }
  execute() {
    const session = this.context.session
    const { node, ownerPath } = caretIn(session)
    const itemIndex = ownerPath.at(-1)
    const list = session.get(ownerPath.slice(0, -2))
    const previous = itemIndex > 0 ? session.get(list.items.nodes[itemIndex - 1]) : null
    const most = previous ? previous.indent + 1 : 0
    const indent = Math.max(0, Math.min(most, node.indent + this.direction))
    if (indent === node.indent) return
    const tr = session.tr
    tr.set([...ownerPath, "indent"], indent)
    session.apply(tr)
  }
}

/**
 * Backspace at the start of a heading, a list item or a quote's
 * paragraph turns it into plain text first, as Notion does; Svedit's
 * own backspace joins blocks after that.
 */
class BackspaceAtStart extends Command {
  is_enabled() {
    const caret = caretIn(this.context.session)
    if (!this.context.editable || !caret?.collapsed || caret.selection.anchor_offset !== 0) return false
    return ["heading", "list_item"].includes(caret.node?.type)
  }
  execute() {
    const session = this.context.session
    const { node, ownerPath } = caretIn(session)
    const tr = session.tr
    if (node.type === "list_item" && node.indent > 0) {
      tr.set([...ownerPath, "indent"], node.indent - 1)
      session.apply(tr)
      return
    }
    if (node.type === "heading") {
      const id = generateId()
      const arrayPath = ownerPath.slice(0, -1)
      const index = ownerPath.at(-1)
      replaceBlock(tr, arrayPath, index, { [id]: { id, type: "paragraph", content: node.content } }, [id])
      caretAt(tr, [...arrayPath, index, "content"], 0)
      session.apply(tr)
      return
    }
    // A list item: out of the list as a paragraph, as Enter in an empty one does.
    const itemIndex = ownerPath.at(-1)
    const listPath = ownerPath.slice(0, -2)
    const list = session.get(listPath)
    const arrayPath = listPath.slice(0, -1)
    const listIndex = listPath.at(-1)
    const before = list.items.nodes.slice(0, itemIndex)
    const after = list.items.nodes.slice(itemIndex + 1)
    const created = {}
    const ids = []
    if (before.length) {
      const listId = generateId()
      created[listId] = { ...list, id: listId, items: { nodes: before, marks: [], annotations: [] } }
      ids.push(listId)
    }
    const paragraphId = generateId()
    created[paragraphId] = { id: paragraphId, type: "paragraph", content: node.content }
    ids.push(paragraphId)
    if (after.length) {
      const listId = generateId()
      created[listId] = { ...list, id: listId, start: 1, items: { nodes: after, marks: [], annotations: [] } }
      ids.push(listId)
    }
    replaceBlock(tr, arrayPath, listIndex, created, ids)
    caretAt(tr, [...arrayPath, listIndex + (before.length ? 1 : 0), "content"], 0)
    session.apply(tr)
  }
}

/**
 * Backspace in an empty alert or quote, its only line empty (and an
 * alert's heading too), deletes it: an empty paragraph takes its place.
 */
class DeleteEmptyContainer extends Command {
  container() {
    const caret = caretIn(this.context.session)
    if (!this.context.editable || !caret?.collapsed || caret.selection.anchor_offset !== 0) return null
    const session = this.context.session
    const inTitle = caret.node?.type === "alert" && caret.selection.path.at(-1) === "title"
    const path = inTitle ? caret.ownerPath : caret.ownerPath.slice(0, -2)
    const container = session.get(path)
    if (!["alert", "blockquote"].includes(container?.type) || path.length !== 3) return null
    const lines = container.body.nodes.map(id => session.get(id))
    const empty = lines.length <= 1 && lines.every(line => line.type === "paragraph" && !line.content.content)
    if (!empty || container.title?.content) return null
    return path
  }
  is_enabled() {
    return Boolean(this.container())
  }
  execute() {
    const session = this.context.session
    const path = this.container()
    const tr = session.tr
    const id = generateId()
    replaceBlock(tr, path.slice(0, -1), path.at(-1), { [id]: { id, type: "paragraph", content: { content: "", marks: [], annotations: [] } } }, [id])
    caretAt(tr, [...path, "content"], 0)
    session.apply(tr)
  }
}

/** alt+shift+arrows move the block the caret is in. */
class Move extends Command {
  constructor(direction, context) {
    super(context)
    this.direction = direction
  }
  is_enabled() {
    return Boolean(this.context.editable && topIndex(this.context.session.selection) !== null)
  }
  execute() {
    const session = this.context.session
    moveBlock(session, { arrayPath: [session.doc.document_id, "body"], index: topIndex(session.selection) }, this.direction)
  }
}

/** Asks the editor's link popover to open (Editor.svelte listens). */
class EditLink extends Command {
  is_enabled() {
    const selection = this.context.session.selection
    return Boolean(this.context.editable && selection?.type === "text")
  }
  execute() {
    window.dispatchEvent(new CustomEvent("vowel-edit-link"))
  }
}

/**
 * @param {any} doc
 * @param {{onMedia: (files: Blob[]) => void}} hooks
 */
export default function createSession(doc, hooks) {
  const config = {
    generate_id: () => generateId(),
    system_components: { overlays: Overlays },
    node_components: {
      page: components.Page,
      paragraph: components.Paragraph,
      heading: components.Heading,
      list: components.List,
      list_item: components.ListItem,
      blockquote: components.Blockquote,
      alert: components.Alert,
      code_block: components.CodeBlock,
      thematic_break: components.ThematicBreak,
      image: components.Image,
      raw: components.Raw,
      table: components.Table,
      embed: components.Embed,
      strong: components.Strong,
      emphasis: components.Emphasis,
      inline_code: components.InlineCode,
      highlight: components.Highlight,
      strikethrough: components.Strikethrough,
      link: components.Link,
      wikilink: components.Wikilink,
      hashtag: components.Hashtag,
      footnote: components.Footnote
    },
    handle_media_paste: (_session, media) => {
      hooks.onMedia(media.map(item => item.blob))
      return null
    },
    create_commands_and_keymap: (context) => {
      const commands = {
        select_all: new SelectAllCommand(context),
        insert_default_node: new InsertDefaultNodeCommand(context),
        add_new_line: new AddNewLineCommand(context),
        break_text_node: new BreakTextNodeCommand(context),
        code_new_line: new CodeNewLine(context),
        list_enter: new ListEnter(context),
        indent: new Indent(1, context),
        outdent: new Indent(-1, context),
        backspace_at_start: new BackspaceAtStart(context),
        delete_empty_container: new DeleteEmptyContainer(context),
        move_up: new Move(-1, context),
        move_down: new Move(1, context),
        undo: new UndoCommand(context),
        redo: new RedoCommand(context),
        select_parent: new SelectParentCommand(context),
        toggle_strong: new ToggleMarkCommand("strong", context),
        toggle_emphasis: new ToggleMarkCommand("emphasis", context),
        toggle_inline_code: new ToggleMarkCommand("inline_code", context),
        toggle_highlight: new ToggleMarkCommand("highlight", context),
        toggle_strikethrough: new ToggleMarkCommand("strikethrough", context),
        edit_link: new EditLink(context)
      }

      const keymap = define_keymap({
        "meta+a,ctrl+a": [commands.select_all],
        enter: [commands.code_new_line, commands.list_enter, commands.break_text_node, commands.insert_default_node],
        "shift+enter": [commands.add_new_line, commands.insert_default_node],
        tab: [commands.indent],
        "shift+tab": [commands.outdent],
        backspace: [commands.delete_empty_container, commands.backspace_at_start],
        "alt+shift+arrowup": [commands.move_up],
        "alt+shift+arrowdown": [commands.move_down],
        "meta+z,ctrl+z": [commands.undo],
        "meta+shift+z,ctrl+shift+z,ctrl+y": [commands.redo],
        escape: [commands.select_parent],
        "meta+b,ctrl+b": [commands.toggle_strong],
        "meta+i,ctrl+i": [commands.toggle_emphasis],
        "meta+e,ctrl+e": [commands.toggle_inline_code],
        "meta+shift+h,ctrl+shift+h": [commands.toggle_highlight],
        "meta+shift+x,ctrl+shift+x": [commands.toggle_strikethrough],
        "meta+k,ctrl+k": [commands.edit_link]
      })

      return { commands, keymap }
    },
    inserters: {
      paragraph(tr, content = emptyText()) {
        const id = generateId()
        tr.create({ id, type: "paragraph", content })
        tr.insert_nodes([id])
        tr.set_selection({ type: "text", path: [...tr.selection.path, tr.selection.focus_offset - 1, "content"], anchor_offset: 0, focus_offset: 0 })
      },
      list_item(tr, content = emptyText()) {
        const id = generateId()
        tr.create({ id, type: "list_item", content, indent: 0, task: false, checked: false })
        tr.insert_nodes([id])
        tr.set_selection({ type: "text", path: [...tr.selection.path, tr.selection.focus_offset - 1, "content"], anchor_offset: 0, focus_offset: 0 })
      }
    }
  }

  return new Session(schema, doc, config)
}

