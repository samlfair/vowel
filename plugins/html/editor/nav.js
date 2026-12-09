// "New page" in the site's menus. The navs are the build's, replaced on
// every rebuild, so this listens on the document.
//
// In the global nav, after Notion (per Sam, Dec 9): over an entry, or
// with focus in it, a "+" shows at the end of its row, over the row, so
// nothing moves. It makes a page inside that entry: in a folder's
// folder, or as a page's subpage (the folder beside its file).
//
// In the local nav, a row of links, a "+" at the end of the row makes a
// page in the folder the row shows. It is a link like the row's own, so
// each layout and theme places it as it does them.
//
// Either goes as soon as the pointer or focus leaves.

import { newPage } from "./pages.js"
import { ICONS } from "./icons.js"

const GLOBAL_ENTRY = "#nav-global li:not(.more, .vowel-nav-insert, [aria-label='Social links'] li)"
const LOCAL_LIST = "#nav-local ul:not([aria-label='Social links'])"

/** A nav link's page url: `/blog.html` is `/blog`. */
function pageURL(href) {
  const url = new URL(href, location.href).pathname.replace(/\.html$/, "").replace(/\/$/, "")
  return url || "/"
}

/** The url of a nav link's folder: `/blog/post` and `/blog.html` are in `/blog`, `/about` in `/`. */
function folderURL(href) {
  const url = pageURL(href)
  return url.slice(0, url.lastIndexOf("/")) || "/"
}

/** The folder a local nav list shows: its pages' folder. */
function listFolder(list) {
  const link = list.querySelector(":scope > li:not(.more, .vowel-nav-insert) > a[href^='/']")
  if (!link) return null
  const url = folderURL(link.getAttribute("href"))
  return { url, label: url === "/" ? "the site's root" : url.split("/").at(-1) }
}

/** A link that asks for a new page inside `parentURL`, called `label`. */
function addLink(parentURL, label, content) {
  const link = document.createElement("a")
  link.href = "#"
  link.setAttribute("role", "button")
  link.title = `A new page in ${label}`
  link.setAttribute("aria-label", `New page in ${label}`)
  link.innerHTML = content
  link.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    remove()
    newPage({ kind: "page", parentURL })
  })
  return link
}

/** The "+" over a global nav entry's row: as tall as its link, at the row's end. */
function entryButton(entry) {
  const link = entry.querySelector(":scope > a[href]")
  if (!link) return null
  const button = addLink(pageURL(link.getAttribute("href")), link.textContent.trim(), ICONS.plus)
  button.className = "vowel-nav-add"
  button.dataset.vowelClient = ""
  const row = link.getBoundingClientRect()
  const box = entry.getBoundingClientRect()
  button.style.insetBlockStart = `${row.top - box.top - entry.clientTop}px`
  button.style.blockSize = `${row.height}px`
  return button
}

/** The "+" at the end of a local nav list, as one of its entries. */
function listRow(list) {
  const folder = listFolder(list)
  if (!folder) return null
  const row = document.createElement("li")
  row.className = "vowel-nav-insert"
  row.dataset.vowelClient = ""
  row.append(addLink(folder.url, folder.label, ICONS.filePlus))
  return row
}

let current = null

function remove() {
  current?.element.remove()
  current = null
}

/** Shows the "+" for the entry or list an event is in, and removes it once it is in neither. */
function show(event) {
  const target = event.target instanceof Element ? event.target : null
  if (target?.closest(".vowel-nav-add, .vowel-nav-insert")) return
  const entry = target?.closest(GLOBAL_ENTRY)
  const list = entry ? null : target?.closest(LOCAL_LIST)
  const owner = entry ?? list
  if (current?.owner === owner) return
  remove()
  if (!owner) return
  const element = entry ? entryButton(entry) : listRow(list)
  if (!element) return
  owner.append(element)
  current = { owner, element }
}

export default function injectNavTools() {
  document.addEventListener("pointerover", show)
  document.addEventListener("focusin", show)
  document.documentElement.addEventListener("pointerleave", remove)
}
