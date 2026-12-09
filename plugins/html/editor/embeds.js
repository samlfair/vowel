// A listing's line (`/blog/*?view=table&count=5`), read into its
// settings and written back, for the listing's settings dialog and its
// view switcher. The parameters are the html plugin's directive's
// (writeRules.js); one the dialog doesn't know is kept as written.

import { DEFAULT_COLUMN } from "./directives.js"

export const VIEWS = [
  { id: "", label: "Cards" },
  { id: "table", label: "Table" },
  { id: "kanban", label: "Board" }
]

export const ORDERINGS = [
  { id: "", label: "Position, then date" },
  { id: "chronological", label: "Date" },
  { id: "alphabetical", label: "Title" }
]

/**
 * @param {string} line
 */
export function readListing(line) {
  const [pages, search = ""] = line.trim().split(/\?(.*)/s)
  const params = new URLSearchParams(search)
  const flag = (name) => params.has(name) && !/^(false|0|no|off)$/i.test(params.get(name) ?? "")
  return {
    pages,
    view: params.get("view") ?? "",
    column: params.get("column") ?? "",
    columns: params.get("columns") ?? "",
    properties: params.get("properties") ?? "",
    count: params.get("count") ?? "",
    tag: params.get("tag") ?? "",
    ordering: params.get("ordering") ?? "",
    position: params.get("position") ?? "",
    reverse: flag("reverse"),
    content: flag("content"),
    // In the order written, so an unknown parameter keeps its place.
    rest: [...params].filter(([name]) => !KNOWN.has(name))
  }
}

const KNOWN = new Set(["view", "column", "columns", "properties", "count", "tag", "ordering", "position", "reverse", "content"])

/**
 * A listing's settings as its line. An empty setting is left out, and
 * so is a board's column when it is the default, stage.
 * @param {ReturnType<typeof readListing>} listing
 */
export function writeListing(listing) {
  const entries = [
    ["view", listing.view],
    // Kept in any view, so switching to a table and back keeps a board's columns.
    ["column", listing.column && listing.column !== DEFAULT_COLUMN ? listing.column : ""],
    ["columns", (listing.columns ?? "").split(",").map(value => value.trim()).filter(Boolean).join(",")],
    ["properties", listing.properties.replace(/\s+/g, "")],
    ["count", String(listing.count ?? "").trim()],
    ["tag", listing.tag.trim().replace(/^#/, "")],
    ["ordering", listing.ordering],
    ["position", (listing.position ?? "").trim()],
    ["reverse", listing.reverse ? "true" : ""],
    ["content", listing.content ? "true" : ""],
    ...listing.rest
  ].filter(([, value]) => value)
  const search = entries.map(([name, value]) => `${name}=${value}`).join("&")
  return `${listing.pages.trim() || "./*"}${search ? `?${search}` : ""}`
}
