import { mkdtemp, rm, readFile, writeFile, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import YAML from "yaml"
import votive from "votive"
import { siteOrigin, pageRecordURI } from "./record.js"
import { pageSettingsFolder } from "./publish.js"
import { isListedPage } from "../../utils.js"

/**
 * Responses to a site's pages from AT Protocol (per Sam, Nov 20): every
 * record anywhere that links a page's url or its record, found through a
 * backlink index (Constellation, which indexes every collection, so no
 * lexicon is Vowel's), and fetched from each author's own PDS. A
 * convenience, kept outside votive: `vowel --command fetch` writes what
 * it found into the URL store as one entry, and the html plugin reads it
 * with `api.url()` like a link preview. Not run by `publish`, so the
 * author sees responses in the preview before they are deployed; the
 * dev server runs it in the background when it starts.
 *
 * The root settings.md switches it on: `atproto_responses:` lists the
 * collections to collect (`app.bsky.feed.post`, `app.bsky.feed.like`),
 * and `atproto_hide:` the DIDs or AT-URIs never to show.
 */

/** The store entry's key: not http(s), so votive never fetches it. */
const RESPONSES_KEY = "vowel:atproto-responses"

/** The entry's file, in the URL store. */
const RESPONSES_FILE = "vowel-atproto-responses.yaml"

const INDEX = "https://constellation.microcosm.blue"
const TIMEOUT = 10_000
/** At most this many linking records per page and source, so a viral page can't stall a fetch. */
const MAX_PER_SOURCE = 300

/**
 * Asks Constellation for JSON. A generic User-Agent, as it asks, and
 * never the author's details.
 * @param {string} pathname - with its query
 * @param {typeof fetch} fetchImpl
 */
async function askIndex(pathname, fetchImpl) {
  const response = await fetchImpl(new URL(pathname, INDEX), {
    headers: { Accept: "application/json", "User-Agent": "Vowel (+https://vowel.cc)" },
    signal: AbortSignal.timeout(TIMEOUT)
  })
  if (!response.ok) throw new Error(`${INDEX}${pathname} answered ${response.status}`)
  return response.json()
}

/**
 * Every record in the named collections that links `subject`, as
 * `{did, collection, rkey}`: `/links/all` says which collections and
 * paths link it, and `getBacklinks` lists each, page by page.
 * @param {string} subject - a url or an AT-URI
 * @param {string[]} collections
 * @param {typeof fetch} fetchImpl
 */
async function linkingRecords(subject, collections, fetchImpl) {
  const all = await askIndex(`/links/all?target=${encodeURIComponent(subject)}`, fetchImpl)
  const sources = Object.entries(all?.links ?? {})
    .filter(([collection]) => collections.includes(collection))
    .flatMap(([collection, paths]) => Object.entries(paths)
      .filter(([, count]) => count?.records > 0)
      .map(([linkPath]) => `${collection}:${linkPath.replace(/^\./, "")}`))

  const lists = await Promise.all(sources.map(async (source) => {
    const found = []
    let cursor = null
    do {
      const query = new URLSearchParams({ subject, source, limit: "100", ...(cursor ? { cursor } : {}) })
      const page = await askIndex(`/xrpc/blue.microcosm.links.getBacklinks?${query}`, fetchImpl)
      found.push(...(page?.records ?? []))
      cursor = page?.cursor ?? null
    } while (cursor && found.length < MAX_PER_SOURCE)
    return found
  }))
  return lists.flat()
}

/**
 * A DID's PDS and handle, from its DID document.
 * @param {string} did
 * @param {typeof fetch} fetchImpl
 */
async function identity(did, fetchImpl) {
  const documentURL = did.startsWith("did:plc:")
    ? new URL(`/${did}`, "https://plc.directory")
    : did.startsWith("did:web:") ? `https://${decodeURIComponent(did.slice("did:web:".length))}/.well-known/did.json` : undefined
  if (!documentURL) throw new Error(`can't resolve ${did}`)
  const response = await fetchImpl(documentURL, { signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error(`resolving ${did} answered ${response.status}`)
  const document = await response.json()
  const pds = (document.service ?? []).find(entry => entry.id === "#atproto_pds" || entry.id === `${did}#atproto_pds`)?.serviceEndpoint
  const handle = (document.alsoKnownAs ?? []).find(name => name.startsWith("at://"))?.slice("at://".length)
  if (!pds) throw new Error(`${did} names no PDS`)
  return { pds, handle }
}

/**
 * One response as the page shows it: who, when, and its text when it
 * has some (a reply), from the record's own common names. A record with
 * no text (a like, a repost) is counted instead.
 * @param {{ did: string, collection: string, rkey: string }} ref
 * @param {any} value - the record
 * @param {string | undefined} handle
 */
function responseOf(ref, value, handle) {
  const text = [value?.text, value?.content].find(candidate => typeof candidate === "string" && candidate.trim())
  return {
    uri: `at://${ref.did}/${ref.collection}/${ref.rkey}`,
    did: ref.did,
    ...(handle ? { handle } : {}),
    collection: ref.collection,
    ...(typeof value?.createdAt === "string" ? { createdAt: value.createdAt } : {}),
    ...(text ? { text: text.trim() } : {})
  }
}

/**
 * The site's pages and the settings the fetch needs, from one build.
 * @param {import("votive").VotiveConfig} config
 */
async function collectSubjects(config) {
  const scratch = await mkdtemp(path.join(tmpdir(), "vowel-responses-"))
  try {
    const site = await votive({ ...config, verbose: false, databasePath: path.join(scratch, ".votive.db"), targetFolder: path.join(scratch, "output") })
    try {
      await (await site.build({ defer: false })).deferred
      const root = site.database.setting.getByFolder("")
      const origin = siteOrigin(root.lastNonNull("fm_domain"))
      // A list, read at the root: lastNonNull would give its last item.
      const collections = root.raw("fm_atproto_responses")?.[0] ?? []
      const pages = site.database.target.getAll().filter(isListedPage).map(target => {
        const record = pageRecordURI(target, site.database.setting.getByFolder(pageSettingsFolder(target.path))).uri
        const subjects = [origin ? new URL(target.metadata.prettyURL, origin).href : undefined, record].filter(subject => typeof subject === "string")
        return { url: target.metadata.prettyURL, subjects }
      })
      return { collections: Array.isArray(collections) ? collections : [], pages }
    } finally {
      await site.close()
    }
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
}

/**
 * `vowel --command fetch`: finds and fetches every page's responses and
 * writes them to the URL store, logging each one that is new since the
 * last fetch. A site without `atproto_responses:` is skipped.
 * @param {unknown} payload
 * @param {{ config: import("votive").VotiveConfig & { atprotoFetch?: typeof fetch }, notify: (message: object) => void }} context
 */
async function fetchResponses(payload, { config, notify }) {
  const fetchImpl = config.atprotoFetch ?? globalThis.fetch
  notify({ status: "progress", message: "Building..." })
  const { collections, pages } = await collectSubjects(config)
  if (!collections.length) {
    notify({ status: "done", message: "No atproto_responses in settings.md; nothing to fetch" })
    return { skipped: true }
  }

  notify({ status: "progress", message: `Looking for responses to ${pages.length} pages...` })
  const identities = new Map()
  const identityOf = (did) => {
    if (!identities.has(did)) identities.set(did, identity(did, fetchImpl).catch(() => undefined))
    return identities.get(did)
  }

  const byPage = await Promise.all(pages.map(async (page) => {
    const found = (await Promise.all(page.subjects.map(subject => linkingRecords(subject, collections, fetchImpl).catch(error => {
      notify({ status: "progress", message: `warning  ${page.url}: ${error.message}` })
      return []
    })))).flat()
    const unique = [...new Map(found.map(ref => [`${ref.did}/${ref.collection}/${ref.rkey}`, ref])).values()]
    const responses = await Promise.all(unique.map(async (ref) => {
      const who = await identityOf(ref.did)
      if (!who) return undefined
      const url = new URL("/xrpc/com.atproto.repo.getRecord", who.pds)
      url.search = new URLSearchParams({ repo: ref.did, collection: ref.collection, rkey: ref.rkey }).toString()
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(TIMEOUT) }).catch(() => undefined)
      // A record that is gone (deleted since it was indexed) is left out.
      if (!response?.ok) return undefined
      const { value } = await response.json()
      return responseOf(ref, value, who.handle)
    }))
    const kept = responses.filter(Boolean).sort((a, b) => String(a.createdAt ?? "").localeCompare(String(b.createdAt ?? "")))
    return [page.url, kept]
  }))

  const data = { pages: Object.fromEntries(byPage.filter(([, responses]) => responses.length)) }
  const file = path.join(config.urlStore ?? path.join(config.sourceFolder, "$links"), RESPONSES_FILE)
  const before = await readFile(file, "utf-8").then(text => YAML.parse(text)?.data?.pages ?? {}, () => ({}))
  const known = new Set(Object.values(before).flat().map(response => response.uri))
  const fresh = byPage.flatMap(([url, responses]) => responses.filter(response => !known.has(response.uri)).map(response => ({ url, response })))
  fresh.forEach(({ url, response }) => notify({ status: "progress", message: `new  ${url}: ${response.collection} from ${response.handle ?? response.did}${response.text ? `: ${response.text.slice(0, 80)}` : ""}` }))

  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, YAML.stringify({ url: RESPONSES_KEY, fetched: new Date().toISOString(), data }, { lineWidth: 0 }), "utf-8")
  const total = Object.values(data.pages).flat().length
  notify({ status: "done", message: `${total} responses, ${fresh.length} new` })
  return { total, fresh: fresh.length }
}

export { fetchResponses, linkingRecords, responseOf, RESPONSES_KEY, RESPONSES_FILE }
