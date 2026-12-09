import { readFile } from "node:fs/promises"
import path from "node:path"
import { parse } from "yaml"
import { deployToCloudflarePages, cloudflareCredentials, TOKEN_PAGE } from "../deploy-cloudflare/index.js"
import { publishToAtproto, passwordFile } from "../atproto/publish.js"

/**
 * `vowel publish`: the site to Cloudflare Pages, then its
 * records to AT Protocol, in that order - the pages and the well-known
 * files are live before any record points at them. A failed deploy stops
 * it there. A site with no `atproto_did` is deployed and nothing more.
 *
 * The payload is passed to both: `{"dryRun": true}` builds, reports what
 * each would do and sends nothing; `{"projectName": "…"}` overrides
 * `cloudflare_project`.
 *
 * @param {{ dryRun?: boolean, projectName?: string } | undefined} payload
 * @param {{ config: import("votive").VotiveConfig, notify: (message: object) => void }} context
 */
async function publish(payload, context) {
  const cloudflare = await deployToCloudflarePages(payload, context)
  const atproto = await publishToAtproto({ ...payload, optional: true }, context)
  return { cloudflare, atproto }
}

/**
 * `publish-status`: what a publish would do, and whether it can, for a
 * Publish button to show before it is pressed: the Pages project and
 * the domain, the AT Protocol account, and how each would sign in. Read
 * from the root settings.md's frontmatter, where all four keys are
 * read (they are root-only), without a build. Never returns a secret.
 * @param {unknown} _
 * @param {{ config: import("votive").VotiveConfig }} context
 */
async function publishStatus(_, { config }) {
  const text = await readFile(path.join(config.sourceFolder, "settings.md"), "utf-8").catch(() => "")
  const yaml = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
  const settings = (() => {
    try { return (yaml && parse(yaml)) || {} } catch { return {} }
  })()
  const words = (value) => (typeof value === "string" && value.trim()) || null
  const cloudflare = await cloudflareCredentials(config.sourceFolder)
  const did = words(settings.atproto_did)
  const password = Boolean(process.env.ATPROTO_APP_PASSWORD) || await readFile(passwordFile(config.sourceFolder), "utf-8").then(saved => Boolean(saved.trim()), () => false)
  return {
    name: words(settings.name),
    domain: words(settings.domain),
    projectName: words(settings.cloudflare_project) ?? config.cloudflareProjectName ?? null,
    cloudflare: { signedIn: cloudflare.via, tokenPage: TOKEN_PAGE },
    atproto: did ? { did, signedIn: password, passwordPage: "https://bsky.app/settings/app-passwords" } : null
  }
}

/**
 * In vowel's default plugin list (config.js), beside the two commands it
 * runs.
 * @type {import("votive").VotivePlugin}
 */
const vowelPublishPlugin = {
  name: "vowel-publish",
  commands: { publish, "publish-status": publishStatus }
}

export default vowelPublishPlugin
export { publish, publishStatus }
