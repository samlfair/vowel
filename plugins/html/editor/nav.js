// "New page" in the site's menus. Over a list in either nav, or with
// focus in it, a "New page" entry appears at the end of that list, and
// makes a page in the folder the list shows (sorting may place it
// elsewhere once it is built). It is a link like the list's own, so
// each layout and theme places and styles it as it does them: its text
// lines up with theirs, and its icon hangs before it, where a folder's
// toggle is. In the local nav, a row of links, it is the icon alone. It
// stays while the pointer is in the list, so the entries never move
// under the pointer. The navs are the build's, replaced on every
// rebuild, so this listens on the document.

import { newPage } from "./pages.js"
import { ICONS } from "./icons.js"

const LIST = ":is(#nav-global, #nav-local) ul:not([aria-label='Social links'])"

/** The url of a nav link's folder: `/blog/post` and `/blog.html` are in `/blog`, `/about` in `/`. */
function folderURL(href) {
  const url = new URL(href, location.href).pathname.replace(/\.html$/, "").replace(/\/$/, "")
  return url.slice(0, url.lastIndexOf("/")) || "/"
}

/** The folder a list shows: its pages' folder, named by the entry that holds it. */
function listFolder(list) {
  const link = list.querySelector(":scope > li:not(.more, .vowel-nav-insert) > a[href^='/']")
  if (!link) return null
  const url = folderURL(link.getAttribute("href"))
  const parent = list.parentElement?.closest("li")?.querySelector(":scope > a")
  const label = url === "/" ? "the site's root" : parent?.textContent.trim() || url.split("/").at(-1)
  return { url, label }
}

function insertRow(list) {
  const folder = listFolder(list)
  if (!folder) return null
  const local = Boolean(list.closest("#nav-local"))
  const row = document.createElement("li")
  row.className = "vowel-nav-insert"
  row.dataset.vowelClient = ""
  const link = document.createElement("a")
  link.href = "#"
  link.setAttribute("role", "button")
  link.title = `A new page in ${folder.label}`
  if (local) link.setAttribute("aria-label", `New page in ${folder.label}`)
  link.innerHTML = local ? ICONS.filePlus : `${ICONS.plus}New page`
  link.addEventListener("click", (event) => {
    event.preventDefault()
    event.stopPropagation()
    remove()
    newPage({ kind: "page", parentURL: folder.url })
  })
  row.append(link)
  return row
}

let current = null
let hideTimer = null

function remove() {
  current?.row.remove()
  current = null
}

/** Shows the entry for the list an event is in, and hides it after one leaves. */
function show(event) {
  const target = event.target instanceof Element ? event.target : null
  const list = target?.closest(LIST)
  clearTimeout(hideTimer)
  if (!list) {
    if (current) hideTimer = setTimeout(remove, 300)
    return
  }
  if (current?.list === list) return
  remove()
  const row = insertRow(list)
  if (!row) return
  list.append(row)
  current = { list, row }
}

export default function injectNavTools() {
  document.addEventListener("pointerover", show)
  document.addEventListener("focusin", show)
}
