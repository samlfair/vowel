// Edits that ask something first, in a dialog (Dialogs.svelte): an
// image's file, a listing's folder, a block's markdown, a link's url.

import { ask, rendered, toast } from "./store.svelte.js"
import { app, pageFolder, toBase64 } from "./app.svelte.js"
import { command } from "./socket.js"
import { turnInto } from "./transforms.js"
import { toMdast } from "./model.js"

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
  if (kind === "listing") {
    const markdown = await ask({
      kind: "prompt",
      title: "List pages",
      label: "Which pages?",
      value: "./*",
      hint: "./* lists this page's folder, ./notes/* a folder in it, /blog/** a folder and everything below it. Add ?count=5 or ?view=table.",
      confirm: "Insert"
    })
    if (!markdown) return
    turnInto(session, place, "listing", { markdown })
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

/** The editor's window events: the node components and commands dispatch them. */
export function listen() {
  const session = () => app.session
  window.addEventListener("vowel-edit-raw", event => editRaw(session(), event.detail.path))
  window.addEventListener("vowel-edit-image", event => editImage(session(), event.detail.path))
  window.addEventListener("vowel-edit-language", event => editLanguage(session(), event.detail.path))
  window.addEventListener("vowel-edit-link", () => editLink(session()))
}

