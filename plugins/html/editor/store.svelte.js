// State the editor's components share. Svelte runes, so a component
// that reads it re-renders when it changes.

import { SvelteMap } from "svelte/reactivity"

// How the page renders a block that the editor shows as the page does
// rather than as text: a raw block, an image. By Svedit node id. Kept
// apart from the document so a rebuild refreshing it is never an edit.
export const rendered = new SvelteMap()

// One modal at a time: {kind, ...} or null (Dialogs.svelte).
export const ui = $state({ dialog: null, toast: null })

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

/** A short message at the bottom of the screen. */
export function toast(message, tone = "info", action = null) {
  const id = Symbol()
  ui.toast = { id, message, tone, action }
  setTimeout(() => {
    if (ui.toast?.id === id) ui.toast = null
  }, tone === "error" || action ? 8000 : 3500)
}
