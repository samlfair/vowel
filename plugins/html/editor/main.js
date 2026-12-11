import { mount } from "svelte"
import openSocket from "./socket.js"
import { getSource } from "./source.js"
import { app, open, placement } from "./app.svelte.js"
import { listen } from "./actions.js"
import { offerUndo } from "./pages.js"
import injectNavTools from "./nav.js"
import { caretAt, textPathIn } from "./transforms.js"
import CHROME_CSS from "./chrome.js"
import Editor from "./Editor.svelte"
import Properties from "./Properties.svelte"
import PageMenu from "./PageMenu.svelte"
import ModeToggle from "./ModeToggle.svelte"
import Dialogs from "./Dialogs.svelte"
import SettingsModal from "./SettingsModal.svelte"
import Reader from "./Reader.svelte"
import { unmount } from "svelte"

// The in-page editor, under `vowel --editor` (experimental; see
// tasks/2-in-progress/editor.md). Without the flag a page gets only the
// live-reload client (live-reload.js).
//
// The page is editable as soon as it loads. The order matters: the
// page's markdown is opened (app.svelte.js) while section#content still
// holds the build's rendering, which shows embeds as the page does;
// then the editor takes its place. The editor's block list is
// section#content (nodes/Page.svelte), so the built section goes, and
// its footnotes follow the editor, after a marker it is mounted before.

openSocket()

const content = document.getElementById("content")

/**
 * A Svelte component in a host element of its own, kept out of the
 * live-reload morph. The host has no box, so a theme's rules for the
 * body's children (padding, a grid's rows) don't make room for it.
 */
function mountHost(Component, props = {}, target = document.body) {
  const host = document.createElement("div")
  host.dataset.vowelClient = ""
  host.style.display = "contents"
  target.append(host)
  return { host, component: mount(Component, { target: host, props }) }
}

let settings = null

function closeSettings() {
  if (!settings) return
  unmount(settings.component)
  settings.host.remove()
  settings = null
}

function openSettings(initial = "page") {
  if (settings) return
  settings = mountHost(SettingsModal, { onclose: closeSettings, initial })
}

/**
 * Puts the caret at the start of the page's first block. Through the
 * session: Svedit draws the DOM selection from its own, and replaces a
 * range set on the DOM directly.
 */
function focusFirstBlock() {
  const session = app.session
  if (!session) return
  const pageId = session.doc.document_id
  const blockPath = [pageId, "body", 0]
  const path = textPathIn(blockPath, session.get(blockPath), id => session.get(id))
  document.querySelector("main .svedit-canvas")?.focus()
  const tr = session.tr
  caretAt(tr, path, 0, blockPath)
  session.apply(tr)
}

/**
 * The title is the page's own <h1>, edited in place: plain text, and
 * Enter goes down into the page.
 * @param {HTMLElement} heading
 */
function editTitle(heading) {
  heading.contentEditable = "plaintext-only"
  heading.spellcheck = true
  heading.dataset.placeholder = "Untitled"
  heading.addEventListener("input", () => {
    app.title.value = heading.textContent.replace(/\s+/g, " ").trim()
  })
  heading.addEventListener("keydown", event => {
    // Enter also confirms a word an input method is composing.
    if (event.key !== "Enter" || event.isComposing) return
    event.preventDefault()
    focusFirstBlock()
  })
}

/**
 * The menubar is a toolbar: one stop for Tab, and the arrow keys, Home
 * and End between its buttons, wrapping at the ends, as `focusgroup`
 * does where the browser has it. A button that does nothing yet is
 * aria-disabled, not disabled, so it keeps its place. Its menus and
 * panels (popovers) have keys of their own.
 * @param {HTMLElement} bar
 */
