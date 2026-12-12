import { updateFromTarget } from "./source.js"

// The socket is also how the editor runs the dev server's commands
// (votive's handleCommand): a frame with an `id` is a command's answer,
// never a target. One socket per page, so this is module state.
const channel = { socket: null, next: 1, pending: new Map(), listeners: new Set(), targets: new Set(), builds: new Set() }

/**
 * Runs a command on the dev server and resolves with its result, or
 * rejects with its error. `progress` hears what it says as it goes.
 * @param {string} name
 * @param {unknown} payload
 * @param {{ progress?: (frame: { status: string, message?: string }) => void }} [options]
 * @returns {Promise<any>}
 */
export async function command(name, payload, { progress } = {}) {
  const socket = channel.socket
  if (socket?.readyState === 0) await new Promise(resolve => socket.addEventListener("open", resolve, { once: true }))
  if (!socket || socket.readyState !== 1) throw new Error("Not connected to the preview server.")
  const id = channel.next++
  return new Promise((resolve, reject) => {
    channel.pending.set(id, { resolve, reject, progress })
    socket.send(JSON.stringify({ action: "command", id, command: name, payload }))
  })
}

/** Called with true or false as the socket connects and drops. */
export function onConnection(listener) {
  channel.listeners.add(listener)
  listener(channel.socket?.readyState === 1)
  return () => channel.listeners.delete(listener)
}

/** Called with every rebuilt target of this page, after the patch. */
export function onPageTarget(listener) {
  channel.targets.add(listener)
  return () => channel.targets.delete(listener)
}

/**
 * Called when any target is rebuilt: the site changed somewhere, which
 * is the only thing that can change what a command would answer. The
 * link picker drops its list on it rather than asking again every time
 * it opens (links.js).
 */
export function onSiteChange(listener) {
  channel.builds.add(listener)
  return () => channel.builds.delete(listener)
}
/**
 * Live reload without the reload. Every "a target changed" message is
 * the target itself (see TargetOutput in votive/lib/createDatabase.js),
 * with `data` holding the file as written. For the page being viewed
 * that is a whole HTML document, and this patches the live DOM to match
 * it rather than calling location.reload().
 *
 * It used to compare the pushed <head> with the live one and reload on
 * any difference. Three things made that a reload on nearly every edit:
 * <title>, og:title and og:description are derived from the content, so
 * editing the content changed the head; a settings row that flipped
 * every build changed it too (fixed at the source); and a stylesheet
 * cache-buster that hashed mutable data flipped every pass (also fixed).
 * None of those needed a reload - they needed the head patched, which
 * this does.
 *
 * The body is morphed, not replaced. `body.replaceWith(newBody)` also
 * threw away everything the client had put there: the injected editor
 * script, the Edit button, the settings panel, and the editor itself if
 * it was mounted - so a save from the settings panel destroyed the
 * panel, and one patch removed the Edit button. Only the elements the
 * build produced are touched; anything else in the body is left alone.
 * While the editor is mounted (`data-vowel-editing` on <html>), <main>
 * is left alone too: the editor's own content is the newer of the two.
 */
export default function openSocket() {
  console.info("Socket opened")
  const socket = new WebSocket(`ws://${window.location.host}`);
  channel.socket = socket
  socket.addEventListener('open', () => {
    socket.send('opened')
    channel.listeners.forEach(listener => listener(true))
  });


  socket.addEventListener("close", () => {
    console.info("Socket closed")
    channel.listeners.forEach(listener => listener(false))
    channel.pending.forEach(({ reject }) => reject(new Error("The preview server went away.")))
    channel.pending.clear()
    socket.close()
    // Once the server answers again, the page reloads: a reload while it
    // is down is the browser's error page, which never comes back by
    // itself. With edits the editor hasn't saved, which a reload would
    // lose, the socket is opened again instead, so they can be saved;
    // until then the editor says the server is gone (main.js).
    const whenBack = () => fetch(location.href, { method: "HEAD", cache: "no-store" }).then(() => {
      if (document.documentElement.dataset.vowelDirty === "true") openSocket()
      else location.reload()
    }, () => setTimeout(whenBack, 1000))
    setTimeout(whenBack, 1000)
  })

  function isOpen() {
    return socket.readyState === 1
  }

  socket.addEventListener('message', e => {
    if (!isOpen()) return

    const target = JSON.parse(e.data)

    if (target && target.id !== undefined && target.status) {
      const waiting = channel.pending.get(target.id)
      if (!waiting) return
      if (target.status !== "ok" && target.status !== "error") return waiting.progress?.(target)
      channel.pending.delete(target.id)
      if (target.status === "ok") waiting.resolve(target.data)
      else waiting.reject(new Error(target.message))
      return
    }

    // Every frame that isn't a command's answer is a target the build
    // wrote, wherever it is: what the site holds has changed.
    channel.builds.forEach(listener => listener())

    // A file that isn't a page can only matter to this page as something
    // it loads: an image the page named before its file existed.
    if (target.extension !== ".html") {
      retryImages("/" + target.path)
      return
    }

    const regex = new RegExp(window.location.pathname + "(index)?(\\.html)")
    if (!("/" + target.path).match(regex)) return

    // The page's source travels with the target; the editor saves from it.
    updateFromTarget(target)

    // No data at all (too large for the socket, or already gone) is the
    // one case a reload is still the honest answer.
    if (!target.data) {
      if (document.documentElement.dataset.vowelEditing === "true") return
      location.reload()
      return
    }

    const next = new DOMParser().parseFromString(target.data, "text/html")
    patchHead(document.head, next.head)
    patchBody(document.body, next.body)
    channel.targets.forEach(listener => listener(next))
  });
}

