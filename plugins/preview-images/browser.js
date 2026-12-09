import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { tmpdir, homedir } from "node:os"
import path from "node:path"

/**
 * Renders a page to a PNG in a browser already on this machine, driven
 * over a WebSocket with Node's own client: Chromium's DevTools protocol
 * (Chrome, Edge, Brave, Chromium, Vivaldi, Opera, Arc), or WebDriver
 * BiDi (Firefox). No dependency, and no browser download.
 *
 * One browser per process, started on the first render and closed once
 * nothing has rendered for a while; each render gets its own tab, so
 * several run at once. Every request a page makes is answered by the
 * caller (`respond`): the page never reaches a server, and a request
 * the caller doesn't answer - anything on the web - is refused, so a
 * render depends on the project's files alone.
 */

export const WIDTH = 1200
export const HEIGHT = 630

/** The page's own host. Nothing is served from it: every request is answered by `respond`. */
const HOST = "preview.local"
const PAGE_URL = `http://${HOST}/`
const START_TIMEOUT = 20000
const RENDER_TIMEOUT = 20000
/** How long an unused browser stays open: long enough for a run of edits, short enough not to linger. */
const IDLE_CLOSE = 10000

/**
 * The browsers looked for, in order. "cdp" is Chromium's DevTools
 * protocol, "bidi" WebDriver BiDi. Each lists where it is installed on
 * macOS (an app bundle), Windows (under Program Files or the user's
 * AppData) and Linux (names on PATH).
 */
const BROWSERS = [
  { name: "Chrome", protocol: "cdp", mac: "Google Chrome.app/Contents/MacOS/Google Chrome", windows: ["Google/Chrome/Application/chrome.exe"], linux: ["google-chrome", "google-chrome-stable"] },
  { name: "Chromium", protocol: "cdp", mac: "Chromium.app/Contents/MacOS/Chromium", windows: ["Chromium/Application/chrome.exe"], linux: ["chromium", "chromium-browser"] },
  { name: "Edge", protocol: "cdp", mac: "Microsoft Edge.app/Contents/MacOS/Microsoft Edge", windows: ["Microsoft/Edge/Application/msedge.exe"], linux: ["microsoft-edge", "microsoft-edge-stable"] },
  { name: "Brave", protocol: "cdp", mac: "Brave Browser.app/Contents/MacOS/Brave Browser", windows: ["BraveSoftware/Brave-Browser/Application/brave.exe"], linux: ["brave-browser", "brave"] },
  { name: "Vivaldi", protocol: "cdp", mac: "Vivaldi.app/Contents/MacOS/Vivaldi", windows: ["Vivaldi/Application/vivaldi.exe"], linux: ["vivaldi", "vivaldi-stable"] },
  { name: "Opera", protocol: "cdp", mac: "Opera.app/Contents/MacOS/Opera", windows: ["Programs/Opera/opera.exe"], linux: ["opera"] },
  { name: "Arc", protocol: "cdp", mac: "Arc.app/Contents/MacOS/Arc", windows: [], linux: [] },
  { name: "Firefox", protocol: "bidi", mac: "Firefox.app/Contents/MacOS/firefox", windows: ["Mozilla Firefox/firefox.exe"], linux: ["firefox", "firefox-esr"] }
]

/** The browsers' names, for a message. */
export const BROWSER_NAMES = BROWSERS.map(browser => browser.name)

/** Where a browser could be on this OS. */
function candidatePaths(browser) {
  if (process.platform === "darwin") {
    const folders = ["/Applications", path.join(homedir(), "Applications")]
    return folders.map(folder => path.join(folder, browser.mac))
  }
  if (process.platform === "win32") {
    const roots = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean)
    return roots.flatMap(root => browser.windows.map(relative => path.join(root, ...relative.split("/"))))
  }
  const dirs = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean)
  return browser.linux.flatMap(name => dirs.map(dir => path.join(dir, name)))
}

/** @type {{ found?: { name: string, protocol: string, executable: string } | null }} */
const discovery = {}

/**
 * The first browser installed, or null. Looked for once per process.
 * @returns {{ name: string, protocol: string, executable: string } | null}
 */
