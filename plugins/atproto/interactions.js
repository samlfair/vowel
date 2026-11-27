import { mkdtemp, rm, readFile, writeFile, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import YAML from "yaml"
import votive from "votive"
import { siteOrigin, pageRecordURI } from "./record.js"
import { pageSettingsFolder } from "./publish.js"
import { isListedPage } from "../../utils.js"

/**
 * Interactions with a site's pages on AT Protocol (per Sam, Nov 20 and
 * 26): every record anywhere that links a page's url or its record - a
 * post that shares it, a like or a bookmark of its record, or whatever
 * lexicons come next (a recipe's suggested additions, a song's remixes,
 * a paper's citations). Found through a backlink index (Constellation,
 * which indexes every collection, so no lexicon is Vowel's) and fetched
 * from each author's own PDS. A convenience kept outside votive: `vowel
 * --command fetch` writes what it found into the URL store as one
 * entry, and the html plugin reads it with `api.url()` like a link
 * preview. Not run by `publish`, so the author sees interactions in the
 * preview before they are deployed; the dev server runs it in the
 * background when it starts.
 *
 * The root settings.md switches it on: `atproto_interactions:` lists the
 * collections to collect (`app.bsky.feed.post`, `app.bsky.feed.like`),
 * and `atproto_hide:` the DIDs or AT-URIs never to show.
 */

/** The store entry's key: not http(s), so votive never fetches it. */
const INTERACTIONS_KEY = "vowel:atproto-interactions"

/** The entry's file, in the URL store. */
const INTERACTIONS_FILE = "vowel-atproto-interactions.yaml"

const INDEX = "https://constellation.microcosm.blue"
const TIMEOUT = 10_000
/**
 * At most this many records of one collection per page (per Sam, Nov 26:
 * the feature is experimental). It bounds the work a popular page can
 * make - every record is then fetched from its author's server - and
 * the page shows at most this many of each kind.
 */
const MAX_PER_COLLECTION = 20

/**
 * Requests to the index at once. Constellation is one small public
 * server ("best-effort uptime"): every page asked at once was refused
 * with 429 for most of a 161-page site. Requests to authors' servers,
 * spread over many hosts, get a wider limit.
 */
const INDEX_CONCURRENCY = 4
const PDS_CONCURRENCY = 8

/** Tries per index request, and the longest wait between them. */
const ATTEMPTS = 4
const MAX_WAIT = 30_000

/**
 * A queue that runs at most `concurrency` tasks at once.
 * @param {number} concurrency
 * @returns {<T>(task: () => Promise<T>) => Promise<T>}
 */
function limiter(concurrency) {
  const queue = []
  const state = { active: 0 }
  const next = () => {
    if (state.active >= concurrency || !queue.length) return
    const { task, resolve, reject } = queue.shift()
    state.active++
    task().then(resolve, reject).finally(() => {
      state.active--
      next()
    })
  }
  return (task) => new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject })
    next()
  })
}

/**
 * How long to wait before trying again: the server's `Retry-After` in
 * seconds when it sends one, else 1, 2, 4 s.
 * @param {Response} response
 * @param {number} attempt - from 0
 */
function waitBefore(response, attempt) {
  const asked = Number(response.headers?.get?.("retry-after"))
  const wait = Number.isFinite(asked) && asked >= 0 ? asked * 1000 : 1000 * 2 ** attempt
  return Math.min(wait, MAX_WAIT)
}

/**
 * Asks Constellation for JSON, through the limiter, and tries again when
 * it is busy (429, 503). A generic User-Agent, as it asks, and never the
 * author's details.
 * @param {string} pathname - with its query
 * @param {{ fetchImpl: typeof fetch, index: ReturnType<typeof limiter> }} context
 */
