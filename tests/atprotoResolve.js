import test from "node:test"
import assert from "node:assert/strict"
import sharp from "sharp"
import { parseRecordURL, resolveHandle, resolveStrongRef, fitBlob, resolveMarkers, blobCIDs } from "../plugins/atproto/resolve.js"
import { blobCID } from "../plugins/atproto/publish.js"

/**
 * Blobs and strongRefs at publish (per Sam, Nov 20): the mapper marks
 * them, resolve.js fills them in. The network is a stub here.
 */

/** A fetch that answers from a table of url → JSON or text. */
function stubFetch(table) {
  return async (url) => {
    const key = String(url)
    if (!(key in table)) return { ok: false, status: 404, json: async () => ({}), text: async () => "" }
    const body = table[key]
    return { ok: true, status: 200, json: async () => body, text: async () => typeof body === "string" ? body : JSON.stringify(body) }
  }
}

const did = "did:plc:abc123"
const pds = "https://pds.example.com"
const network = stubFetch({
  "https://alice.example/.well-known/atproto-did": did,
  [`https://plc.directory/${did}`]: { service: [{ id: "#atproto_pds", serviceEndpoint: pds }] },
  [`${pds}/xrpc/com.atproto.repo.getRecord?repo=${encodeURIComponent(did)}&collection=app.bsky.feed.post&rkey=3kxyz`]: { uri: `at://${did}/app.bsky.feed.post/3kxyz`, cid: "bafyreirecord", value: {} }
})

test("parseRecordURL: a bsky.app post and an at:// uri, by DID or handle", () => {
  assert.deepEqual(parseRecordURL("https://bsky.app/profile/alice.example/post/3kxyz"), { repo: "alice.example", collection: "app.bsky.feed.post", rkey: "3kxyz" })
  assert.deepEqual(parseRecordURL(`at://${did}/app.bsky.feed.like/3kabc`), { repo: did, collection: "app.bsky.feed.like", rkey: "3kabc" })
  assert.equal(parseRecordURL("https://example.com/post"), undefined)
})

test("resolveHandle: the well-known file, else DNS, and a DID as it is", async () => {
  assert.equal(await resolveHandle("alice.example", { fetch: network }), did)
  assert.equal(await resolveHandle("@bob.example", { fetch: stubFetch({}), resolveTxt: async (name) => name === "_atproto.bob.example" ? [["did=did:plc:bob"]] : [] }), "did:plc:bob")
  assert.equal(await resolveHandle(did, { fetch: stubFetch({}) }), did)
  await assert.rejects(resolveHandle("nobody.example", { fetch: stubFetch({}), resolveTxt: async () => [] }), /can't resolve the handle nobody\.example/)
})

test("resolveStrongRef: a post's url is its AT-URI and its CID now", async () => {
  assert.deepEqual(await resolveStrongRef("https://bsky.app/profile/alice.example/post/3kxyz", { fetch: network }), { uri: `at://${did}/app.bsky.feed.post/3kxyz`, cid: "bafyreirecord" })
})

test("fitBlob: as it is when it fits, converted and shrunk when it doesn't, nothing when it can't", async () => {
  const png = await sharp({ create: { width: 1800, height: 1200, channels: 3, background: "#ff8800" } }).png().toBuffer()
  assert.deepEqual(await fitBlob(png, "/a.png", { accept: ["image/*"] }), { bytes: png, mimeType: "image/png" })
  const jpeg = await fitBlob(png, "/a.png", { accept: ["image/jpeg"], maxSize: 1_000_000 })
  assert.equal(jpeg.mimeType, "image/jpeg")
  assert.ok(jpeg.bytes.length <= 1_000_000)
  const small = await fitBlob(png, "/a.png", { accept: ["image/png"], maxSize: 2_000 })
  assert.ok(!small || small.bytes.length <= 2_000)
  assert.equal(await fitBlob(Buffer.from("%PDF"), "/a.pdf", { accept: ["image/*"] }), undefined)
})

test("resolveMarkers: blobs and strongRefs filled in; one that fails leaves its property out, or the record when it's required", async () => {
  const png = await sharp({ create: { width: 20, height: 20, channels: 3, background: "#000" } }).png().toBuffer()
  const options = { readFile: async (urlPath) => { if (urlPath !== "/cover.png") throw new Error("missing"); return png }, blobCID, fetch: network, resolveTxt: async () => [] }
  const { record, uploads, problems } = await resolveMarkers({
    $type: "com.example.thing",
    cover: { $vowelBlob: "/cover.png", accept: ["image/png"], maxSize: 1_000_000 },
    subject: { $vowelStrongRef: "https://bsky.app/profile/alice.example/post/3kxyz" },
    optional: { $vowelBlob: "/missing.png", accept: ["*/*"], maxSize: Infinity }
  }, { ...options, required: ["cover", "subject"] })
  assert.deepEqual(record.cover, { $type: "blob", ref: { $link: blobCID(png) }, mimeType: "image/png", size: png.length })
  assert.deepEqual(record.subject, { uri: `at://${did}/app.bsky.feed.post/3kxyz`, cid: "bafyreirecord" })
  assert.equal("optional" in record, false, "an optional one that failed is left out")
  assert.deepEqual([...uploads.keys()], [blobCID(png)])
  assert.equal(problems.length, 1)
  assert.deepEqual(blobCIDs(record), [blobCID(png)])

  const required = await resolveMarkers({ cover: { $vowelBlob: "/missing.png", accept: ["*/*"], maxSize: Infinity } }, { ...options, required: ["cover"] })
  assert.match(required.ignored, /required cover/)
})
