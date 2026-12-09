// Shared encoding for directive parameters carried in class attributes.
//
// The generated HTML is the source of truth for the editor, so a directive
// that expanded into a subtree (a glob list, a reference card) has to be
// reconstructible from attributes that are visible and worth styling - not
// from the original markdown stamped into a data attribute.
//
// This module is imported by both plugins/html/index.js (node, emit side)
// and the browser bundle (ingest side), so it must stay free of node
// builtins.

// Class names follow one rule (per Sam): `_` joins Vowel's namespace to
// what the author supplied (`folder_blog`, `count_5`, `tag_design`), and
// `-` joins the words of Vowel's own names. A folder is spelled the same
// way everywhere - a <body>, a card, a nav's <ul> and a listing - by
// folderClasses: its segments joined with `_`, and `_` or a space inside
// a segment turned into `-`. That isn't reversible, so the editor reads
// `my_notes` back as `my-notes`; the published path of such a folder is
// rare, and the editor is not part of 1.0.

/**
 * A folder's segment as a class spells it.
 * @param {string} segment
 */
export function classSegment(segment) {
  return segment.replace(/[_\s]+/g, "-")
}

/**
 * Cumulative classes for a folder, so a stylesheet can target any level:
 * "a/b/c" -> ["folder_a", "folder_a_b", "folder_a_b_c"]; the root has none.
 * @param {string | string[]} folder - a path, or its segments
 */
export function folderClasses(folder) {
  const segments = (Array.isArray(folder) ? folder : folder.split(/[\\/]/)).filter(Boolean).map(classSegment)
  return segments.map((_, index) => `folder_${segments.slice(0, index + 1).join("_")}`)
}

/**
 * The folder a listing's classes name: its deepest `folder_` class, as a
 * path, or "" for the root's.
 * @param {string[]} classList
 */
export function folderFromClasses(classList) {
  const deepest = classList
    .filter(name => name.startsWith("folder_"))
    .reduce((longest, name) => name.length > longest.length ? name : longest, "")
  return deepest ? deepest.slice("folder_".length).split("_").join("/") : ""
}

// Values become part of a class token, so anything that would need CSS
// escaping is rejected rather than emitted. The caller decides whether to
// warn or drop the parameter.
/** @param {string} value */
/**
 * The property a board's columns are, when its listing names none: an
 * author's own word, as Vowel's `status` is not (per Sam, Dec 9: a card
 * dragged out of `published` unpublished its page).
 */
export const DEFAULT_COLUMN = "stage"

export function valueIsSafe(value) {
  return /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(String(value))
}

/**
 * A listing's classes: `listing`, its folder's classes, then one token
 * per parameter - `recursive`, `count_5`, `tag_design`, `view_table`,
 * `column_stage` and one `columns_<value>` per listed column, in order (a
 * board's), one `property_<name>` per property in order (class order is document
 * order, so the list round-trips without a separator a property name
 * could contain), `content_true`, `ordering_chronological` and
 * `reverse_true`.
 * @param {{folder: string, recursive?: boolean, count?: number|string|null, tag?: string|null, view?: string|null, properties?: string[], content?: boolean}} params
 */
export function globClasses({ folder, recursive, count, tag, view, column, columns = [], properties = [], content, ordering, reverse, position = null }) {
  const recursiveClass = recursive ? ["recursive"] : []
  const countClass = count ? [`count_${count}`] : []
  const tagClass = tag && valueIsSafe(tag) ? [`tag_${tag}`] : []
  const viewClass = view && valueIsSafe(view) ? [`view_${view}`] : []
  const columnClass = column && valueIsSafe(column) ? [`column_${column}`] : []
  const columnsClasses = columns.filter(valueIsSafe).map(value => `columns_${value}`)
  const propertyClasses = properties.filter(valueIsSafe).map(name => `property_${name}`)
  const contentClass = content ? ["content_true"] : []
  const orderingClass = ordering && valueIsSafe(ordering) ? [`ordering_${ordering}`] : []
  const reverseClass = reverse ? ["reverse_true"] : []
  const positionClass = position && valueIsSafe(position) ? [`position_${position}`] : []
  return ["listing", ...folderClasses(folder), ...recursiveClass, ...countClass, ...tagClass, ...viewClass, ...columnClass, ...columnsClasses, ...propertyClasses, ...contentClass, ...orderingClass, ...reverseClass, ...positionClass]
}

/**
 * Inverse of globClasses, or null for an element that isn't a listing.
 * @param {string[]} classList
 */
export function globParams(classList) {
  if (!classList.includes("listing")) return null
  const valueOf = (prefix) => classList.find(name => name.startsWith(prefix))?.slice(prefix.length) ?? null
  const properties = classList
    .filter(name => name.startsWith("property_"))
    .map(name => name.slice("property_".length))

  return {
    folder: folderFromClasses(classList),
    recursive: classList.includes("recursive"),
    count: valueOf("count_"),
    tag: valueOf("tag_"),
    view: valueOf("view_"),
    column: valueOf("column_"),
    columns: classList.filter(name => name.startsWith("columns_")).map(name => name.slice("columns_".length)),
    properties,
    content: classList.includes("content_true"),
    ordering: valueOf("ordering_"),
    reverse: classList.includes("reverse_true"),
    position: valueOf("position_")
  }
}

/**
 * Rebuilds the markdown directive a glob list expanded from.
 * @param {{folder: string, recursive: boolean, count?: string|null, tag?: string|null, view?: string|null, properties?: string[], content?: boolean}} params
 */
export function globDirective({ folder, recursive, count, tag, view = null, column = null, columns = [], properties = [], content = false, ordering = null, reverse = false, position = null }) {
  // Built with the URL constructor and searchParams, not by hand - the
  // convention for anything url-shaped. `thismessage://` is a base that
  // parses without a real domain (RFC 2557); only the pathname and search
  // are taken back out.
  const url = new URL("/" + [folder, recursive ? "**" : "*"].filter(Boolean).join("/"), "thismessage://")
  if (count) url.searchParams.set("count", count)
  if (tag) url.searchParams.set("tag", tag)
  if (view) url.searchParams.set("view", view)
  // A board's columns are its pages' stages unless it says otherwise.
  if (column && column !== DEFAULT_COLUMN) url.searchParams.set("column", column)
  if (columns.length) url.searchParams.set("columns", columns.join(","))
  if (properties.length) url.searchParams.set("properties", properties.join(","))
  if (content) url.searchParams.set("content", "true")
  if (ordering) url.searchParams.set("ordering", ordering)
  if (reverse) url.searchParams.set("reverse", "true")
  if (position) url.searchParams.set("position", position)
  return decodeURIComponent(url.pathname + url.search)
}

/**
 * An alert's heading when the author gave it no title: its type in
 * sentence case, `[!NOTE]` → "Note", `[!my-card]` → "My card". Here so
 * the html plugin (which writes it) and the editor (which leaves it out
 * on save) agree.
 * @param {string} type - lowercase
 */
export function alertLabel(type) {
  const spaced = type.replace(/[-_]+/g, " ")
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}