export function findBrowser() {
  if (discovery.found !== undefined) return discovery.found
  const found = BROWSERS
    .map(browser => ({ name: browser.name, protocol: browser.protocol, executable: candidatePaths(browser).find(candidate => existsSync(candidate)) }))
    .find(browser => browser.executable)
  discovery.found = found ?? null
  return discovery.found
}

/* ---------------------------------------------------------------------
   The connection. Both protocols are JSON commands over a WebSocket,
   answered by id, with events by method.
   --------------------------------------------------------------------- */

/**
 * Starts a browser and resolves with the WebSocket url it prints once
 * it is listening.
 * @param {string} executable
 * @param {string[]} flags
 * @param {RegExp} listening - captures the url
 */
function launch(executable, flags, listening) {
  const child = spawn(executable, flags, { stdio: ["ignore", "pipe", "pipe"] })
  const ready = new Promise((resolve, reject) => {
    const output = { text: "" }
    const timer = setTimeout(() => reject(new Error(`the browser didn't start in ${START_TIMEOUT / 1000} s${tail(output.text)}`)), START_TIMEOUT)
    const read = (chunk) => {
      output.text += chunk
      const match = output.text.match(listening)
      if (!match) return
      clearTimeout(timer)
      resolve(match[1])
    }
    child.stdout.on("data", read)
    child.stderr.on("data", read)
    child.on("error", (error) => {
      clearTimeout(timer)
      reject(error)
    })
    child.on("exit", (code) => {
      clearTimeout(timer)
      reject(new Error(`the browser exited (${code}) before it was ready${tail(output.text)}`))
    })
  })
  return { child, ready }
}

/** The last lines a browser printed, for an error message. */
const tail = (text) => text.trim() ? `:\n    ${text.trim().split("\n").slice(-3).join("\n    ")}` : ""

async function connect(url) {
  const socket = new WebSocket(url)
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true })
    socket.addEventListener("error", () => reject(new Error(`couldn't connect to the browser at ${url}`)), { once: true })
  })
  const pending = new Map()
  const listeners = new Map()
  const ids = { next: 1 }

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) {
      const waiting = pending.get(message.id)
      pending.delete(message.id)
      // DevTools: `error: {message}`. BiDi: `error` a code, `message` beside it.
      if (message.error !== undefined) waiting.reject(new Error(`${waiting.method}: ${message.error.message ?? `${message.error}: ${message.message}`}`))
      else waiting.resolve(message.result)
      return
    }
    if (!message.method) return
    const handlers = listeners.get(message.method) ?? []
    handlers.forEach(handler => handler(message.params, message.sessionId))
  })

  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ids.next++
    pending.set(id, { resolve, reject, method })
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
  })
  /** Adds a handler and returns what removes it. */
  const on = (method, handler) => {
    listeners.set(method, [...(listeners.get(method) ?? []), handler])
    return () => listeners.set(method, (listeners.get(method) ?? []).filter(other => other !== handler))
  }
  return { send, on, close: () => socket.close() }
}

/** Rejects after `ms` with a message naming what timed out. */
function withTimeout(promise, ms, what) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`${what} took longer than ${ms / 1000} s`)), ms).unref()
  })
  return Promise.race([promise, timeout])
}

/**
 * What a page's request gets: the page itself for `/`, else what
 * `respond` answers for the path, or undefined to refuse it.
 * @param {string} url
 * @param {string} html
 * @param {Respond} respond
 */
async function answer(url, html, respond) {
  const parsed = new URL(url)
  if (parsed.host !== HOST) return undefined
  const pathname = decodeURIComponent(parsed.pathname)
  if (pathname === "/") return { status: 200, type: "text/html; charset=utf-8", body: Buffer.from(html) }
  const response = await respond(pathname)
  return response ?? { status: 404, type: "text/plain", body: Buffer.alloc(0) }
}

/**
 * @callback Respond
 * @param {string} pathname - decoded, from the root
 * @returns {Promise<{ status: number, type: string, body: Buffer } | undefined> | { status: number, type: string, body: Buffer } | undefined}
 */

/* ---------------------------------------------------------------------
   Drivers: each starts its browser and returns render() and close().
   --------------------------------------------------------------------- */

const CDP_FLAGS = [
  "--headless=new",
  "--remote-debugging-port=0",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank"
]

