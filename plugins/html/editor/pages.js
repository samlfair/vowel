// Page-level actions: a new page or folder, deleting a page (marking it
// deleted, with an undo), and editing the page's whole source.

import { command } from "./socket.js"
import { ask, toast } from "./store.svelte.js"
import { app, save, dirtyState, reload } from "./app.svelte.js"

const DELETED = "vowel-editor-deleted"

/**
 * Waits for a url to be served - a new page is built a moment after its
 * file is written - then goes to it.
 * @param {string} url
 */
export async function goWhenBuilt(url) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const response = await fetch(url, { method: "HEAD", cache: "no-store" }).catch(() => null)
    if (response?.ok) break
    await new Promise(resolve => setTimeout(resolve, 150))
  }
  if (dirtyState()) await save()
  location.href = url
}

/**
 * Asks for a new page's title, kind and location, and creates it: in
 * the folder of the page or nav entry it was asked from, unless another
 * is chosen. A name that is taken is said so in the dialog, which stays
 * open; a deleted page by that name can be restored from it.
 * @param {{parentURL?: string, kind?: "page" | "folder"}} [where]
 */
export async function newPage(where = {}) {
  const listed = await command("editor-folders", where.parentURL ? { parentURL: where.parentURL } : {}).catch(() => ({ folders: [] }))
  const start = listed.parent ?? currentFolder()
  const existing = listed.folders.map(folder => folder.path)
  // A page's subpage folder that doesn't exist yet is made with the page.
  const folders = existing.includes(start) ? existing : [...existing, start].sort()
  const state = { titleValue: "", pageKind: where.kind ?? "page", folder: start, error: null, restorable: null }
  for (;;) {
    const answer = await ask({ ...state, kind: "newPage", folders, newFolders: folders.filter(folder => !existing.includes(folder)) })
    if (!answer) return
    Object.assign(state, { titleValue: answer.title, pageKind: answer.kind, folder: answer.folder, error: null, restorable: null })
    if (answer.restore) {
      const restored = await command("editor-restore", { path: answer.restore })
      toast("Restored the page.")
      return goWhenBuilt(restored.url)
    }
    const result = await command("editor-create", { folder: answer.folder, title: answer.title, kind: answer.kind }).catch(error => ({ error: "failed", message: error.message }))
    if (!result.error) {
      toast(`Created ${result.path}.`)
      return goWhenBuilt(result.url)
    }
    state.error = result.message
    state.restorable = result.deleted ? result.path : null
  }
}

/**
 * Follows a wikilink or a hashtag (⌘-click). A wikilink to a page that
 * doesn't exist yet offers to make it beside this one, titled as the
 * link names it, as Obsidian does.
 * @param {HTMLElement} element - `.vowel-wikilink` or `.vowel-hashtag`
 */
export async function openInternal(element) {
  const href = element.dataset.href
  if (href) {
    if (dirtyState()) await save()
    location.href = href
    return
  }
  const title = (element.dataset.target ?? "").split("#")[0].split("/").at(-1).trim()
  if (!title) return
  const yes = await ask({ kind: "confirm", title: `Create “${title}”?`, message: `No page is called ${title} yet. Make one in ${currentFolder() || "the site's root"}, and go to it?`, confirm: "Create page" })
  if (!yes) return
  const result = await command("editor-create", { folder: currentFolder(), title }).catch(error => ({ error: "failed", message: error.message }))
  if (result.error) {
    toast(result.message, "error")
    return
  }
  return goWhenBuilt(result.url)
}

/** The page's folder, for a new page beside it. */
export function currentFolder() {
  const path = app.path ?? ""
  return path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ""
}

/** Deletes the page: `status: deleted` in its frontmatter, then away to its parent. */
export async function deletePage() {
  if (!app.path) return
  const title = app.title.value || app.path
  const confirmed = await ask({
    kind: "confirm",
    title: `Delete “${title}”?`,
    message: "The page leaves the site. Its file stays, marked status: deleted, so it can be restored.",
    confirm: "Delete",
    danger: true
  })
  if (!confirmed) return
  if (dirtyState()) await save()
  const first = await command("editor-delete", { path: app.path })
  const result = first.warning
    ? (await ask({ kind: "confirm", title: "Delete anyway?", message: first.message, confirm: "Delete", danger: true })) ? await command("editor-delete", { path: app.path, force: true }) : null
    : first
  if (!result) return
  if (result.error) {
    toast(result.message, "error")
    return
  }
  sessionStorage.setItem(DELETED, JSON.stringify({ path: app.path, title, url: location.pathname }))
  const crumbs = [...document.querySelectorAll("main > nav[aria-label=Breadcrumbs] a[href]")]
  const parent = crumbs.at(-2)?.getAttribute("href") ?? "/"
  location.href = parent
}

/** After a delete, the page it went to offers to undo it. */
export function offerUndo() {
  const stored = sessionStorage.getItem(DELETED)
  if (!stored) return
  sessionStorage.removeItem(DELETED)
  const { path, title, url } = JSON.parse(stored)
  toast(`Deleted “${title}”.`, "info", {
    label: "Undo",
    run: async () => {
      await command("editor-restore", { path })
      goWhenBuilt(url)
    }
  })
}

/** The page's whole file, as markdown, for what the blocks can't reach. */
export async function editSource() {
  if (!app.path) return
  if (dirtyState()) await save()
  const opened = await command("editor-open", { path: app.path })
  if (opened.missing) return
  const text = await ask({ kind: "markdown", title: app.path, value: opened.text, wide: true })
  if (text === null || text === undefined || text === opened.text) return
  const result = await command("editor-replace", { path: app.path, hash: opened.hash, text })
  if (result.error === "conflict") {
    const overwrite = await ask({ kind: "confirm", title: "The file changed", message: `${result.message} Write yours over it?`, confirm: "Overwrite", danger: true })
    if (!overwrite) return
    await command("editor-replace", { path: app.path, hash: null, text, force: true })
  }
  await reload()
  toast("Saved the page's source.")
}
