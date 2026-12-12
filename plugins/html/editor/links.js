import { command, onSiteChange } from "./socket.js"

// What the link picker shows, and in what order (Picker.svelte). The
// list itself is the build's (plugins/editor/links.js); this asks for
// it, keeps it until the site changes, and ranks it against what has
// been typed.

/** One list per trigger, and one set of headings per page, each as a
 * promise, so two openings or two keystrokes share one ask. */
const lists = new Map()
const pageHeadings = new Map()

// A build is the only thing that can change either answer, and the
// socket says when one happened (socket.js). Asking on every opening
// of the picker was about 100 KB a time on a thousand-page site.
onSiteChange(() => {
  lists.clear()
  pageHeadings.clear()
})

/**
 * What a page may link to, for one trigger: `wikilink`, `url` or
 * `path`. The page is the caller's (`app.path`), so this module asks
 * and ranks and knows nothing else. An ask that fails is not
 * remembered, so the next opening tries again.
 * @param {"wikilink" | "url" | "path"} trigger
 * @param {string | undefined} page - the edited page's source path
 * @returns {Promise<Array<{kind: string, file?: string, url?: string, name: string, folder: string}>>}
 */
export function linkList(trigger, page) {
  const key = `${trigger} ${page ?? ""}`
  if (!lists.has(key)) {
    lists.set(key, command("editor-links", { page, for: trigger })
      .then(result => result.links)
      .catch(() => {
        lists.delete(key)
        return []
      }))
  }
  return lists.get(key)
}

/**
 * The headings of one entry's page, for a `#` after it. Asked for
 * once per page, so typing after the `#` costs nothing.
 * @param {any} entry
 * @returns {Promise<Array<{text: string, anchor: string}>>}
 */
export function headingList(entry) {
  const key = entry.file ?? entry.url
  if (!pageHeadings.has(key)) {
    pageHeadings.set(key, command("editor-headings", entry.file ? { file: entry.file } : { url: entry.url })
      .then(result => result.headings)
      .catch(() => {
        pageHeadings.delete(key)
        return []
      }))
  }
  return pageHeadings.get(key)
}

const KIND_ORDER = { page: 0, generated: 1, file: 2 }

/** Everything an entry can be found by, lowercased once per entry. */
const haystack = (entry) => [entry.name, entry.folder, entry.url, entry.file].filter(Boolean).join(" ").toLowerCase()

/**
 * The entries a query matches, best first: a name that starts with it
 * before one that merely contains it, a page before a generated page
 * before a file, then the shortest name, then alphabetically. Vowel's
 * own order everywhere a page is listed is `sortPages`; this is a
 * search, so it ranks by the query first.
 * @param {any[]} entries
 * @param {string} query
 * @param {number} [limit]
 */
export function rankLinks(entries, query, limit = 8) {
  const text = query.trim().toLowerCase()
  const matching = text ? entries.filter(entry => haystack(entry).includes(text)) : entries
  const starts = (entry) => Number(!entry.name.toLowerCase().startsWith(text))
  return [...matching]
    .sort((a, b) => (
      starts(a) - starts(b)
      || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
      || a.name.length - b.name.length
      || a.name.localeCompare(b.name)
    ))
    .slice(0, limit)
}

/**
 * The page a `#` query names, and what follows it: `Guide#ker` after
 * `[[`, `/guide#ker` in the link bar. The page is matched by the name
 * or the url the author typed, else by the best ranked match, so a
 * `#` typed after choosing works either way.
 * @param {any[]} entries
 * @param {string} query
 */
export function sectionOf(entries, query) {
  if (!query.includes("#")) return null
  const [before, ...rest] = query.split("#")
  const typed = before.trim()
  const named = entries.find(entry => entry.url === typed || entry.name.toLowerCase() === typed.toLowerCase())
  const page = named ?? rankLinks(entries, typed, 1)[0]
  return page ? { page, query: rest.join("#") } : null
}

/**
 * One page's headings as the picker's items. A heading is shown by its
 * text, which is what a wikilink names; `anchor` is what a url needs.
 * @param {Array<{text: string, anchor: string}>} headings
 * @param {string} query
 * @param {number} [limit]
 */
export function headingItems(headings, query, limit = 8) {
  const text = query.trim().toLowerCase()
  return headings
    .filter(heading => !text || heading.text.toLowerCase().includes(text))
    .slice(0, limit)
    .map(heading => ({ id: heading.anchor, kind: "generated", name: heading.text, where: "", heading }))
}

/**
 * An entry as the picker shows it: the filename first, its folder
 * beside it (per Sam, Dec 11; titles are a later question). A
 * generated page's name is already its url, so it has nothing to put
 * beside it; a file in the root shows where it is served.
 * @param {any} entry
 */
export function linkItem(entry) {
  const beside = entry.folder || entry.url || ""
  return {
    id: entry.file ?? entry.url,
    kind: entry.kind,
    name: entry.name,
    where: beside === entry.name ? "" : beside,
    entry
  }
}