function roveToolbar(bar) {
  bar.setAttribute("focusgroup", "toolbar wrap")
  if ("focusGroup" in HTMLElement.prototype) return
  const items = () => [...bar.querySelectorAll("button, input[role=switch]")].filter(button => !button.closest("[popover]"))
  let current = null
  const settle = () => {
    const all = items()
    const active = current?.isConnected ? current : all[0]
    for (const item of all) item.tabIndex = item === active ? 0 : -1
  }
  bar.addEventListener("focusin", event => {
    if (!items().includes(event.target)) return
    current = event.target
    settle()
  })
  bar.addEventListener("keydown", event => {
    if (event.target.closest("[popover]") || event.altKey || event.metaKey || event.ctrlKey) return
    const all = items()
    const at = all.indexOf(event.target)
    if (at === -1) return
    const back = getComputedStyle(bar).direction === "rtl" ? "ArrowRight" : "ArrowLeft"
    const next = { [back]: at - 1, [back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"]: at + 1, Home: 0, End: all.length - 1 }
    if (!(event.key in next)) return
    event.preventDefault()
    all[(next[event.key] + all.length) % all.length].focus()
  })
  // The formatting arrives once the editor mounts, and a menu's buttons
  // come and go: each new button starts out of the order.
  new MutationObserver(settle).observe(bar, { childList: true, subtree: true })
  settle()
}

/** Back where the page was when the mode was switched (setMode). */
function restoreScroll() {
  const scroll = sessionStorage.getItem("vowel-scroll")
  sessionStorage.removeItem("vowel-scroll")
  if (scroll) requestAnimationFrame(() => window.scrollTo(0, Number(scroll)))
}

async function start() {
  const style = document.createElement("style")
  style.dataset.vowelClient = ""
  style.textContent = CHROME_CSS
  document.head.append(style)

  listen()
  mountHost(Dialogs)
  // One menubar at the bottom right: the formatting, then the page's
  // own actions. Where the window is narrow it wraps.
  const dock = document.createElement("div")
  dock.className = "vowel-dock vowel-surface"
  dock.setAttribute("role", "toolbar")
  dock.setAttribute("aria-label", "Editor")
  dock.dataset.vowelClient = ""
  document.body.append(dock)
  // Reading or editing (app.svelte.js), at the bar's end. Reading, the
  // bar is the file, whether it is saved, and the switch.
  const reading = app.mode === "read"
  document.documentElement.dataset.vowelMode = app.mode
  mount(PageMenu, { target: dock, props: { onsettings: () => openSettings() } })
  mount(ModeToggle, { target: dock })
  roveToolbar(dock)
  window.addEventListener("vowel-open-settings", event => openSettings(event.detail?.tab))
  offerUndo()

  // Reading, the page stays the build's, and live reload keeps it
  // current: the reader's bar marks a selection through the server
  // (Reader.svelte), and Svedit is never mounted.
  if (reading) {
    app.path = getSource().path
    app.generated = !app.path
    mountHost(Reader)
    restoreScroll()
    return
  }
  injectNavTools()

  const opened = await open().catch(error => {
    console.error("[vowel] the editor couldn't open this page:", error)
    app.status = "error"
    app.message = error.message
    return false
  })
  if (!opened) return

  // The metadata is edited where the page shows it, as <main>'s own
  // children: the slogan before the breadcrumbs, the rest before the
  // contents nav, as the build puts them (a <main> with one is a grid,
  // and what comes after the nav is in its first column), else before
  // the content. The build's own elements are hidden while editing
  // (chrome.js); the image keeps the build's <picture> to show.
  const heading = document.querySelector("main > h1")
  if (heading) editTitle(heading)
  const main = content.parentElement
  const breadcrumbs = main.querySelector(":scope > nav[aria-label=Breadcrumbs]")
  const built = main.querySelector(":scope > :is(picture.fm_image, [itemprop=image], figure:has(>[itemprop=image]))")
  const builtImage = built ? built.outerHTML.replace(/\s(class|itemprop)="[^"]*"/g, "") : ""
  // A property the build drew as a link or a card is shown as drawn
  // until its value is edited.
  const builtLinks = Object.fromEntries([...main.querySelectorAll(":scope > dl[class^=fm_]:not(.fm_tags) > dd:has(a[href])")]
    .map(dd => [dd.parentElement.className.slice(3), dd.innerHTML]))
  mount(Properties, { target: main, anchor: breadcrumbs ?? heading?.nextSibling ?? content, props: { part: "above" } })
  const contents = main.querySelector(":scope > nav[aria-label=Contents]")
  mount(Properties, { target: main, anchor: contents ?? content, props: { part: "below", builtImage, builtLinks } })

  const footnotes = content.querySelector(":scope > section[aria-label=Footnotes]")
  const marker = document.createComment(" the editor ends here ")
  placement.footnotes = marker
  content.replaceWith(marker)
  if (footnotes) marker.after(footnotes)
  mount(Editor, { target: marker.parentNode, anchor: marker })

  // A page with nothing in it yet, as a new page is, is ready to type in.
  const blocks = document.querySelectorAll("#content > [data-type=node]")
  if (blocks.length === 1 && !blocks[0].textContent.trim()) requestAnimationFrame(focusFirstBlock)

  restoreScroll()

  // For poking at the editor from the console.
  window.vowelEditor = app

  // socket.js leaves <main> alone while this is set: the editor's own
  // content is newer than any rebuild.
  document.documentElement.dataset.vowelEditing = "true"
}

if (content && getSource().editor) start()
