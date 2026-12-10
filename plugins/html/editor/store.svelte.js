// State the editor's components share. Svelte runes, so a component
// that reads it re-renders when it changes.

import { SvelteMap } from "svelte/reactivity"

// How the page renders a block that the editor shows as the page does
// rather than as text: a raw block, an image. By Svedit node id. Kept
// apart from the document so a rebuild refreshing it is never an edit.
export const rendered = new SvelteMap()

// One modal at a time: {kind, ...} or null (Dialogs.svelte). `typing`
// is whether focus is in the page's text (Editor.svelte), which a
// block's bar needs: Svedit keeps its selection when focus leaves.
export const ui = $state({ dialog: null, toast: null, typing: false })

/**
 * Shows a modal and resolves with what it returns.
 * @param {object} dialog
 * @returns {Promise<any>}
 */
export function ask(dialog) {
  return new Promise(resolve => {
    ui.dialog = { ...dialog, resolve: (value) => { ui.dialog = null; resolve(value) } }
  })
}

/**
 * A short message at the bottom of the screen (Dialogs.svelte), read
 * out by a screen reader. It goes after a while, but not while focus is
 * in it, on its action or its Dismiss.
 */
export function toast(message, tone = "info", action = null) {
  const id = Symbol()
  ui.toast = { id, message, tone, action }
  document.ariaNotify?.(action ? `${message} Actions available.` : message)
  const later = () => {
    if (ui.toast?.id !== id) return
    if (document.activeElement?.closest(".vowel-toast")) return setTimeout(later, 2000)
    ui.toast = null
  }
  setTimeout(later, tone === "error" || action ? 8000 : 3500)
}

// Where the page's wikilinks and hashtags go, as the build resolved
// them: read from the rendered page (its `a.wikilink[data-note]` and
// `a.hashtag`) when it opens and after each rebuild. A wikilink typed
// since has no href until the next build resolves it.
export const internalLinks = new SvelteMap()

/**
 * Reads the resolved wikilinks and hashtags from rendered content.
 * @param {ParentNode | null} root
 */
export function collectInternalLinks(root) {
  if (!root) return
  for (const link of root.querySelectorAll("a.wikilink[data-note][href]")) {
    const note = link.dataset.note.trim().toLowerCase()
    const section = link.dataset.section ? `#${link.dataset.section.trim().toLowerCase()}` : ""
    const href = link.getAttribute("href")
    internalLinks.set(`note:${note}${section}`, href)
    if (!internalLinks.has(`note:${note}`)) internalLinks.set(`note:${note}`, href.split("#")[0])
  }
  for (const link of root.querySelectorAll("a.hashtag[href]")) internalLinks.set(`tag:${link.textContent.trim().toLowerCase()}`, link.getAttribute("href"))
}

/** A wikilink's url, or null while it is unresolved. @param {string} target */
export function hrefOfNote(target) {
  const key = (target ?? "").trim().toLowerCase()
  return internalLinks.get(`note:${key}`) ?? internalLinks.get(`note:${key.split("#")[0]}`) ?? null
}

/** A hashtag's tag page. @param {string} tag - with its `#` */
export function hrefOfTag(tag) {
  const name = (tag ?? "").replace(/^#/, "").toLowerCase()
  return internalLinks.get(`tag:#${name}`) ?? internalLinks.get(`tag:${name}`) ?? `/tags/${name}`
}