async function askIndex(pathname, { fetchImpl, index }) {
  const url = new URL(pathname, INDEX)
  const attempt = async (tries) => {
    const response = await index(() => fetchImpl(url, {
      headers: { Accept: "application/json", "User-Agent": "Vowel (+https://vowel.cc)" },
      signal: AbortSignal.timeout(TIMEOUT)
    }))
    const busy = response.status === 429 || response.status === 503
    if (busy && tries + 1 < ATTEMPTS) {
      await new Promise(resolve => setTimeout(resolve, waitBefore(response, tries)))
      return attempt(tries + 1)
    }
    if (!response.ok) throw new Error(`${url} answered ${response.status}`)
    return response.json()
  }
  return attempt(0)
}

/** A record's key, for telling the same record apart from another. */
const refKey = (ref) => `${ref.did}/${ref.collection}/${ref.rkey}`

/**
 * The records in the named collections that link `subject`, as
 * `{did, collection, rkey}`, at most MAX_PER_COLLECTION of each:
 * `/links/all` says which collections and paths link it, and
 * `getBacklinks` lists each path, following the cursor. A record that
 * links the page twice (its text and its card) counts once, and a
 * collection's paths are asked in turn until it has enough.
 * @param {string} subject - a url or an AT-URI
 * @param {string[]} collections
 * @param {{ fetchImpl: typeof fetch, index: ReturnType<typeof limiter> }} context
 */
