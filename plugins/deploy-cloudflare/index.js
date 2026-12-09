import votive from "votive"
import { spawn } from "node:child_process"
import { mkdir, readFile, writeFile, access } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { systemDirectoryFor } from "../../systemPaths.js"

const TOKEN_FILE = "cloudflare-token"
const API = "https://api.cloudflare.com/client/v4"
// Where Cloudflare's dashboard makes a token: a "Custom token" with the
// account permission Cloudflare Pages: Edit is all a deploy needs.
const TOKEN_PAGE = "https://dash.cloudflare.com/profile/api-tokens"

/** @param {string} sourceFolder */
function tokenFile(sourceFolder) {
  return path.join(systemDirectoryFor(sourceFolder), TOKEN_FILE)
}

/**
 * How a deploy would sign in to Cloudflare: the environment's
 * CLOUDFLARE_API_TOKEN, a token saved with `vowel cloudflare-token`, or
 * wrangler's own login (`wrangler login`), else nothing.
 * @param {string} sourceFolder
 * @returns {Promise<{ via: "environment" | "saved" | "wrangler" | null, token?: string, accountId?: string }>}
 */
async function cloudflareCredentials(sourceFolder) {
  if (process.env.CLOUDFLARE_API_TOKEN) return { via: "environment" }
  const saved = await readFile(tokenFile(sourceFolder), "utf-8").then(JSON.parse).catch(() => null)
  if (saved?.token) return { via: "saved", token: saved.token, accountId: saved.accountId }
  const home = os.homedir()
  const logins = [
    path.join(home, ".wrangler", "config", "default.toml"),
    path.join(process.env.XDG_CONFIG_HOME || path.join(home, ".config"), ".wrangler", "config", "default.toml"),
    path.join(home, "Library", "Preferences", ".wrangler", "config", "default.toml")
  ]
  for (const login of logins) {
    const found = await access(login).then(() => true, () => false)
    if (found) return { via: "wrangler" }
  }
  return { via: null }
}

/**
 * `vowel cloudflare-token`: saves a Cloudflare API token where a deploy
 * looks for it, readable by its owner only, after checking it can see an
 * account. `{"token": "…"}`, and `{"accountId": "…"}` when it can see
 * more than one. From a Publish button, or with no terminal.
 * @param {{ token?: string, accountId?: string } | undefined} payload
 * @param {{ config: import("votive").VotiveConfig, notify: (message: object) => void }} context
 */
async function saveCloudflareToken(payload, { config, notify }) {
  const token = typeof payload?.token === "string" ? payload.token.trim() : ""
  if (!token) throw new Error(`a Cloudflare API token is required: make one at ${TOKEN_PAGE} with the permission Cloudflare Pages: Edit, then pass it as {"token": "…"}`)
  notify({ status: "progress", message: "Checking the token with Cloudflare..." })
  const response = await fetch(`${API}/accounts`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15_000) })
  const body = await response.json().catch(() => ({}))
  if (!response.ok || !body.success) throw new Error(`Cloudflare refused the token: ${body.errors?.[0]?.message ?? response.status}. Nothing was saved.`)
  const accounts = body.result ?? []
  const account = payload?.accountId ? accounts.find(each => each.id === payload.accountId) : accounts.length === 1 ? accounts[0] : null
  if (!account) {
    const names = accounts.map(each => `${each.name} (${each.id})`).join(", ")
    throw new Error(accounts.length ? `the token can see ${accounts.length} accounts; pass {"accountId": "…"} for one of ${names}` : "the token can see no account; give it the permission Cloudflare Pages: Edit")
  }
  const file = tokenFile(config.sourceFolder)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify({ token, accountId: account.id }), { mode: 0o600 })
  notify({ status: "done", message: `Saved the token for ${account.name}` })
  return { saved: true, account: account.name }
}

