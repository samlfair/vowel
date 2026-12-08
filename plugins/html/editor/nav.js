// "New page" in the site's menus. Over an entry in either nav, a
// "New page" entry appears after it, between it and the next, so it is
// plain where the page goes: beside that entry, in its folder (sorting
// may place it elsewhere once it is built). It moves the entries after
// it down as it comes and goes. The navs are the build's, replaced on
// every rebuild, so this listens on the document rather than on them.

import { newPage } from "./pages.js"
import { ICONS } from "./icons.js"

const ENTRY = ":is(#nav-global, #nav-local) li:not(.vowel-nav-insert, .more, [aria-label='Social links'] li)"

/** The url of a nav link's folder: `/blog/post` and `/blog.html` are in `/blog` and `/`. */
function folderURL(href) {
  const url = new URL(href, location.href).pathname.replace(/\.html$/, "").replace(/\/$/, "")
  return url.slice(0, url.lastIndexOf("/")) || "/"
}

/** The label of the folder an entry is in: the entry that holds its list, else the site. */
function folderLabel(entry) {
  const parent = entry.parentElement?.closest("li")
  const link = parent?.querySelector(":scope > a")
  return link?.textContent.trim() || "the site's root"
}

function insertRow(entry) {
  const link = entry.querySelector(":scope > a[href]")
  const href = link?.getAttribute("href")
  if (!href?.startsWith("/")) return null
  const row = document.createElement("li")
  row.className = "vowel-nav-insert"
  row.dataset.vowelClient = ""
  const button = document.createElement("button")
  button.type = "button"
  const label = folderLabel(entry)
  button.title = `A new page in ${label}`
  button.innerHTML = `${ICONS.plus}<span>New page</span>`
  button.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    remove()
    const parentURL = folderURL(href)
    newPage(parentURL === "/" ? { kind: "page" } : { kind: "page", parentURL, parentLabel: label })
  })
  row.append(button)
  return row
}

let current = null
let hideTimer = null

function remove() {
  current?.row.remove()
  current = null
}

function onpointerover(event) {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return
  if (target.closest(".vowel-nav-insert")) {
    clearTimeout(hideTimer)
    return
  }
  const entry = target.closest(ENTRY)
  if (!entry) {
    clearTimeout(hideTimer)
    if (current) hideTimer = setTimeout(remove, 250)
    return
  }
  clearTimeout(hideTimer)
  if (current?.entry === entry) return
  remove()
  const row = insertRow(entry)
  if (!row) return
  entry.after(row)
  current = { entry, row }
}

export default function injectNavTools() {
  document.addEventListener("pointerover", onpointerover)
}
