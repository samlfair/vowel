import path from "node:path"
import { styleText } from "node:util"
import { secretDepth } from "../../secretPaths.js"

/** @import * as Votive from "votive" */

/**
 * Where your secret pages are. A page under a `##` segment is published
 * at a hashed url that nothing on the site links to, so the author needs
 * another way to find it: every build prints each one, file and url,
 * when it first sees it - every one at the first pass, then each new one
 * (or a renamed one, whose url changed) as it appears. A secret folder
 * is printed once, as its index page's url, and not its pages, which
 * could be thousands (per Sam, Dec 11).
 *
 * **Every build, CI included** (per Sam, Nov 5 2026). It used to be the
 * dev server's alone, to keep the urls out of logs that might be public.
 * That was theatre: a secret page's url is an unkeyed hash of its source
 * path, so whoever has the source has the url, and hiding it from a log
 * suggested a protection that isn't there. Only `logging: "silent"`
 * turns it off.
 *
 * It is a stub enumerator that declares no stubs: the one hook that runs
 * on every pass and can list pages. It lists only the hidden ones - a
 * secret page is always hidden (markdown/index.js) - so a pass costs an
 * indexed query, not a listing of the site.
 */

/**
 * What has been printed, per site: the config votive hands every pass
 * is the same object for the life of a site, so a reopened project (the
 * desktop app) prints its pages again.
 * @type {WeakMap<object, Set<string>>}
 */
const announced = new WeakMap()

/**
 * @param {string | undefined} domain
 * @param {string} prettyURL
 */
function pageURL(domain, prettyURL) {
  if (typeof domain !== "string" || !domain) return prettyURL
  const base = domain.startsWith("http") ? domain : `https://${domain}`
  return new URL(prettyURL, base).href
}

/** @type {Votive.ProcessorStubs} */
function createStubs({ api, settings, config }) {
  if (config.logging === "silent") return []

  const seen = announced.get(config) ?? new Set()
  announced.set(config, seen)

  const hidden = api.targets({ folder: "", recursive: true, query: { hidden: true } })
  const pages = hidden.filter(target => (
    target.extension === ".html"
    && target.write !== false
    && typeof target.source === "string"
    && secretDepth(target.source) === target.source.split(path.sep).length - 1
  ))
  const domain = settings.lastNonNull("fm_domain")
  const fresh = pages
    .map(page => ({ source: page.source, url: pageURL(domain, page.metadata.prettyURL) }))
    .filter(({ source, url }) => !seen.has(`${source} ${url}`))
    .sort((a, b) => a.source < b.source ? -1 : a.source > b.source ? 1 : 0)

  for (const { source, url } of fresh) {
    seen.add(`${source} ${url}`)
    console.info(`${styleText("dim", "secret:")} ${styleText("yellow", source)} ${styleText("dim", "→")} ${styleText("cyan", url)}`)
  }
  return []
}

/** @type {Votive.VotivePlugin} */
const vowelSecretPagesPlugin = {
  name: "vowel-secret-pages",
  processors: [{ createStubs }]
}

export default vowelSecretPagesPlugin