/**
 * Publishes a full build to Cloudflare Pages via `wrangler pages deploy`.
 *
 * Always runs a complete build first, regardless of whether a dev server
 * happens to already be running against this config - a command's
 * context (config, notify) has no reference to a live server's own build
 * queue, and this needs to behave identically whether triggered from the
 * CLI (no server at all, see votive's runCommand) or a live "Publish"
 * button over WS. Modest redundant cost when a dev server IS already
 * running (bundle() is cheap when nothing's stale), traded for one
 * deploy command that works the same everywhere.
 *
 * Shells out to `wrangler` rather than calling Cloudflare's REST API
 * directly - Pages deploys require content-hashing every asset and
 * building a manifest in Cloudflare's specific format, which wrangler
 * already implements and maintains. `wrangler` reads
 * CLOUDFLARE_API_TOKEN/CLOUDFLARE_ACCOUNT_ID from the environment, or
 * its own login; a token saved with `cloudflare-token` (outside the
 * project, as the AT Protocol app password is) is handed to it that
 * way. None should ever be added to `config`, which isn't a place
 * secrets should live.
 *
 * @param {any} payload
 * @param {{ config: import("votive").VotiveConfig & { cloudflareProjectName?: string }, notify: (message: object) => void }} context
 */
async function deployToCloudflarePages(payload, { config, notify }) {
  notify({ status: "progress", message: "Building..." })

  // Unlike a dev server's own rebuilds, a deploy needs everything done -
  // there's no "next edit" to stay responsive for - so the deferred
  // work (image derivatives, link previews) is awaited, and the site is
  // closed: the database is a cache on disk, and this process is done
  // with it.
  const site = await votive({ ...config, verbose: false })
  await (await site.build()).deferred
  const setting = site.database.setting.getByFolder("").lastNonNull("fm_cloudflare_project")
  await site.close()

  // The Pages project, from the command's payload (`vowel deploy
  // --project-name my-site`, or a Publish button's
  // body), the root settings.md's `cloudflare_project:`, or the config an
  // embedder built.
  const projectName = payload?.projectName ?? setting ?? config.cloudflareProjectName
  if (!projectName) throw new Error("a Cloudflare Pages project name is required to deploy: set cloudflare_project in the root settings.md, or run `vowel deploy --project-name <name>`")

  // `{"dryRun": true}` builds and stops short of wrangler.
  if (payload?.dryRun) {
    notify({ status: "done", message: `Would deploy ${config.targetFolder} to Cloudflare Pages project ${projectName}` })
    return { deployed: false, projectName, dryRun: true }
  }

  const credentials = await cloudflareCredentials(config.sourceFolder)
  notify({ status: "progress", message: `Publishing ${config.targetFolder} to Cloudflare Pages...` })

  return new Promise((resolve, reject) => {
    // A saved token is handed to wrangler the way it reads one.
    const env = credentials.token ? { ...process.env, CLOUDFLARE_API_TOKEN: credentials.token, CLOUDFLARE_ACCOUNT_ID: credentials.accountId } : process.env
    const proc = spawn(
      "wrangler",
      ["pages", "deploy", config.targetFolder, "--project-name", projectName],
      { stdio: ["ignore", "pipe", "pipe"], env }
    )

    // Piped, not "inherit" - this can run with no terminal attached at
    // all (triggered over WS from a browser), so wrangler's own output
    // has to go through notify() to reach whoever's actually watching.
    proc.stdout.on("data", chunk => notify({ status: "progress", message: chunk.toString() }))
    proc.stderr.on("data", chunk => notify({ status: "progress", message: chunk.toString() }))

    proc.on("error", error => {
      if (error.code !== "ENOENT") return reject(error)
      reject(new Error("wrangler isn't installed, and deploying to Cloudflare Pages needs it. Install it with `npm install -g wrangler`, then deploy again."))
    })
    proc.on("exit", code => {
      if (code === 0) resolve({ deployed: true, projectName })
      else reject(new Error(`wrangler exited with code ${code}`))
    })
  })
}

/**
 * In vowel's default plugin list (config.js), so `vowel
 * deploy` reaches it from any project. Registering a command costs
 * nothing until it is invoked, and invoking it needs a project name,
 * so a site that deploys elsewhere never meets it.
 * @type {import("votive").VotivePlugin}
 */
const vowelDeployCloudflarePlugin = {
  name: "vowel-deploy-cloudflare",
  commands: {
    deploy: deployToCloudflarePages,
    "cloudflare-token": saveCloudflareToken
  }
}

export default vowelDeployCloudflarePlugin
export { deployToCloudflarePages, cloudflareCredentials, saveCloudflareToken, TOKEN_PAGE }
