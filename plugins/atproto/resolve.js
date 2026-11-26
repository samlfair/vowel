import { promises as dns } from "node:dns"
import path from "node:path"
import sharp from "sharp"
import { resolvePDS } from "./lexicons.js"
import { recordFromWebURL } from "./appURLs.js"

/**
 * What the mapper can't do on its own, done at publish (per Sam, Nov 20):
 * a blob field filled from a file, and a strongRef field filled from a
 * post's url. The mapper is synchronous and knows only the lexicon, so it
 * leaves a marker in the record - `{ $vowelBlob }` or
 * `{ $vowelStrongRef }` - and resolveMarkers swaps each for the real
 * value, reading the file or asking the network. Generic: any lexicon's
 * blob or strongRef field, driven by the lexicon's own `accept` and
 * `maxSize`.
 */

const TIMEOUT = 10_000

/** A record url Vowel can read: at:// with a DID or a handle. A web url is the app table's (appURLs.js). */
const AT_URI = /^at:\/\/([^/]+)\/([^/]+)\/([^/?#]+)$/

/**
 * The repo, collection and record key a written url names, or undefined:
 * an AT-URI, or a web url one of the hard-coded app conventions knows
 * (a bsky.app post).
 * @param {string} written - `at://…` or `https://bsky.app/profile/…/post/…`
 * @returns {{ repo: string, collection: string, rkey: string } | undefined}
 */
function parseRecordURL(written) {
  const value = written.trim()
  const fromApp = recordFromWebURL(value)
  if (fromApp) return fromApp
  const at = value.match(AT_URI)
  if (at) return { repo: at[1], collection: at[2], rkey: at[3] }
  return undefined
}

/**
 * A handle's DID: its HTTPS well-known file, else its DNS TXT record, the
 * two ways the protocol allows. A DID is returned as it is.
 * @param {string} handle
 * @param {{ fetch?: typeof fetch, resolveTxt?: (name: string) => Promise<string[][]> }} [options]
 */
async function resolveHandle(handle, { fetch = globalThis.fetch, resolveTxt = dns.resolveTxt } = {}) {
  if (handle.startsWith("did:")) return handle
  const name = handle.replace(/^@/, "").toLowerCase()
  const fromWellKnown = await fetch(`https://${name}/.well-known/atproto-did`, { signal: AbortSignal.timeout(TIMEOUT) })
    .then(response => response.ok ? response.text() : "")
    .then(text => text.trim())
    .catch(() => "")
  if (fromWellKnown.startsWith("did:")) return fromWellKnown
  const records = await resolveTxt(`_atproto.${name}`).catch(() => [])
  const did = records.map(parts => parts.join("")).find(text => text.startsWith("did="))
  if (did) return did.slice("did=".length)
  throw new Error(`can't resolve the handle ${name}`)
}

/**
 * A strongRef for a written url: the record's AT-URI and its CID now,
 * from its own PDS. A strongRef names one version, so this is resolved
 * at publish, when the record is written.
 * @param {string} written
 * @param {{ fetch?: typeof fetch, resolveTxt?: any }} [options]
 * @returns {Promise<{ uri: string, cid: string }>}
 */
async function resolveStrongRef(written, options = {}) {
  const fetch = options.fetch ?? globalThis.fetch
  const parsed = parseRecordURL(written)
  if (!parsed) throw new Error(`${written} is not a record's url (at://… or a bsky.app post)`)
  const did = await resolveHandle(parsed.repo, options)
  const pds = await resolvePDS(did, { fetch })
  const url = new URL("/xrpc/com.atproto.repo.getRecord", pds)
  url.search = new URLSearchParams({ repo: did, collection: parsed.collection, rkey: parsed.rkey }).toString()
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error(`${written} couldn't be fetched: ${response.status}`)
  const { uri, cid } = await response.json()
  if (typeof uri !== "string" || typeof cid !== "string") throw new Error(`${written} came back without a uri and cid`)
  return { uri, cid }
}

/** A file's media type from its extension. */
const MEDIA_TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".mp4": "video/mp4" }

// Whether a lexicon's `accept` list takes a media type: exactly, by its kind
// (image/ and a star), or any type (a star over a star).
const accepts = (accept, mimeType) => accept.some(pattern => pattern === "*/*" || pattern === mimeType || (pattern.endsWith("/*") && mimeType.startsWith(pattern.slice(0, -1))))

/** The widths a too-large image is tried at, largest first. */
const WIDTHS = [2000, 1600, 1200, 1000, 800, 600, 400]

/**
 * A file's bytes as the blob a lexicon field takes: as they are when its
 * type is accepted and it fits `maxSize`; otherwise, for an image, sharp
 * converts it to an accepted type (its own, else JPEG, PNG or WebP) and
 * shrinks it until it fits. Undefined when it can't be made to fit.
 * @param {Buffer} bytes
 * @param {string} file - its path, for its type
 * @param {{ accept?: string[], maxSize?: number }} limits - the lexicon's
 * @returns {Promise<{ bytes: Buffer, mimeType: string } | undefined>}
 */
async function fitBlob(bytes, file, { accept = ["*/*"], maxSize = Infinity }) {
  const own = MEDIA_TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream"
  if (accepts(accept, own) && bytes.length <= maxSize) return { bytes, mimeType: own }
  if (!own.startsWith("image/") || own === "image/svg+xml") return undefined
  const targets = [own, "image/jpeg", "image/png", "image/webp"].filter((type, index, all) => all.indexOf(type) === index && accepts(accept, type))
  const mimeType = targets[0]
  if (!mimeType) return undefined
  const format = mimeType.split("/")[1]
  for (const width of WIDTHS) {
    const converted = await sharp(bytes).resize({ width, withoutEnlargement: true }).toFormat(format, { quality: 80 }).toBuffer()
    if (converted.length <= maxSize) return { bytes: converted, mimeType }
  }
  return undefined
}

/**
 * The record with every marker resolved: a `{ $vowelBlob }` becomes a
 * blob reference (CID computed here, the bytes kept for upload), a
 * `{ $vowelStrongRef }` a `{ uri, cid }`. A marker that can't be
 * resolved leaves its top-level property out, or, when that property is
 * required, the whole record.
 * @param {Record<string, any>} record
 * @param {{ required?: string[], readFile: (urlPath: string) => Promise<Buffer>, blobCID: (bytes: Buffer) => string, fetch?: typeof fetch, resolveTxt?: any }} options
 * @returns {Promise<{ record?: Record<string, any>, uploads: Map<string, { bytes: Buffer, mimeType: string }>, problems: string[], ignored?: string }>}
 */
async function resolveMarkers(record, options) {
  const uploads = new Map()
  const problems = []

  /** @returns {Promise<any>} the value, or undefined when it can't be resolved */
  async function resolve(value) {
    if (Array.isArray(value)) {
      const items = await Promise.all(value.map(resolve))
      return items.includes(undefined) ? undefined : items
    }
    if (!value || typeof value !== "object") return value
    if ("$vowelBlob" in value) {
      try {
        const bytes = await options.readFile(value.$vowelBlob)
        const blob = await fitBlob(bytes, value.$vowelBlob, value)
        if (!blob) {
          problems.push(`${value.$vowelBlob} can't be made a ${(value.accept ?? []).join(" or ") || "file"} under ${value.maxSize} bytes`)
          return undefined
        }
        const cid = options.blobCID(blob.bytes)
        uploads.set(cid, blob)
        return { $type: "blob", ref: { $link: cid }, mimeType: blob.mimeType, size: blob.bytes.length }
      } catch (error) {
        problems.push(`${value.$vowelBlob} couldn't be read: ${error.message}`)
        return undefined
      }
    }
    if ("$vowelStrongRef" in value) {
      try {
        return await resolveStrongRef(value.$vowelStrongRef, options)
      } catch (error) {
        problems.push(error.message)
        return undefined
      }
    }
    const entries = await Promise.all(Object.entries(value).map(async ([key, inner]) => [key, await resolve(inner)]))
    return entries.some(([, inner]) => inner === undefined) ? undefined : Object.fromEntries(entries)
  }

  const entries = await Promise.all(Object.entries(record).map(async ([key, value]) => [key, await resolve(value)]))
  const missing = entries.filter(([, value]) => value === undefined).map(([key]) => key)
  const requiredMissing = missing.filter(key => (options.required ?? []).includes(key))
  if (requiredMissing.length) return { uploads: new Map(), problems, ignored: `its required ${requiredMissing.join(", ")} couldn't be filled` }
  const resolved = Object.fromEntries(entries.filter(([, value]) => value !== undefined))
  return { record: resolved, uploads, problems }
}

/**
 * The blob CIDs a record value refers to, anywhere in it.
 * @param {unknown} value
 * @returns {string[]}
 */
function blobCIDs(value) {
  if (Array.isArray(value)) return value.flatMap(blobCIDs)
  if (!value || typeof value !== "object") return []
  if (value.$type === "blob" && typeof value.ref?.$link === "string") return [value.ref.$link]
  return Object.values(value).flatMap(blobCIDs)
}

export { parseRecordURL, resolveHandle, resolveStrongRef, fitBlob, resolveMarkers, blobCIDs }
