import { startServer } from "votive"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { styleText } from "node:util"
import { createConfig } from "./config.js"
import { fetchInteractions } from "./plugins/atproto/interactions.js"

/**
 * @param {object} options
 * @property {"verbose" | "essential" | "silent"} logging
 * @property {string} [sourceFolder] - defaults to the current working
 *   directory (see createConfig) - a caller with its own project folder
 *   (vowel-desktop, a future host) should always pass this explicitly.
 * @returns {Promise<{port: number, server: import("node:http").Server, close: () => Promise<void>}>}
 *   startServer's own return, passed through. `port` is the bound port, which can
 *   differ from the one requested; `close()` releases the watchers and the
 *   listener, which a host serving more than one project over a session
 *   needs before opening the next one.
 */
async function init(options = {}) {
  const { sourceFolder, ...overrides } = options
  const config = createConfig(sourceFolder, overrides)
  const server = await startServer(config)
  fetchInteractionsInBackground(config)
  return server
}

/**
 * A site that collects AT Protocol interactions (`atproto_interactions:`
 * in the root settings.md) fetches them once the preview is up, in the
 * background, and logs each new one (per Sam, Nov 20): the author sees
 * them before they are deployed. A site without the setting costs one
 * file read.
 * @param {import("votive").VotiveConfig} config
 */
async function fetchInteractionsInBackground(config) {
  const settings = await readFile(path.join(config.sourceFolder, "settings.md"), "utf-8").catch(() => "")
  if (!/^atproto_interactions:/m.test(settings)) return
  const notify = ({ message }) => console.info(`${styleText("dim", "interactions:")} ${message}`)
  fetchInteractions(undefined, { config, notify }).catch(error => console.error(`${styleText("dim", "interactions:")} ${styleText("red", error.message)}`))
}


export default init
