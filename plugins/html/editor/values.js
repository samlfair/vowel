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
