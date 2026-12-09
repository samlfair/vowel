// The editor's controller: opens the page's source through the dev
// server's commands, builds the document, saves edits as they happen,
// and keeps up with rebuilds and with changes made on disk.

import { command, onConnection, onPageTarget } from "./socket.js"
import { buildDocument, fingerprint, toMdast, plainOf, generateId, emptyText } from "./model.js"
import { align, renderedBlocks, rendersAsEmbed } from "./align.js"
import { insertBlocks, topIndex, caretAt } from "./transforms.js"
import createSession from "./session.js"
import { rendered, ask, toast, collectInternalLinks } from "./store.svelte.js"
import { getSource } from "./source.js"

/**
 * Read or edit (per Sam, Dec 9), as this browser last left it: a mode is
 * a way of working, so it carries from page to page.
 */
const MODE_KEY = "vowel-editor-mode"

export const app = $state({
  mode: localStorage.getItem(MODE_KEY) === "read" ? "read" : "edit",
  path: null,
  generated: false,
  missing: false,
  hash: null,
  session: null,
  // Bumped when the document is rebuilt, which remounts Svedit.
  version: 0,
  title: { value: "", original: "", source: "filename" },
  data: {},
  // The keys Vowel reads and its statuses (editor-open), for keys.js.
  expected: [],
  statuses: ["published", "draft", "hidden", "deleted"],
  yamlError: null,
  edits: { set: {}, unset: [] },
  natural: [],
  notes: [],
  status: "saved",
  message: "",
  connected: true,
  paused: false,
  savedAt: null
})

// The document as last saved. Raw: inside `app` it would be proxied, and
// a proxy is never the same object as the session's document.
let savedDoc = $state.raw(null)

// By top-level Svedit node id: the block's key in the file, its text
// there, and its fingerprint (model.js) when it was opened or saved.
const base = new Map()

/**
 * Where the editor's footnotes go: after a marker main.js mounts the
 * editor before, in section#content's old place.
 */
export const placement = { footnotes: null }

// The page's content as last built: the editor reads embeds' and raw
// blocks' renderings from it. Once the editor is mounted, the
// document's #content is the editor's own.
let built = null

/**
 * A mermaid block's diagram, as the build drew it (figure.diagram), for
 * CodeBlock.svelte to show beneath its code.
 * @param {string} id
 * @param {Element | null} element
 */
function renderDiagram(id, element) {
  const svg = element?.matches("figure.diagram") ? element.querySelector("svg") : null
  if (svg) rendered.set(id, svg.outerHTML)
}

/** @param {string} id @param {Record<string, any>} nodes */
function fingerprintOf(id, nodes) {
  const node = nodes[id]
  return node?.type === "raw" ? `raw:${node.markdown}` : fingerprint(id, nodes)
}

const MDAST_TYPE = { paragraph: "paragraph", heading: "heading", list: "list", blockquote: "blockquote", alert: "blockquote", code_block: "code", thematic_break: "thematicBreak", image: "paragraph", table: "table", embed: "paragraph", raw: "paragraph" }

/** The folder the page's file is in, "" at the root. */
export function pageFolder() {
  const path = app.path ?? ""
  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ""
}

/** @param {any} opened - the result of editor-open or editor-save */
function sideBlocks(opened) {
  const natural = opened.blocks
    .filter(block => block.role === "natural")
    .map(block => ({ key: block.key, text: block.text, natural: block.natural, markdown: block.text, deleted: false }))
  const notes = opened.blocks
    .filter(block => block.role === "note")
    .map(block => ({ key: block.key, text: block.text, type: block.type, markdown: block.text, deleted: false }))
  return { natural, notes }
}

/**
 * Builds the editor's document from what the server opened, showing
 * each embed the way the page in `content` renders it.
 * @param {any} opened
 * @param {Element | null} content
 */
