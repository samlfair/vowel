// A page's notes, as the notes panel (Notes.svelte) edits them: each a
// footnote's definition (`[^label]: text`, its later lines indented) or
// a link reference's (`[label]: url "title"`), the definition a
// reference-style link (`[text][label]`) points to.

import { app } from "./app.svelte.js"

const FOOTNOTE = /^\[\^([^\]]+)\]:[ \t]?/
const REFERENCE = /^\[([^\]]+)\]:[ \t]?/

/**
 * A note's kind, its label and its text, without the label and the
 * indentation of its later lines.
 * @param {string} markdown
 * @returns {{kind: "footnote" | "link", label: string, body: string}}
 */
export function noteParts(markdown) {
  const footnote = markdown.match(FOOTNOTE)
  const match = footnote ?? markdown.match(REFERENCE)
  if (!match) return { kind: "link", label: "", body: markdown }
  const body = markdown.slice(match[0].length).replace(/\n {4}/g, "\n")
  return { kind: footnote ? "footnote" : "link", label: match[1], body }
}

/**
 * A note's markdown from its parts: a footnote's later lines indented,
 * so they stay in it.
 * @param {{kind: "footnote" | "link", label: string}} parts
 * @param {string} body
 */
export function noteMarkdown({ kind, label }, body) {
  if (kind === "footnote") return `[^${label}]: ${body.replace(/\n/g, "\n    ")}`
  return `[${label}]: ${body}`
}

/** The page's footnotes, by label, as they stand. */
export function footnotes() {
  return app.notes
    .filter(note => !note.deleted)
    .map(note => noteParts(note.markdown))
    .filter(parts => parts.kind === "footnote")
}

/**
 * Adds a footnote's definition, saved at the end of the file.
 * @param {string} label
 */
export function addFootnote(label) {
  app.notes = [...app.notes, { key: null, id: crypto.randomUUID(), text: "", markdown: `[^${label}]: `, added: true }]
}
