import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { fetchResponses } from "../plugins/atproto/responses.js"

/**
 * AT Protocol responses (per Sam, Nov 20): found through Constellation,
 * fetched from each author's PDS, written to the URL store, shown on the
 * page. The network is a stub, answering in the shapes Constellation
 * gave in tasks/1-proposed/atproto-responses.md.
 */

const page = "https://example.com/blog/post"
const reply = { did: "did:plc:reply", collection: "app.bsky.feed.post", rkey: "3reply" }
const like = { did: "did:plc:liker", collection: "app.bsky.feed.like", rkey: "3like" }
const hidden = { did: "did:plc:troll", collection: "app.bsky.feed.post", rkey: "3troll" }

function stubNetwork() {
  const json = (body) => ({ ok: true, status: 200, json: async () => body })
  return async (input) => {
    const url = new URL(String(input))
    if (url.host === "constellation.microcosm.blue" && url.pathname === "/links/all") {
      return json(url.searchParams.get("target") === page
        ? { links: { "app.bsky.feed.post": { ".embed.external.uri": { records: 2, distinct_dids: 2 } }, "app.bsky.feed.like": { ".subject.uri": { records: 0, distinct_dids: 0 } }, "app.bsky.feed.repost": { ".subject.uri": { records: 1, distinct_dids: 1 } } } }
        : { links: {} })
    }
    if (url.pathname === "/xrpc/blue.microcosm.links.getBacklinks") {
      const source = url.searchParams.get("source")
      if (source === "app.bsky.feed.post:embed.external.uri") return json({ total: 2, records: [reply, hidden], cursor: null })
      return json({ total: 0, records: [], cursor: null })
    }
    if (url.host === "plc.directory") {
      const did = url.pathname.slice(1)
      return json({ alsoKnownAs: [`at://${did.slice(8)}.example`], service: [{ id: "#atproto_pds", serviceEndpoint: "https://pds.example" }] })
    }
    if (url.host === "pds.example") {
      const rkey = url.searchParams.get("rkey")
      if (rkey === "3reply") return json({ value: { text: "Lovely post!", createdAt: "2026-03-05T10:00:00Z" } })
      if (rkey === "3troll") return json({ value: { text: "Spam.", createdAt: "2026-03-06T10:00:00Z" } })
    }
    return { ok: false, status: 404, json: async () => ({}) }
  }
}

test("fetch writes a page's responses to the URL store, logs the new ones, and the page shows them, leaving out what atproto_hide names", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-responses-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-responses-sys-"))
  const files = {
    "settings.md": "---\nname: Site\ndomain: example.com\natproto_responses:\n  - app.bsky.feed.post\n  - app.bsky.feed.like\natproto_hide:\n  - did:plc:troll\n---\n",
    "home.md": "# Home\n",
    "blog/post.md": "# Post\n\nText.\n"
  }
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  const config = createConfig(sourceFolder, { targetFolder: path.join(systemFolder, "out"), databasePath: path.join(systemFolder, "db"), cacheDirectory: path.join(systemFolder, "c"), logging: "silent", atprotoFetch: stubNetwork() })
  try {
    const messages = []
    const result = await fetchResponses(undefined, { config, notify: ({ message }) => messages.push(message) })
    assert.deepEqual(result, { total: 2, fresh: 2 }, "the reply and the hidden one; the repost isn't collected")
    assert.ok(messages.some(message => message === "new  /blog/post: app.bsky.feed.post from reply.example: Lovely post!"), messages.join("\n"))
    const stored = await readFile(path.join(sourceFolder, "$links", "vowel-atproto-responses.yaml"), "utf-8")
    assert.match(stored, /^url: vowel:atproto-responses\n/)

    const again = await fetchResponses(undefined, { config, notify: () => {} })
    assert.equal(again.fresh, 0, "nothing new the second time")

    const site = await votive(config)
    try {
      await (await site.build()).deferred
      const html = await readFile(path.join(systemFolder, "out", "blog", "post.html"), "utf-8")
      assert.match(html, /<section id=responses><ul><li><article itemscope><p><a href=https:\/\/bsky\.app\/profile\/did:plc:reply\/post\/3reply target=_blank rel="external noopener noreferrer">@reply\.example<\/a>(<\/p>)?<time [^>]*>March 5, 2026<\/time><p>Lovely post!<\/article><\/ul><\/section>/)
      assert.doesNotMatch(html, /Spam/, "atproto_hide")
      assert.doesNotMatch(await readFile(path.join(systemFolder, "out", "index.html"), "utf-8"), /id=responses/, "a page with none has no section")
    } finally {
      await site.close()
    }
  } finally {
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