function applyOpened(opened, content) {
  app.hash = opened.hash
  app.data = opened.frontmatter.data ?? {}
  app.yamlError = opened.frontmatter.error
  if (opened.expected) app.expected = opened.expected
  if (opened.statuses) app.statuses = opened.statuses
  app.edits = { set: {}, unset: [] }
  const heading = document.querySelector("main > h1")
  const titleValue = opened.title.value ?? heading?.textContent?.trim() ?? ""
  app.title = { value: titleValue, original: titleValue, source: opened.title.source }
  if (heading && heading.textContent !== titleValue) heading.textContent = titleValue
  Object.assign(app, sideBlocks(opened))

  collectInternalLinks(content)
  const body = opened.blocks.filter(block => block.role === "body")
  const elements = renderedBlocks(content)
  const matched = align(body.map(block => ({ plain: block.plain, type: block.type })), elements)
  const hints = new Map(body.map((block, index) => [block.key, { embed: block.type === "paragraph" && rendersAsEmbed(matched[index]) }]))
  const { doc, keys } = buildDocument(body, hints)
  const page = doc.nodes[doc.document_id]

  // A page with no body still needs somewhere to type.
  if (!page.body.nodes.length) {
    const id = generateId()
    doc.nodes[id] = { id, type: "paragraph", content: emptyText() }
    page.body.nodes.push(id)
  }

  base.clear()
  rendered.clear()
  page.body.nodes.forEach(id => {
    const key = keys.get(id)
    if (!key) return
    const index = body.findIndex(block => block.key === key)
    base.set(id, { key, text: body[index].text, fp: fingerprintOf(id, doc.nodes) })
    const element = matched[index]
    const type = doc.nodes[id].type
    if (element && (type === "raw" || type === "embed" || (type === "image" && element.querySelector("img, picture")))) rendered.set(id, element.outerHTML)
    if (type === "code_block") renderDiagram(id, element)
  })

  app.session = createSession(doc, { onMedia: files => uploadImages(files) })
  savedDoc = app.session.doc
  app.version++
  app.status = "saved"
  app.paused = false
}

/** Opens the page. Called once, by main.js. */
export async function open() {
  const source = getSource()
  app.path = source.path
  if (!app.path) {
    app.generated = true
    return false
  }
  const opened = await command("editor-open", { path: app.path })
  if (opened.missing) {
    app.missing = true
    return false
  }
  built = document.getElementById("content")
  applyOpened(opened, built)
  watch()
  return true
}

/** Reads the file again and rebuilds, dropping unsaved edits. */
export async function reload() {
  const opened = await command("editor-open", { path: app.path })
  if (opened.missing) {
    app.missing = true
    return
  }
  applyOpened(opened, built)
}

/** Whether anything is unsaved. Reads reactive state, so it can drive an effect. */
export function dirtyState() {
  const session = app.session
  if (!session) return false
  const edits = app.edits
  return session.doc !== savedDoc
    || app.title.value !== app.title.original
    || Object.keys(edits.set).length > 0
    || edits.unset.length > 0
    || [...app.natural, ...app.notes].some(entry => entry.deleted || entry.markdown !== entry.text)
}

const saving = { promise: null, again: false }

/**
 * Saves everything unsaved. One save at a time; an edit during one is
 * saved after it.
 * @param {{force?: boolean}} [options]
 */
export function save(options = {}) {
  if (saving.promise) {
    saving.again = true
    return saving.promise
  }
  saving.promise = run(options).finally(() => {
    saving.promise = null
    if (saving.again) {
      saving.again = false
      if (dirtyState() && !app.paused) save()
    }
  })
  return saving.promise
}