/**
 * Chromium's DevTools protocol. Where the browser has no sandbox to
 * start in (Docker, some Linux CI) it refuses to start; it is started
 * again without one, which is safe enough here because a page is the
 * project's own files and is refused everything else.
 */
async function startCDP(executable, profile, log) {
  const started = await startChromium(executable, [...CDP_FLAGS, `--user-data-dir=${profile}`]).catch(async error => {
    if (!/no usable sandbox/i.test(error.message)) throw error
    log("info", "preview images: the browser has no sandbox here, so it runs without one; it only ever loads the project's own files")
    return startChromium(executable, [...CDP_FLAGS, `--user-data-dir=${profile}`, "--no-sandbox"])
  })
  const { client, child } = started

  const render = async (html, respond) => {
    const { targetId } = await client.send("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await client.send("Target.attachToTarget", { targetId, flatten: true })
    const stopAnswering = client.on("Fetch.requestPaused", async ({ requestId, request }, from) => {
      if (from !== sessionId) return
      const response = await answer(request.url, html, respond).catch(() => undefined)
      const reply = response
        ? client.send("Fetch.fulfillRequest", { requestId, responseCode: response.status, responseHeaders: [{ name: "Content-Type", value: response.type }], body: response.body.toString("base64") }, sessionId)
        : client.send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, sessionId)
      await reply.catch(() => {})
    })
    try {
      await client.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false }, sessionId)
      await client.send("Page.enable", {}, sessionId)
      await client.send("Fetch.enable", { patterns: [{ urlPattern: "*" }] }, sessionId)
      const loaded = new Promise(resolve => {
        const stop = client.on("Page.loadEventFired", (params, from) => {
          if (from !== sessionId) return
          stop()
          resolve()
        })
      })
      await client.send("Page.navigate", { url: PAGE_URL }, sessionId)
      await withTimeout(loaded, RENDER_TIMEOUT, "loading the preview image's page")
      await client.send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => true)", awaitPromise: true }, sessionId)
      const { data } = await client.send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } }, sessionId)
      return Buffer.from(data, "base64")
    } finally {
      stopAnswering()
      await client.send("Target.closeTarget", { targetId }).catch(() => {})
    }
  }

  const close = async () => {
    await client.send("Browser.close").catch(() => {})
    client.close()
    child.kill()
  }
  return { render, close, child }
}

async function startChromium(executable, flags) {
  const { child, ready } = launch(executable, flags, /DevTools listening on (ws:\/\/\S+)/)
  try {
    return { client: await connect(await ready), child }
  } catch (error) {
    child.kill()
    throw error
  }
}

/**
 * Prefs for a fresh Firefox profile: no first-run pages, no update or
 * telemetry traffic, and no upgrade of the page's http url to https.
 */
const FIREFOX_PREFS = {
  "browser.shell.checkDefaultBrowser": false,
  "browser.startup.homepage_override.mstone": "ignore",
  "browser.aboutwelcome.enabled": false,
  "datareporting.policy.dataSubmissionEnabled": false,
  "datareporting.policy.dataSubmissionPolicyBypassNotification": true,
  "toolkit.telemetry.reportingpolicy.firstRun": false,
  "app.update.disabledForTesting": true,
  "dom.security.https_first": false,
  "dom.security.https_only_mode": false,
  "network.dns.disablePrefetch": true
}