/**
 * Elements are matched by their serialized form: one that exists in
 * both heads is kept where it is (a <link> that is neither moved nor
 * re-created is never refetched, so the page doesn't flash), one only
 * in the new head is inserted before the next element that survives,
 * one only in the old head is removed. <title> is special-cased because
 * its text is what changes most.
 * @param {HTMLHeadElement} head
 * @param {HTMLHeadElement} nextHead
 */
function patchHead(head, nextHead) {
  const nextTitle = nextHead.querySelector("title")
  if (nextTitle && document.title !== nextTitle.textContent) document.title = nextTitle.textContent

  const isTitle = element => element.tagName === "TITLE"
  const remaining = new Map()
  for (const element of head.children) {
    if (isTitle(element) || isClients(element)) continue
    const key = element.outerHTML
    if (!remaining.has(key)) remaining.set(key, [])
    remaining.get(key).push(element)
  }

  const keep = new Set()
  const pending = []
  const place = (clone, before) => {
    before ? head.insertBefore(clone, before) : head.appendChild(clone)
    keep.add(clone)
  }
  for (const element of nextHead.children) {
    if (isTitle(element)) continue
    const matches = remaining.get(element.outerHTML)
    const existing = matches && matches.shift()
    if (existing) {
      // Everything queued since the last survivor goes in front of it,
      // in order.
      pending.forEach(clone => place(clone, existing))
      pending.length = 0
      keep.add(existing)
      continue
    }
    pending.push(document.importNode(element, true))
  }
  pending.forEach(clone => place(clone, null))

  for (const element of [...head.children]) {
    if (isTitle(element) || keep.has(element) || isClients(element)) continue
    element.remove()
  }
}

/**
 * What the client put in <head> itself, which no build has: the
 * editor's styles, and the styles Svelte injects for its components.
 * @param {Element} element
 */
function isClients(element) {
  return element.hasAttribute("data-vowel-client") || (element.tagName === "STYLE" && element.id.startsWith("svelte-"))
}

/**
 * The build's top-level body elements are matched by tag and id (a
 * page has one <header>, one <main>, one <aside>, one <footer>, and
 * the html plugin gives anything else an id). Each is replaced with its
 * new version, a new one is inserted where the build put it, an old one
 * the build no longer produces is removed. Nothing the client added is
 * touched.
 * @param {HTMLElement} body
 * @param {HTMLElement} nextBody
 */
function patchBody(body, nextBody) {
  const editing = document.documentElement.dataset.vowelEditing === "true"
  const keyOf = element => element.id ? `${element.tagName}#${element.id}` : element.tagName
  // Only the build's own elements take part, on both sides: a <script>
  // in the pushed file would not run if inserted, and never matches
  // the client's.
  const incoming = [...nextBody.children].filter(wasProduced)
  const produced = new Set(incoming.map(keyOf))

  const current = new Map()
  for (const element of body.children) {
    if (!wasProduced(element)) continue
    const key = keyOf(element)
    if (produced.has(key) && !current.has(key)) current.set(key, element)
  }

  // Walk the new body in order, keeping a cursor so an element the
  // build added lands in the right place relative to its siblings.
  const placed = new Set()
  let cursor = null
  for (const element of incoming) {
    const key = keyOf(element)
    const existing = current.get(key)
    if (existing && editing && existing.tagName === "MAIN") {
      placed.add(existing)
      cursor = existing
      continue
    }
    const fresh = document.importNode(element, true)
    if (existing) {
      existing.replaceWith(fresh)
    } else if (cursor) {
      cursor.after(fresh)
    } else {
      body.prepend(fresh)
    }
    placed.add(fresh)
    cursor = fresh
  }

  for (const [, element] of current) {
    if (!placed.has(element) && element.isConnected) element.remove()
  }

  for (const element of [...body.children]) {
    if (!produced.has(keyOf(element)) && wasProduced(element)) element.remove()
  }
}

/**
 * A page can arrive before the image files it names: an image's
 * derivatives are encoded after the page is written, and a browser never
 * asks again for an image that failed. When a file lands, every image
 * that failed and names it is replaced with a copy of itself, which
 * asks again. A <picture> is copied whole, so its <source>s are chosen
 * from again too.
 * @param {string} url - the file's url, from the root
 */
function retryImages(url) {
  const failed = [...document.images].filter(img => img.complete && img.naturalWidth === 0)
  const elements = failed.map(img => img.parentElement?.tagName === "PICTURE" ? img.parentElement : img)
  const naming = elements.filter(element => urlsOf(element).includes(url))
  for (const element of naming) element.replaceWith(element.cloneNode(true))
}

/**
 * Every url an <img> or a <picture> could load.
 * @param {Element} element
 */
function urlsOf(element) {
  const nodes = [element, ...element.querySelectorAll("source, img")]
  return nodes.flatMap(node => {
    const candidates = (node.getAttribute("srcset") ?? "").split(",").map(candidate => candidate.trim().split(/\s+/)[0])
    return [node.getAttribute("src"), ...candidates].filter(Boolean)
  })
}

/**
 * The client adds elements that aren't the build's: the editor's own
 * <script type="module">, and whatever Svelte mounts into the body (the
 * Edit button, the settings panel, overlays). A <script> or a Svelte
 * host is never the build's, so the morph never touches them - the
 * Svelte components that mount into the body mark their root with
 * data-vowel-client (the settings panel is an <aside>, like the page's
 * nav); the page-structure elements and anything with an id are.
 * @param {Element} element
 */
function wasProduced(element) {
  if (element.tagName === "SCRIPT") return false
  if (element.hasAttribute("data-vowel-client")) return false
  return ["HEADER", "MAIN", "ASIDE", "FOOTER", "NAV"].includes(element.tagName) || Boolean(element.id)
}
