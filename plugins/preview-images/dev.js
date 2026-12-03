import fs from "node:fs"
import { readFile } from "node:fs/promises"
import http from "node:http"
import path from "node:path"
import votive from "votive"
import { previewPage, frontmatterVariables, settingsVariables } from "./page.js"
import { respond } from "./index.js"
import { pageSettingsFolder } from "../atproto/publish.js"

/**
 * `vowel preview-image [page]`: a page for designing preview images. It
 * serves one page's preview image as a live document, 1200 × 630, the
 * one the build draws to a PNG, made by the same function
 * (`previewPage`), so what it shows is what the PNG will be. It never
 * draws a PNG and never stales anything: the build would draw every
 * page's image again on each save of the stylesheet, which is slow and
 * grows with the site.
 *
 * It builds once, without the background work, so every page's HTML
 * is current, then watches the preview stylesheet alone (the root's
 * `preview_images:` path, or Vowel's own for `true` or none) and reloads
 * the preview when it is saved. The stylesheet is served from its file,
 * so a save needs no build. A change anywhere else in the project is
 * only noticed: the page says the site has changed, and that `vowel`
 * rebuilds it.
 */

const VOWEL_STYLE = new URL("../../stylesheets/PreviewImageStyles.css", import.meta.url)

/** Where the preview's stylesheet is served from, whichever it is. */
const STYLE_URL = "/__vowel/preview-style.css"

/**
 * The preview stylesheet's file: the author's, as the root's
 * `preview_images:` names it, or Vowel's own. A path setting is stored
 * from the root (frontmatter.js).
 * @param {unknown} setting
 * @param {string} sourceFolder
 */
function stylesheetFile(setting, sourceFolder) {
  if (typeof setting !== "string" || !setting.trim()) return VOWEL_STYLE.pathname
  return path.join(sourceFolder, setting.replace(/^\/+/, ""))
}

/**
 * The pages there are images of: every written HTML page, in path
 * order, as the preview images plugin declares them.
 * @param {any} database
 */
function listPages(database) {
  return database.target.getAll()
    .filter(page => String(page.path).endsWith(".html") && page.write !== false)
    .map(page => String(page.path))
    .sort()
}

/**
 * A page's target path from what a person types: `/blog/post`,
 * `blog/post`, `blog/post.html`, or `/` for the home page.
 * @param {string | undefined} input
 */
function pagePath(input) {
  const trimmed = String(input ?? "").replace(/^\/+|\/+$/g, "")
  if (!trimmed) return "index.html"
  return (trimmed.endsWith(".html") ? trimmed : `${trimmed}.html`).split("/").join(path.sep)
}