async function run({ force = false } = {}) {
  const session = app.session
  if (!session || !app.path) return
  const doc = session.doc
  const nodes = doc.nodes
  const top = nodes[doc.document_id].body.nodes

  // A new block with nothing in it isn't written: a page that ends in
  // an empty paragraph to type into keeps no blank in the file.
  const sent = top.filter(id => base.has(id) || nodes[id].type !== "paragraph" || nodes[id].content.content.trim())
  const fingerprints = sent.map(id => fingerprintOf(id, nodes))
  const blocks = sent.map((id, index) => {
    const known = base.get(id)
    if (known && fingerprints[index] === known.fp) return { key: known.key }
    const node = nodes[id]
    const content = node.type === "raw" ? { markdown: node.markdown } : { mdast: toMdast(id, nodes) }
    return known ? { key: known.key, ...content } : content
  })
  const sentSide = [...app.natural, ...app.notes].map(entry => ({ ...entry }))
  const patches = sentSide
    .filter(entry => !entry.added && (entry.deleted || entry.markdown !== entry.text))
    .map(entry => ({ key: entry.key, text: entry.text, ...(entry.deleted ? { delete: true } : { markdown: entry.markdown }) }))
  const append = sentSide.filter(entry => entry.added && !entry.deleted).map(entry => entry.markdown)
  const title = app.title.value !== app.title.original ? app.title.value : undefined
  const edits = $state.snapshot(app.edits)
  const touchesProperties = Object.keys(edits.set).length || edits.unset.length

  const bodyChanged = blocks.some(block => !block.key || block.mdast || typeof block.markdown === "string") || sent.length !== base.size
  if (!bodyChanged && !patches.length && !append.length && title === undefined && !touchesProperties) {
    savedDoc = doc
    app.status = "saved"
    return
  }

  app.status = "saving"
  const payload = {
    path: app.path,
    hash: app.hash,
    base: [...base.values()].map(({ key, text }) => ({ key, text })),
    blocks,
    patches,
    append,
    title,
    properties: touchesProperties ? edits : undefined,
    force
  }

  let result
  try {
    result = await command("editor-save", payload)
  } catch (error) {
    app.status = "error"
    app.message = error.message
    return
  }

  if (result.error === "conflict") return resolveConflict(result)
  if (result.error) {
    app.status = "error"
    app.message = result.message
    app.paused = true
    toast(result.message, "error")
    return
  }

  const opened = result.opened
  const bodyBlocks = new Map(opened.blocks.filter(block => block.role === "body").map(block => [block.key, block]))
  const lost = result.keys.some(key => key === null || !bodyBlocks.has(key))
  if (result.merged || lost) {
    // The file changed on disk too, and both changes are in it now:
    // the editor starts over from the merged file.
    if (session.doc === doc) {
      applyOpened(opened, built)
      if (result.merged) toast("Saved, with the changes made to this file on disk.")
      app.savedAt = Date.now()
      return
    }
  }

  base.clear()
  sent.forEach((id, index) => {
    const key = result.keys[index]
    const block = bodyBlocks.get(key)
    if (block) base.set(id, { key, text: block.text, fp: fingerprints[index] })
  })
  app.hash = opened.hash
  savedDoc = doc
  app.data = opened.frontmatter.data ?? {}
  app.yamlError = opened.frontmatter.error
  if (opened.expected) app.expected = opened.expected
  if (opened.statuses) app.statuses = opened.statuses

  // What was edited during the save stays edited.
  const setNow = Object.fromEntries(Object.entries(app.edits.set).filter(([key, value]) => JSON.stringify(edits.set[key]) !== JSON.stringify(value)))
  app.edits = { set: setNow, unset: app.edits.unset.filter(key => !edits.unset.includes(key)) }
  if (title !== undefined) app.title.original = title
  const side = sideBlocks(opened)
  const keep = (list, fresh) => fresh.map(entry => {
    const local = list.find(item => item.key === entry.key || item.text === entry.text)
    const before = local && sentSide.find(item => item.key === local.key)
    return local && before && local.markdown !== before.markdown ? { ...entry, markdown: local.markdown } : entry
  })
  app.natural = keep(app.natural, side.natural)
  app.notes = keep(app.notes, side.notes)

  app.savedAt = Date.now()
  app.status = dirtyState() ? "dirty" : "saved"
}

async function resolveConflict(result) {
  app.status = "conflict"
  app.paused = true
  const choice = await ask({ kind: "conflict", message: result.message, conflicts: result.conflicts })
  if (choice === "overwrite") {
    app.paused = false
    await run({ force: true })
    return
  }
  if (choice === "reload") {
    await reload()
    toast("Reloaded from disk. Your unsaved changes were discarded.")
  }
}

/**
 * Turns autosave on, and the rebuild and connection listeners.
 */
function watch() {
  $effect.root(() => {
    $effect(() => {
      const dirty = dirtyState()
      document.documentElement.dataset.vowelDirty = String(dirty)
      if (!dirty) return
      if (app.status === "saved") app.status = "dirty"
      if (app.paused || !app.connected) return
      const timer = setTimeout(() => save(), 900)
      return () => clearTimeout(timer)
    })
  })

  onConnection(connected => {
    app.connected = connected
    if (!connected) app.status = "offline"
  })

  window.addEventListener("beforeunload", event => {
    if (!dirtyState()) return
    save()
    event.preventDefault()
  })

  onPageTarget(next => refreshRendered(next))
}

