// Edits that ask something first, in a dialog (Dialogs.svelte): an
// image's file, a listing's folder, a block's markdown, a link's url.

import { ask, rendered, toast } from "./store.svelte.js"
import { app, pageFolder, toBase64 } from "./app.svelte.js"
import { command } from "./socket.js"
import { turnInto } from "./transforms.js"
import { toMdast, embedKind, citationText } from "./model.js"
import { footnotes, addFootnote } from "./notes.js"
import { linkList } from "./links.js"

/**
 * Turns a block into a kind, asking first for the kinds that need it.
 * @param {any} session
 * @param {{arrayPath: any[], index: number}} place
 * @param {string} kind
 */
export async function chooseKind(session, place, kind) {
  if (kind === "image") {
    const image = await askImage({ url: "", alt: "", caption: "" })
    if (!image) return
    turnInto(session, place, "image", image)
    const node = session.get([...place.arrayPath, place.index])
    if (image.preview && node) rendered.set(node.id, `<img src="${image.preview}" alt="">`)
    return
  }
  if (kind === "listing" || kind === "board") {
    const value = await ask({ kind: "listing", value: kind === "board" ? "./*?view=kanban" : "./*" })
    if (!value) return
    turnInto(session, place, kind, { value })
    return
  }
  // A new page inside this one, shown as its card, as Notion makes a
  // subpage.
  if (kind === "page") {
    const title = await ask({ kind: "prompt", title: "New page", label: "Title", value: "", confirm: "Create" })
    if (!title?.trim()) return
    const url = await createSubpage(title.trim())
    if (!url) return
    turnInto(session, place, "card", { value: url })
    return
  }
  if (kind === "card") {
    const url = await pickPage()
    if (!url) return
    turnInto(session, place, "card", { value: url })
    return
  }
  if (kind === "preview") {
    const value = await ask(EMBED_PROMPTS[kind](""))
    if (!value?.trim()) return
    turnInto(session, place, kind, { value: value.trim() })
    return
  }
  if (kind === "markdown") {
    turnInto(session, place, "markdown", { markdown: "" })
    const node = session.get([...place.arrayPath, place.index])
    if (node) await editRaw(session, [...place.arrayPath, place.index])
    return
  }
  turnInto(session, place, kind)
}

const EMBED_PROMPTS = {
  card: (value) => ({
    kind: "prompt",
    title: "Page card",
    label: "Which page?",
    value: value || "./",
    hint: "A page's file from this one (./post.md, ../about.md), from the project's root (~/blog/post.md), or its url (/blog/post).",
    confirm: "Apply"
  }),
  preview: (value) => ({
    kind: "prompt",
    title: "Link preview",
    label: "Link",
    value: value || "https://",
    hint: "A page on another site. Its title, description and image are fetched when the page is built.",
    confirm: "Apply"
  })
}

/**
 * Changes a listing, a card or a link preview, in its dialog.
 * @param {any} session
 * @param {any[]} path - the embed's path
 */
export async function editEmbed(session, path) {
  const node = session.get(path)
  if (!node) return
  const kind = embedKind(node.value)
  const value = kind === "listing"
    ? await ask({ kind: "listing", value: node.value })
    : await ask(EMBED_PROMPTS[kind === "preview" ? "preview" : "card"](node.value))
  if (!value?.trim() || value.trim() === node.value) return
  const tr = session.tr
  tr.set([...path, "value"], value.trim())
  session.apply(tr)
}

/**
 * A page preview's page: one of the site's, or a new page inside this
 * one, as Notion makes a subpage.
 * @returns {Promise<string | null>} the page's url
 */
async function pickPage() {
  // The picker's own list (links.js): the build's pages, with the page
  // being edited and anything it may not link already left out.
  const pages = await linkList("url", app.path)
  const answer = await ask({ kind: "pagePreview", value: "", pages: pages.map(page => ({ name: page.name, url: page.url, path: page.file ?? page.url })) })
  if (!answer) return null
  if (answer.url) return answer.url
  return createSubpage(answer.create)
}