/** @param {string} text */
const escapeHTML = (text) => text.replace(/[&<>"]/g, character => `&#${character.charCodeAt(0)};`)

/**
 * The page a person looks at: a list of the site's pages, the preview
 * in a frame at its real size, scaled to fit, and a notice when the
 * site has changed since the build. The frame reloads when the server
 * says the stylesheet changed.
 * @param {string[]} pages
 * @param {string} current
 * @param {string} stylesheet - for the heading
 */
function shell(pages, current, stylesheet) {
  const options = pages.map(page => `<option${page === current ? " selected" : ""}>${escapeHTML(page)}</option>`).join("")
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Preview image: ${escapeHTML(current)}</title>
<style>
  body { margin: 0; font: 14px/1.4 system-ui, sans-serif; background: #e8e8ee; color: #222; }
  header { display: flex; flex-wrap: wrap; gap: 0.5em 1em; align-items: center; padding: 0.75em 1em; background: #fff; border-bottom: 1px solid #ccc; }
  header p { margin: 0; color: #666; }
  #stale { display: none; flex-basis: 100%; padding: 0.5em 0.75em; background: #fff3cd; color: #664d03; border-radius: 4px; }
  #stale.shown { display: block; }
  #frame { width: 1200px; height: 630px; border: 0; background: #fff; transform-origin: 0 0; box-shadow: 0 2px 12px rgb(0 0 0 / 0.15); }
  #stage { padding: 1em; }
</style>
</head>
<body>
<header>
  <label>Page <select id="page">${options}</select></label>
  <p>${escapeHTML(stylesheet)}, reloaded when it's saved. 1200 × 630.</p>
  <p id="stale" role="status">The site has changed since this preview loaded. Run <code>vowel</code> to rebuild it, then reload this page.</p>
</header>
<div id="stage"><iframe id="frame" title="Preview image" src="/__vowel/image?page=${encodeURIComponent(current)}"></iframe></div>
<script>
  const frame = document.getElementById("frame")
  const fit = () => { const scale = Math.min(1, (innerWidth - 32) / 1200); frame.style.transform = "scale(" + scale + ")"; frame.parentElement.style.height = 630 * scale + 32 + "px" }
  addEventListener("resize", fit); fit()
  document.getElementById("page").addEventListener("change", (event) => { location.search = "?page=" + encodeURIComponent(event.target.value) })
  const events = new EventSource("/__vowel/events")
  events.addEventListener("style", () => frame.contentWindow.location.reload())
  events.addEventListener("stale", () => document.getElementById("stale").classList.add("shown"))
</script>
</body>
</html>`
}

/**
 * The preview image's document for one page, as the build draws it, but
 * with its stylesheet linked from the file rather than inlined or
 * versioned, so a save shows. Undefined for a page that doesn't exist
 * or has no rendered `<main>`.
 * @param {any} site
 * @param {string} page
 */
function imageDocument(site, page) {
  const target = site.database.target.get(page)
  if (!target || typeof target.data !== "string") return undefined
  const api = { target: (targetPath) => site.database.target.get(targetPath) }
  const settings = site.database.setting.getByFolder(pageSettingsFolder(String(target.path).split(path.sep).join("/")))
  const declarations = [...frontmatterVariables(target, api), ...settingsVariables(settings, api)]
  return previewPage(target.data, STYLE_URL, declarations)
}

/**
 * Listens on `port`, or the next free one.
 * @param {http.Server} server
 * @param {number} port
 * @returns {Promise<number>}
 */
function listen(server, port) {
  return new Promise((resolve, reject) => {
    server.once("error", (error) => {
      if (error.code !== "EADDRINUSE") return reject(error)
      resolve(listen(server, port + 1))
    })
    server.listen(port, "127.0.0.1", () => resolve(server.address().port))
  })
}

/**
 * One call per burst: a save fires several watch events, and one reload
 * is enough.
 * @param {() => void} run
 */
function coalesced(run) {
  let timer
  return () => {
    clearTimeout(timer)
    timer = setTimeout(run, 50)
  }
}

/**
 * Builds the site and starts the server. Returns its port and a
 * `close()` that stops the server, the watchers and the site; the
 * command never calls it, since it runs until the process is stopped.
 * The build says only errors: its warnings are `vowel check`'s, and
 * here they buried the url.
 * @param {{ page?: string, port?: number } | undefined} payload
 * @param {{ config: import("votive").VotiveConfig, notify: (message: object) => void }} context
 */
async function startPreviewImage(payload, { config, notify }) {
  notify({ status: "progress", message: "Building..." })
  const log = (level, message) => { if (level === "error") config.log?.(level, message) }
  const site = await votive({ ...config, log })
  await site.build({ defer: false })

  const root = site.database.setting.getByFolder("")
  const setting = root.lastNonNull("fm_preview_images")
  const stylesheet = stylesheetFile(setting, config.sourceFolder)
  if (setting === undefined || setting === null || setting === false) {
    notify({ status: "progress", message: "preview_images isn't set in settings.md, so this shows Vowel's style. Set it to true, or to your own stylesheet, to publish the images." })
  }

  const pages = listPages(site.database)
  const first = pagePath(payload?.page)
  if (!pages.includes(first)) throw new Error(`preview-image: there is no page ${payload?.page ?? "/"}. Try one of: ${pages.slice(0, 5).join(", ")}${pages.length > 5 ? ", …" : ""}`)

  /** @type {Set<http.ServerResponse>} */
  const listeners = new Set()
  const send = (event) => listeners.forEach(response => response.write(`event: ${event}\ndata: \n\n`))
  const sendStyle = coalesced(() => send("style"))

  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost")
    if (url.pathname === "/") {
      const page = pagePath(url.searchParams.get("page") ?? first)
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" })
      return response.end(shell(pages, pages.includes(page) ? page : first, path.relative(config.sourceFolder, stylesheet).startsWith("..") ? "Vowel's preview style" : path.relative(config.sourceFolder, stylesheet)))
    }
    if (url.pathname === "/__vowel/image") {
      const html = imageDocument(site, url.searchParams.get("page") ?? first)
      response.writeHead(html ? 200 : 404, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" })
      return response.end(html ?? "This page has no rendered HTML. Run vowel to build it.")
    }
    if (url.pathname === STYLE_URL) {
      const css = await readFile(stylesheet, "utf-8").catch(() => "")
      response.writeHead(200, { "content-type": "text/css; charset=utf-8", "cache-control": "no-store" })
      return response.end(css)
    }
    if (url.pathname === "/__vowel/events") {
      response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" })
      response.write(": connected\n\n")
      listeners.add(response)
      request.on("close", () => listeners.delete(response))
      return
    }
    // Anything else the preview loads (the theme's sheets, fonts,
    // images) is answered from the site, as the build answers it.
    const answer = await respond(decodeURIComponent(url.pathname), { target: (targetPath) => site.database.target.get(targetPath) }, config)
    response.writeHead(answer?.status ?? 404, { "content-type": answer?.type ?? "text/plain" })
    response.end(answer?.body ?? "")
  })

  // The stylesheet alone is watched for real, through its folder: an
  // editor that saves by writing a temporary file and renaming it over
  // the stylesheet replaces the file, and a watch on the file itself
  // ends with the file it watched. Anything else in the project is only
  // noticed, since a rebuild is `vowel`'s, and only if it is a file now
  // or was one the site read: the temporary file is neither by the
  // time the burst has settled.
  const styleName = path.basename(stylesheet)
  const styleWatcher = fs.watch(path.dirname(stylesheet), (event, file) => {
    if (file === styleName) sendStyle()
  })
  const outputFolder = path.resolve(config.targetFolder)
  /** @type {Set<string>} */
  const changes = new Set()
  const settle = coalesced(() => {
    const changed = [...changes]
    changes.clear()
    const real = changed.filter(file => fs.existsSync(path.join(config.sourceFolder, file)) || site.database.source.get(file.split(path.sep).join("/")))
    if (real.length) send("stale")
  })
  const projectWatcher = fs.watch(config.sourceFolder, { recursive: true }, (event, file) => {
    if (!file) return
    const changed = path.join(config.sourceFolder, file)
    if (changed === stylesheet || changed.startsWith(outputFolder) || file.split(path.sep).some(segment => segment.startsWith("."))) return
    changes.add(file)
    settle()
  })

  const port = await listen(server, payload?.port ?? 4400)
  notify({ status: "progress", message: `Preview images at http://localhost:${port}/ (Ctrl-C to stop)` })

  async function close() {
    styleWatcher.close()
    projectWatcher.close()
    listeners.forEach(response => response.end())
    server.closeAllConnections()
    await new Promise(resolve => server.close(resolve))
    await site.close()
  }
  return { port, close }
}

/**
 * The command: runs until the process is stopped, like the preview
 * server.
 * @param {{ page?: string, port?: number } | undefined} payload
 * @param {{ config: import("votive").VotiveConfig, notify: (message: object) => void }} context
 */
async function previewImage(payload, context) {
  await startPreviewImage(payload, context)
  return new Promise(() => {})
}

export { previewImage, startPreviewImage, pagePath, stylesheetFile }
