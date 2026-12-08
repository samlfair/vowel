// Which of a page's frontmatter keys the page shows, and which instruct
// the build: the first are edited in place (Properties.svelte), the
// second in Settings → Page. The rule is genericKeys()'s in
// plugins/html/index.js, with the keys and statuses Vowel reads sent by
// editor-open.

import { app } from "./app.svelte.js"

/** Keys Vowel reads that the page shows in elements of their own. */
export const SHOWN_KEYS = ["slogan", "date", "image", "description", "tags"]

/** Shown with another key, and edited with it: an image's alt text. */
const COMPANIONS = ["image_alt"]

/** @param {string} key */
export function isShown(key) {
  if (key === "title" || COMPANIONS.includes(key)) return false
  if (SHOWN_KEYS.includes(key)) return true
  if (key === "status") {
    const status = key in app.data ? app.data.status : app.edits.set.status
    return !app.statuses.includes(status)
  }
  return !app.expected.includes(key)
}

/** @param {string} key */
export const isOption = (key) => key !== "title" && !COMPANIONS.includes(key) && !isShown(key)
