// What a frontmatter value is, and so how the editor shows and edits it.

/**
 * @param {unknown} value
 * @param {string} [key] - a key named like a date is one
 * @returns {"boolean" | "number" | "list" | "objects" | "object" | "date" | "long" | "text"}
 */
export function kindOf(value, key = "") {
  if (typeof value === "boolean") return "boolean"
  if (typeof value === "number") return "number"
  if (Array.isArray(value)) return value.some(item => item && typeof item === "object") ? "objects" : "list"
  if (value && typeof value === "object") return "object"
  if (/date$|^date|_at$/.test(key) || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value))) return "date"
  if (typeof value === "string" && (value.length > 60 || value.includes("\n"))) return "long"
  return "text"
}

/** Each kind's icon (icons.js). */
export const KIND_ICONS = {
  text: "text",
  long: "long",
  number: "number",
  date: "date",
  boolean: "boolean",
  select: "select",
  list: "list",
  tags: "list",
  object: "object",
  objects: "objects",
  theme: "object",
  color: "color",
  range: "slider"
}

/**
 * A property's icon: its kind's, but a tag for `tag` and `tags`.
 * @param {string} key
 * @param {string} kind
 */
export const iconFor = (key, kind) => ["tag", "tags"].includes(key) ? "tag" : KIND_ICONS[kind] ?? "text"

/**
 * Whether a value is nothing: written, it would be an empty key.
 * @param {unknown} value
 */
export function isEmpty(value) {
  if (value === null || value === undefined || value === "") return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === "object") return Object.keys(value).length === 0
  return false
}

/** An empty value of a kind, for a new property. */
export const EMPTY = {
  text: () => "",
  long: () => "",
  date: () => new Date().toISOString().slice(0, 10),
  boolean: () => true,
  number: () => 0,
  list: () => [],
  tags: () => [],
  object: () => ({}),
  objects: () => [],
  select: () => ""
}

/**
 * What text typed for a value of no known kind means, as YAML would
 * read it: `true` and `false` are booleans and a plain number is a
 * number. A number with a leading zero (`007`) stays text, as a code
 * or a version would want.
 * @param {string} text
 */
export function inferScalar(text) {
  const trimmed = text.trim()
  if (trimmed === "true") return true
  if (trimmed === "false") return false
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  return text
}