/** WebDriver BiDi. */
async function startBiDi(executable, profile) {
  const userJS = Object.entries(FIREFOX_PREFS).map(([key, value]) => `user_pref(${JSON.stringify(key)}, ${JSON.stringify(value)});`).join("\n")
  await writeFile(path.join(profile, "user.js"), userJS + "\n")
  const { child, ready } = launch(executable, ["--headless", "--remote-debugging-port=0", "--profile", profile, "--no-remote", "about:blank"], /WebDriver BiDi listening on (ws:\/\/\S+)/)
  const client = await connect(`${await ready}/session`).catch(error => {
    child.kill()
    throw error
  })
  await client.send("session.new", { capabilities: {} })
  await client.send("session.subscribe", { events: ["network.beforeRequestSent"] })

  const render = async (html, respond) => {
    const { context } = await client.send("browsingContext.create", { type: "tab" })
    const stopAnswering = client.on("network.beforeRequestSent", async (params) => {
      if (params.context !== context || !params.isBlocked) return
      const response = await answer(params.request.url, html, respond).catch(() => undefined)
      const reply = response
        ? client.send("network.provideResponse", {
          request: params.request.request,
          statusCode: response.status,
          reasonPhrase: response.status === 200 ? "OK" : "Not Found",
          headers: [{ name: "Content-Type", value: { type: "string", value: response.type } }],
          body: { type: "base64", value: response.body.toString("base64") }
        })
        : client.send("network.failRequest", { request: params.request.request })
      await reply.catch(() => {})
    })
    const { intercept } = await client.send("network.addIntercept", { phases: ["beforeRequestSent"], contexts: [context] })
    try {
      await client.send("browsingContext.setViewport", { context, viewport: { width: WIDTH, height: HEIGHT }, devicePixelRatio: 1 })
      await withTimeout(client.send("browsingContext.navigate", { context, url: PAGE_URL, wait: "complete" }), RENDER_TIMEOUT, "loading the preview image's page")
      await client.send("script.evaluate", { expression: "document.fonts.ready.then(() => true)", target: { context }, awaitPromise: true })
      const { data } = await client.send("browsingContext.captureScreenshot", { context, origin: "viewport" })
      return Buffer.from(data, "base64")
    } finally {
      stopAnswering()
      await client.send("network.removeIntercept", { intercept }).catch(() => {})
      await client.send("browsingContext.close", { context }).catch(() => {})
    }
  }

  const close = async () => {
    await client.send("browser.close").catch(() => {})
    client.close()
    child.kill()
  }
  return { render, close, child }
}

const DRIVERS = { cdp: startCDP, bidi: startBiDi }

/* ---------------------------------------------------------------------
   The shared browser
   --------------------------------------------------------------------- */

/**
 * The browser in use, while there is one: its driver (a promise, so
 * concurrent first renders share one start), its profile folder, the
 * renders in flight, and the timer that closes it when idle.
 * @type {{ driver?: Promise<any>, profile?: string, active: number, idle?: NodeJS.Timeout, child?: import("node:child_process").ChildProcess }}
 */
const shared = { active: 0 }

/**
 * Kills the browser if the process ends with it still open. A signal
 * (`kill`, a host closing the project) ends the process without its
 * `exit` event, which left a headless browser running for each preview
 * server stopped that way; so the browser is killed first, and the
 * signal raised again for whatever would have handled it.
 */
process.on("exit", () => shared.child?.kill())
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.once(signal, () => {
    shared.child?.kill()
    process.kill(process.pid, signal)
  })
}

function start(log) {
  const browser = findBrowser()
  if (!browser) return Promise.reject(new Error(`no browser to render preview images with; install one of ${BROWSER_NAMES.join(", ")}`))
  return mkdtemp(path.join(tmpdir(), "vowel-preview-")).then(async profile => {
    shared.profile = profile
    const driver = await DRIVERS[browser.protocol](browser.executable, profile, log)
    shared.child = driver.child
    return driver
  })
}

async function closeShared() {
  const { driver, profile } = shared
  shared.driver = undefined
  shared.child = undefined
  shared.profile = undefined
  const started = await driver?.catch(() => undefined)
  await started?.close()
  if (profile) await rm(profile, { recursive: true, force: true }).catch(() => {})
}

/**
 * Renders `html` at 1200 × 630 and returns the PNG. Every request the
 * page makes other than for itself goes to `respond`.
 * @param {string} html
 * @param {Respond} respond
 * @param {(level: string, message: string) => void} [log]
 * @returns {Promise<Buffer>}
 */
export async function renderPNG(html, respond, log = () => {}) {
  clearTimeout(shared.idle)
  shared.active++
  try {
    shared.driver ??= start(log)
    const driver = await shared.driver.catch(error => {
      // A browser that failed to start is not kept: the next render tries again.
      shared.driver = undefined
      throw error
    })
    return await driver.render(html, respond)
  } finally {
    shared.active--
    if (!shared.active) {
      shared.idle = setTimeout(closeShared, IDLE_CLOSE)
      shared.idle.unref()
    }
  }
}