async function linkingRecords(subject, collections, context) {
  const all = await askIndex(`/links/all?target=${encodeURIComponent(subject)}`, context)
  const linked = Object.entries(all?.links ?? {})
    .filter(([collection]) => collections.includes(collection))
    .map(([collection, paths]) => ({
      collection,
      sources: Object.entries(paths)
        .filter(([, count]) => count?.records > 0)
        .map(([linkPath]) => `${collection}:${linkPath.replace(/^\./, "")}`)
    }))

  /** One source's records added to `found` (keyed), following the cursor until the collection has enough. */
  const listed = async (source, found, cursor = null) => {
    const query = new URLSearchParams({ subject, source, limit: String(MAX_PER_COLLECTION), ...(cursor ? { cursor } : {}) })
    const page = await askIndex(`/xrpc/blue.microcosm.links.getBacklinks?${query}`, context)
    const more = (page?.records ?? []).filter(ref => !found.has(refKey(ref)))
    const grown = new Map([...found, ...more.map(ref => [refKey(ref), ref])].slice(0, MAX_PER_COLLECTION))
    if (!page?.cursor || grown.size >= MAX_PER_COLLECTION) return grown
    return listed(source, grown, page.cursor)
  }

  /** A collection's records: its paths in turn, each adding to what the last found. */
  const ofCollection = ({ sources }) => sources.reduce(async (previous, source) => {
    const found = await previous
    return found.size >= MAX_PER_COLLECTION ? found : listed(source, found)
  }, Promise.resolve(new Map()))

  const lists = await Promise.all(linked.map(ofCollection))
  return lists.flatMap(found => [...found.values()])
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

/** The first of a record's properties that is text with something in it, as written. */
const textOf = (value, names) => names.map(name => value?.[name]).find(candidate => typeof candidate === "string" && candidate.trim())

/** A property's size as JSON. */
const sizeOf = (value) => JSON.stringify(value)?.length ?? 0

/**
 * Properties larger than this as JSON are left out of the stored record,
 * "within reason" (per Sam): a long-form body or a large embed would
 * fill `$links` for a page that shows a few lines.
 */
const MAX_PROPERTY = 4096

/** What a record's words are, which are kept whatever their size. */
const WORDS = ["title", "name", "text", "content", "facets", "createdAt", "publishedAt", "langs"]

/**
 * A record as stored: every property, except one too large to be worth
 * keeping, while its words are always kept.
 * @param {any} value
 */
function storedRecord(value) {
  if (!value || typeof value !== "object") return {}
  return Object.fromEntries(Object.entries(value).filter(([name, property]) => WORDS.includes(name) || sizeOf(property) <= MAX_PROPERTY))
}

/**
 * What a record says, by its own common names: a title (`title` or
 * `name`), a text (`text` or `content`, a string) with its `facets`, a
 * date (`createdAt` or `publishedAt`) and its languages (`langs`). A
 * record with a title or a text is a message; one with neither (a like,
 * a bookmark) is a mark. The text is as written, untrimmed: facets count
 * bytes from its first.
 * @param {any} record
 */
function recordWords(record) {
  const date = textOf(record, ["createdAt", "publishedAt"])
  const langs = Array.isArray(record?.langs) ? record.langs.filter(lang => typeof lang === "string") : []
  return {
    title: textOf(record, ["title", "name"])?.trim(),
    text: textOf(record, ["text", "content"]),
    facets: record?.facets,
    date: date && !isNaN(Date.parse(date)) ? date : undefined,
    langs
  }
}

/**
 * One interaction as stored: who, the record's collection, and the
 * record itself (storedRecord), from which the page draws what it says.
 * @param {{ did: string, collection: string, rkey: string }} ref
 * @param {any} value - the record
 * @param {string | undefined} handle
 */
function interactionOf(ref, value, handle) {
  return {
    uri: `at://${ref.did}/${ref.collection}/${ref.rkey}`,
    did: ref.did,
    ...(handle ? { handle } : {}),
    collection: ref.collection,
    record: storedRecord(value)
  }
}

/**
 * The pages to look up, from one build: the author's own pages with a
 * url, each by its url (with a `domain`) and, when it is published as a
 * record, by its AT-URI. A generated page (a tag page, a folder index)
 * is left out: nothing shares or likes it, and it is never a record,
 * though `pageRecordURI` would give it an AT-URI - half the requests of
 * a blog's fetch were for tag pages. A hidden page is left out too: its
 * url is never sent anywhere (isListedPage).
 * @param {import("votive").VotiveConfig} config
 */
async function collectSubjects(config) {
  const scratch = await mkdtemp(path.join(tmpdir(), "vowel-interactions-"))
  try {
    const site = await votive({ ...config, verbose: false, databasePath: path.join(scratch, ".votive.db"), targetFolder: path.join(scratch, "output") })
    try {
      await (await site.build({ defer: false })).deferred
      const root = site.database.setting.getByFolder("")
      const origin = siteOrigin(root.lastNonNull("fm_domain"))
      // A list, read at the root: lastNonNull would give its last item.
      const collections = root.raw("fm_atproto_interactions")?.[0] ?? []
      const stubs = new Set(site.database.source.getStubs().map(row => row.path))
      const authored = site.database.target.getAll().filter(target => isListedPage(target) && target.source && !stubs.has(target.source))
      const pages = authored.map(target => {
        const record = pageRecordURI(target, site.database.setting.getByFolder(pageSettingsFolder(target.path))).uri
        const subjects = [origin ? new URL(target.metadata.prettyURL, origin).href : undefined, record].filter(subject => typeof subject === "string")
        return { url: target.metadata.prettyURL, subjects }
      })
      return { collections: Array.isArray(collections) ? collections : [], pages: pages.filter(page => page.subjects.length) }
    } finally {
      await site.close()
    }
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
}

/**
 * `vowel --command fetch`: finds and fetches every page's interactions
 * and writes them to the URL store, logging each one that is new since
 * the last fetch. A page that couldn't be checked - the index refused
 * or didn't answer - keeps what the last fetch found: unknown is not
 * none, and a fetch that is turned away mustn't erase the last one's
 * work. A site without `atproto_interactions:` is skipped.
 * @param {unknown} payload
 * @param {{ config: import("votive").VotiveConfig & { atprotoFetch?: typeof fetch }, notify: (message: object) => void }} context
 */
async function fetchInteractions(payload, { config, notify }) {
  const fetchImpl = config.atprotoFetch ?? globalThis.fetch
  notify({ status: "progress", message: "Building..." })
  const { collections, pages } = await collectSubjects(config)
  if (!collections.length) {
    notify({ status: "done", message: "No atproto_interactions in settings.md; nothing to fetch" })
    return { skipped: true }
  }

  const file = path.join(config.urlStore ?? path.join(config.sourceFolder, "$links"), INTERACTIONS_FILE)
  const before = await readFile(file, "utf-8").then(text => YAML.parse(text)?.data?.pages ?? {}, () => ({}))

  notify({ status: "progress", message: `Looking for interactions with ${pages.length} pages...` })
  const context = { fetchImpl, index: limiter(INDEX_CONCURRENCY) }
  const pds = limiter(PDS_CONCURRENCY)
  const identities = new Map()
  const identityOf = (did) => {
    if (!identities.has(did)) identities.set(did, pds(() => identity(did, fetchImpl)).catch(() => undefined))
    return identities.get(did)
  }

  /** One linking record, fetched from its author's server; undefined when it is gone. */
  const recordOf = async (ref) => {
    const who = await identityOf(ref.did)
    if (!who) return undefined
    const url = new URL("/xrpc/com.atproto.repo.getRecord", who.pds)
    url.search = new URLSearchParams({ repo: ref.did, collection: ref.collection, rkey: ref.rkey }).toString()
    const response = await pds(() => fetchImpl(url, { signal: AbortSignal.timeout(TIMEOUT) })).catch(() => undefined)
    // A record that is gone (deleted since it was indexed) is left out.
    if (!response?.ok) return undefined
    const { value } = await response.json()
    return interactionOf(ref, value, who.handle)
  }

  const outcomes = await Promise.all(pages.map(async (page) => {
    const lookups = await Promise.all(page.subjects.map(subject => linkingRecords(subject, collections, context).then(
      records => ({ records }),
      error => ({ error })
    )))
    const failed = lookups.find(lookup => lookup.error)
    if (failed) return { url: page.url, error: failed.error }
    // The url and the AT-URI can both find a record; it counts once,
    // and the two together still give at most MAX_PER_COLLECTION of a kind.
    const refs = lookups.flatMap(lookup => lookup.records)
    const deduplicated = [...new Map(refs.map(ref => [refKey(ref), ref])).values()]
    const unique = deduplicated.filter((ref, index) => deduplicated.slice(0, index).filter(other => other.collection === ref.collection).length < MAX_PER_COLLECTION)
    const found = await Promise.all(unique.map(recordOf))
    const dateOf = (interaction) => recordWords(interaction.record).date ?? ""
    const interactions = found.filter(Boolean).sort((a, b) => dateOf(a).localeCompare(dateOf(b)))
    return { url: page.url, interactions }
  }))

  const unchecked = outcomes.filter(outcome => outcome.error)
  if (unchecked.length) {
    notify({ status: "progress", message: `warning  ${unchecked.length} of ${pages.length} pages couldn't be checked (${unchecked[0].error.message}); what the last fetch found for them is kept` })
  }

  const byPage = outcomes.map(outcome => [outcome.url, outcome.error ? before[outcome.url] ?? [] : outcome.interactions])
  const data = { pages: Object.fromEntries(byPage.filter(([, interactions]) => interactions.length)) }
  const known = new Set(Object.values(before).flat().map(interaction => interaction.uri))
  const fresh = byPage.flatMap(([url, interactions]) => interactions.filter(interaction => !known.has(interaction.uri)).map(interaction => ({ url, interaction })))
  fresh.forEach(({ url, interaction }) => {
    const { title, text } = recordWords(interaction.record ?? {})
    const words = title ?? text?.trim()
    notify({ status: "progress", message: `new  ${url}: ${interaction.collection} from ${interaction.handle ?? interaction.did}${words ? `: ${words.slice(0, 80)}` : ""}` })
  })

  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, YAML.stringify({ url: INTERACTIONS_KEY, fetched: new Date().toISOString(), data }, { lineWidth: 0 }), "utf-8")
  const total = Object.values(data.pages).flat().length
  notify({ status: "done", message: `${total} interactions, ${fresh.length} new${unchecked.length ? `, ${unchecked.length} pages unchecked` : ""}` })
  return { total, fresh: fresh.length, unchecked: unchecked.length }
}

export { fetchInteractions, linkingRecords, interactionOf, recordWords, limiter, INTERACTIONS_KEY, INTERACTIONS_FILE }