/**
 * Makes a page inside this one.
 * @param {string} title
 * @returns {Promise<string | null>} its url
 */
async function createSubpage(title) {
  const payload = location.pathname === "/" ? { folder: "", title } : { parentURL: location.pathname, title }
  const result = await command("editor-create", payload).catch(error => ({ error: "failed", message: error.message }))
  if (result.error) {
    toast(result.message, "error")
    return null
  }
  toast(`Created ${result.path}. Its preview shows once the site has rebuilt.`)
  return result.url
}

/**
 * Asks for an image: a file to upload beside the page, or a path or url.
 * @param {{url: string, alt: string, caption: string}} current
 * @returns {Promise<{url: string, alt: string, caption: string, preview?: string} | null>}
 */
export async function askImage(current) {
  const answer = await ask({ kind: "image", ...current })
  if (!answer) return null
  if (!answer.file) return answer
  try {
    const result = await command("editor-upload", { folder: pageFolder(), name: answer.file.name, data: await toBase64(answer.file) })
    return { url: result.name, alt: answer.alt, caption: answer.caption, preview: URL.createObjectURL(answer.file) }
  } catch (error) {
    toast(`Couldn't upload the image: ${error.message}`, "error")
    return null
  }
}

/**
 * Edits a block as markdown. A block that isn't raw becomes raw, with
 * the markdown a save would write for it.
 * @param {any} session
 * @param {any[]} path - the block's path
 */
export async function editRaw(session, path) {
  const node = session.get(path)
  if (!node) return
  const markdown = node.type === "raw"
    ? node.markdown
    : (await command("editor-markdown", { mdast: toMdast(node.id, session.doc.nodes) })).markdown
  const value = await ask({ kind: "markdown", title: "Edit markdown", value: markdown })
  if (value === null || value === undefined || value === markdown) return
  const current = session.get(path)
  if (!current) return
  if (current.type === "raw") {
    const tr = session.tr
    tr.set([...path, "markdown"], value)
    session.apply(tr)
    rendered.delete(current.id)
    return
  }
  turnInto(session, { arrayPath: path.slice(0, -1), index: path.at(-1) }, "markdown", { markdown: value })
}

/** Edits an image block's file, alt text and caption. */
export async function editImage(session, path) {
  const node = session.get(path)
  if (!node) return
  const image = await askImage({ url: node.url, alt: node.alt, caption: node.caption })
  if (!image) return
  const tr = session.tr
  tr.set([...path, "url"], image.url)
  tr.set([...path, "alt"], image.alt)
  tr.set([...path, "caption"], image.caption)
  session.apply(tr)
  if (image.preview) rendered.set(node.id, `<img src="${image.preview}" alt="">`)
  else if (image.url !== node.url) rendered.delete(node.id)
}

/** Edits a code block's language. */
export async function editLanguage(session, path) {
  const node = session.get(path)
  if (!node) return
  const value = await ask({ kind: "prompt", title: "Code language", label: "Language", value: node.language, hint: "js, css, html, md, python… Empty for plain text.", confirm: "Set" })
  if (value === null || value === undefined) return
  const tr = session.tr
  tr.set([...path, "language"], value.trim().toLowerCase())
  session.apply(tr)
}

/**
 * Adds, changes or removes the link at the selection.
 * @param {any} session
 */
export async function editLink(session) {
  const selection = session.selection
  if (selection?.type !== "text") return
  const value = session.get(selection.path)
  const caret = Math.min(selection.anchor_offset, selection.focus_offset)
  const end = Math.max(selection.anchor_offset, selection.focus_offset)
  const existing = value.marks.find(mark => session.get(mark.node_id)?.type === "link" && mark.start_offset <= caret && mark.end_offset >= end)
  const href = existing ? session.get(existing.node_id).href : ""
  if (!existing && caret === end) {
    toast("Select some text to link it.")
    return
  }
  const answer = await ask({ kind: "link", value: href, remove: Boolean(existing) })
  if (answer === null || answer === undefined) return
  const tr = session.tr
  if (existing) {
    if (answer === "") {
      tr.set_selection({ type: "text", path: selection.path, anchor_offset: existing.start_offset, focus_offset: existing.end_offset })
      tr.toggle_mark("link")
    } else {
      tr.set([existing.node_id, "href"], answer)
    }
  } else if (answer) {
    tr.set_selection(selection)
    tr.toggle_mark("link", { href: answer })
  }
  session.apply(tr)
}

