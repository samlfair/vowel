// "New page" in the site's menus: a button at the top of the global
// nav, and a "+" on every page in either nav that adds a page inside
// it. The navs are the build's, replaced on every rebuild (socket.js),
// so the buttons are put back whenever the body changes.

import { newPage } from "./pages.js"

/** @param {HTMLElement} nav */
function decorate(nav) {
  if (nav.dataset.vowelTools) return
  nav.dataset.vowelTools = "true"

  if (nav.id === "nav-global") {
    const tools = document.createElement("div")
    tools.className = "vowel-nav-tools"
    tools.dataset.vowelClient = ""
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = "+ New page"
    button.addEventListener("click", () => newPage({ parentURL: "/", parentLabel: "the site" }))
    tools.append(button)
    const list = nav.querySelector(":scope > ul")
    list ? list.before(tools) : nav.append(tools)
  }

  for (const link of nav.querySelectorAll("li > a[href]")) {
    const item = link.parentElement
    if (item.classList.contains("more") || item.querySelector(":scope > .vowel-nav-add")) continue
    const href = link.getAttribute("href")
    if (!href.startsWith("/")) continue
    const add = document.createElement("button")
    add.type = "button"
    add.className = "vowel-nav-add"
    add.title = `Add a page inside ${link.textContent.trim()}`
    add.setAttribute("aria-label", add.title)
    add.textContent = "+"
    add.addEventListener("click", event => {
      event.preventDefault()
      event.stopPropagation()
      newPage({ parentURL: href, parentLabel: link.textContent.trim() })
    })
    link.after(add)
  }
}

export default function injectNavTools() {
  const run = () => document.querySelectorAll("nav#nav-global, nav#nav-local").forEach(decorate)
  run()
  // A nav already done is marked, so this is two lookups per change.
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true })
}