/** SHA-1 of a string, as the server's hashOf. */
async function sha1(text) {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("")
}

/**
 * A rebuild of this page arrived (socket.js left <main> alone): show
 * embeds as the page now renders them, and the contents, footnotes and
 * backlinks as they now are. A rebuild that came from an edit on disk
 * is taken in if nothing here is unsaved, and warned about if it is.
 * @param {Document} next
 */
async function refreshRendered(next) {
  const session = app.session
  if (!session) return
  const content = next.getElementById("content")
  if (content) built = content
  collectInternalLinks(content)
  const nodes = session.doc.nodes
  const top = nodes[session.doc.document_id].body.nodes
  const matched = align(top.map(id => ({ plain: plainOf(id, nodes), type: MDAST_TYPE[nodes[id].type] })), renderedBlocks(content))
  top.forEach((id, index) => {
    const element = matched[index]
    const type = nodes[id].type
    if (!element) return
    if (type === "raw" || type === "embed" || (type === "image" && element.querySelector("picture, img"))) rendered.set(id, element.outerHTML)
    if (type === "code_block") renderDiagram(id, element)
  })

  const live = document.querySelector("main")
  const pushed = next.querySelector("main")
  for (const selector of [":scope > nav[aria-label=Contents]", ":scope > nav[aria-label=Breadcrumbs]", ":scope > section#backlinks", ":scope > section#interactions"]) {
    const fresh = pushed?.querySelector(selector)
    const current = live?.querySelector(selector)
    if (fresh && current) current.replaceWith(document.importNode(fresh, true))
  }
  const footnotes = content?.querySelector(":scope > section[aria-label=Footnotes]")
  const liveFootnotes = document.querySelector("main > section[aria-label=Footnotes]")
  if (footnotes && liveFootnotes) liveFootnotes.replaceWith(document.importNode(footnotes, true))
  else if (footnotes) placement.footnotes?.after(document.importNode(footnotes, true))
  else liveFootnotes?.remove()

  const markdown = getSource().markdown
  if (typeof markdown !== "string" || saving.promise) return
  const hash = await sha1(markdown)
  if (hash === app.hash) return
  if (dirtyState()) {
    toast("This file changed on disk. Your edits will be merged into it when they save.", "warning")
    return
  }
  const opened = await command("editor-open", { path: app.path })
  if (opened.missing || opened.hash === app.hash) return
  applyOpened(opened, content)
  toast("Updated with changes made on disk.")
}

/**
 * Uploads files dropped or pasted into the page, beside the page's own
 * file, and inserts each as an image after the caret's block.
 * @param {Blob[]} files
 */
/**
 * Switches between reading and editing: saves what is unsaved, then
 * loads the page again in the other mode, where it was scrolled to.
 * @param {"read" | "edit"} mode
 */
export async function setMode(mode) {
  if (mode === app.mode) return
  await save().catch(() => {})
  localStorage.setItem(MODE_KEY, mode)
  sessionStorage.setItem("vowel-scroll", String(window.scrollY))
  location.reload()
}

export async function uploadImages(files) {
  const session = app.session
  if (!session) return
  const images = files.filter(file => file.type.startsWith("image/"))
  if (images.length < files.length) toast("Only images can be dropped into a page.", "warning")
  for (const file of images) {
    const name = file.name || `image.${file.type.split("/")[1] || "png"}`
    const data = await toBase64(file)
    let result
    try {
      result = await command("editor-upload", { folder: pageFolder(), name, data })
    } catch (error) {
      toast(`Couldn't upload ${name}: ${error.message}`, "error")
      continue
    }
    const id = generateId()
    const arrayPath = [session.doc.document_id, "body"]
    const index = topIndex(session.selection) ?? session.get(arrayPath).nodes.length - 1
    const tr = session.tr
    insertBlocks(tr, arrayPath, index, { [id]: { id, type: "image", url: result.name, alt: "", caption: "" } }, [id])
    caretAt(tr, null, 0, [...arrayPath, index + 1])
    session.apply(tr)
    rendered.set(id, `<img src="${URL.createObjectURL(file)}" alt="">`)
  }
}

/** @param {Blob} file */
export function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "")
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