/**
 * Inserts a footnote at the caret, or edits the one clicked (its mark's
 * id): a link to cite, which needs no definition, with a label to show;
 * or a label alone, one of the page's footnotes or a new one, whose
 * definition is added to the notes.
 * @param {any} session
 * @param {string | null} [markId]
 */
export async function footnote(session, markId = null, markPath = null) {
  const selection = session.selection
  if (!markPath && selection?.type !== "text") {
    toast("Put the caret where the footnote goes.")
    return
  }
  const path = markPath ?? selection.path
  if (!(session.inspect(path)?.mark_types ?? []).includes("footnote")) {
    toast("A footnote can't go here.")
    return
  }
  const before = session.get(path)
  const existing = markId ? before.marks.find(mark => mark.node_id === markId) : null
  const node = existing ? session.get(markId) : null
  const current = node ? { source: node.source, label: node.source ? node.comment : before.content.slice(existing.start_offset, existing.end_offset) } : { source: "", label: "" }
  const notes = footnotes()
  const answer = await ask({ kind: "footnote", ...current, labels: notes.map(note => note.label), remove: Boolean(existing) })
  if (answer === null || answer === undefined) return

  const value = session.get(path)
  const mark = existing ? value.marks.find(item => item.node_id === markId) : null
  const caret = mark ? mark.end_offset : Math.max(selection.anchor_offset, selection.focus_offset)
  // Not inside another mark: after it.
  const inside = mark ? null : value.marks.find(item => item.start_offset < caret && item.end_offset > caret)
  const start = mark ? mark.start_offset : inside ? inside.end_offset : caret
  const end = mark ? mark.end_offset : start
  const source = answer.source?.trim() ?? ""
  const label = answer.label?.trim() ?? ""
  const shown = answer === "" ? "" : source ? citationText(source, label) : label
  if (answer !== "" && !shown) return

  const shift = shown.length - (end - start)
  const content = value.content.slice(0, start) + shown + value.content.slice(end)
  const others = value.marks
    .filter(item => item !== mark)
    .map(item => item.start_offset >= end ? { ...item, start_offset: item.start_offset + shift, end_offset: item.end_offset + shift } : item)
  const tr = session.tr
  const id = markId ?? session.generate_id()
  if (!markId && shown) tr.create({ id, type: "footnote", source, comment: source ? label : "" })
  if (markId && shown) {
    tr.set([id, "source"], source)
    tr.set([id, "comment"], source ? label : "")
  }
  const marks = shown ? [...others, { start_offset: start, end_offset: start + shown.length, node_id: id }] : others
  tr.set(path, { ...value, content, marks: marks.sort((a, b) => a.start_offset - b.start_offset) })
  tr.set_selection({ type: "text", path, anchor_offset: start + shown.length, focus_offset: start + shown.length })
  session.apply(tr)

  if (!shown || source || notes.some(note => note.label === label)) return
  addFootnote(label)
  window.dispatchEvent(new CustomEvent("vowel-open-notes", { detail: { label } }))
}

/** The editor's window events: the node components and commands dispatch them. */
export function listen() {
  const session = () => app.session
  // Reading, none of them edits.
  const on = (type, handler) => window.addEventListener(type, event => { if (app.mode !== "read") handler(event) })
  on("vowel-edit-raw", event => editRaw(session(), event.detail.path))
  on("vowel-edit-image", event => editImage(session(), event.detail.path))
  on("vowel-edit-language", event => editLanguage(session(), event.detail.path))
  on("vowel-edit-link", () => editLink(session()))
  on("vowel-edit-footnote", event => footnote(session(), event.detail.id, event.detail.path))
  on("vowel-edit-embed", event => editEmbed(session(), event.detail.path))
}

