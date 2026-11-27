import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { fetchInteractions, limiter } from "../plugins/atproto/interactions.js"
import { recordWebURL, recordFromWebURL } from "../plugins/atproto/appURLs.js"

/**
 * AT Protocol interactions (per Sam, Nov 20 and 26): found through
 * Constellation, fetched from each author's PDS, written to the URL
 * store, shown on the page. The network is a stub, answering in the
 * shapes the live index gave (tasks/3-in-review/atproto-responses.md).
 */

const page = "https://example.com/blog/post"
const reply = { did: "did:plc:reply", collection: "app.bsky.feed.post", rkey: "3reply" }
const share = { did: "did:plc:sharer", collection: "app.bsky.feed.post", rkey: "3share" }
const bookmark = { did: "did:plc:reader", collection: "community.lexicon.bookmarks.bookmark", rkey: "3bookmark" }
const hidden = { did: "did:plc:troll", collection: "app.bsky.feed.post", rkey: "3troll" }

const shareText = "Worth reading: example.com/blog/post"
const linkStart = Buffer.byteLength("Worth reading: ")
const RECORDS = {
  "3reply": { $type: "app.bsky.feed.post", text: "Lovely post!\n\nSecond thought.", createdAt: "2026-03-05T10:00:00Z", tags: ["design", "type"], rating: 5, embed: { $type: "app.bsky.embed.record", record: { uri: "at://x" } } },
  "3share": {
    $type: "app.bsky.feed.post",
    text: shareText,
    langs: ["fr"],
    facets: [{ index: { byteStart: linkStart, byteEnd: Buffer.byteLength(shareText) }, features: [{ $type: "app.bsky.richtext.facet#link", uri: "https://example.com/blog/post" }] }],
    createdAt: "2026-03-04T10:00:00Z"
  },
  "3troll": { text: "Spam.", createdAt: "2026-03-06T10:00:00Z" },
  "3bookmark": { subject: page, createdAt: "2026-03-07T10:00:00Z" }
}

/**
 * The network, as Constellation, plc.directory and a PDS answer.
 * `options.busy` makes the index answer 429 that many times first;
 * `options.down` makes it answer 500 for every query about the page;
 * `asked` records every index query's target or subject.
 */
function stubNetwork({ busy = 0, down = false, many = 0 } = {}) {
  const asked = []
  const state = { busy }
  const json = (body) => ({ ok: true, status: 200, headers: new Headers(), json: async () => body })
  const network = async (input) => {
    const url = new URL(String(input))
    if (url.host === "constellation.microcosm.blue") {
      asked.push(url.searchParams.get("target") ?? url.searchParams.get("subject"))
      if (state.busy > 0) {
        state.busy--
        return { ok: false, status: 429, headers: new Headers({ "Retry-After": "0" }), json: async () => ({}) }
      }
      if (down) return { ok: false, status: 500, headers: new Headers(), json: async () => ({}) }
    }
    if (url.host === "constellation.microcosm.blue" && url.pathname === "/links/all") {
      return json(url.searchParams.get("target") === page
        ? { links: {
          "app.bsky.feed.post": { ".embed.external.uri": { records: 3, distinct_dids: 3 }, ".facets[].features[app.bsky.richtext.facet#link].uri": { records: 1, distinct_dids: 1 } },
          "community.lexicon.bookmarks.bookmark": { ".subject": { records: 1, distinct_dids: 1 } },
          "app.bsky.feed.repost": { ".subject.uri": { records: 1, distinct_dids: 1 } }
        } }
        : { links: {} })
    }
    if (url.pathname === "/xrpc/blue.microcosm.links.getBacklinks") {
      const source = url.searchParams.get("source")
      if (many && source === "app.bsky.feed.post:embed.external.uri") {
        // `many` posts, served in pages of the limit asked for.
        const from = Number(url.searchParams.get("cursor") ?? 0)
        const limit = Number(url.searchParams.get("limit"))
        const records = Array.from({ length: Math.min(limit, many - from) }, (_, index) => ({ did: `did:plc:fan${from + index}`, collection: "app.bsky.feed.post", rkey: `3fan${from + index}` }))
        return json({ total: many, records, cursor: from + limit < many ? String(from + limit) : null })
      }
      if (source === "app.bsky.feed.post:embed.external.uri") return json({ total: 3, records: [reply, share, hidden], cursor: null })
      // The same post, linking the page a second time from its text.
      if (source.startsWith("app.bsky.feed.post:facets")) return json({ total: 1, records: [share], cursor: null })
      if (source === "community.lexicon.bookmarks.bookmark:subject") return json({ total: 1, records: [bookmark], cursor: null })
      return json({ total: 0, records: [], cursor: null })
    }
    if (url.host === "plc.directory") {
      const did = url.pathname.slice(1)
      return json({ alsoKnownAs: [`at://${did.slice(8)}.example`], service: [{ id: "#atproto_pds", serviceEndpoint: "https://pds.example" }] })
    }
    if (url.host === "pds.example") {
      const rkey = url.searchParams.get("rkey")
      if (rkey.startsWith("3fan")) return json({ value: { text: `Fan ${rkey}`, createdAt: "2026-03-08T10:00:00Z" } })
      const record = RECORDS[rkey]
      if (record) return json({ value: record })
    }
    return { ok: false, status: 404, headers: new Headers(), json: async () => ({}) }
  }
  return { network, asked }
}

const SETTINGS = "---\nname: Site\ndomain: example.com\natproto_interactions:\n  - app.bsky.feed.post\n  - community.lexicon.bookmarks.bookmark\natproto_hide:\n  - did:plc:troll\n---\n"

/** A small site, and a config whose network is `network`. */
async function withSite(network, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-interactions-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-interactions-sys-"))
  const files = {
    "settings.md": SETTINGS,
    "home.md": "# Home\n",
    "blog/post.md": "---\ntags: [news]\n---\n\n# Post\n\nText.\n"
  }
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  const configFor = (atprotoFetch) => createConfig(sourceFolder, { targetFolder: path.join(systemFolder, "out"), databasePath: path.join(systemFolder, "db"), cacheDirectory: path.join(systemFolder, "c"), logging: "silent", atprotoFetch })
  try {
    await run({ sourceFolder, systemFolder, configFor, config: configFor(network) })
  } finally {
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

test("fetch writes a page's interactions to the URL store, logs the new ones, and asks only about the author's own pages", async () => {
  const { network, asked } = stubNetwork()
  await withSite(network, async ({ sourceFolder, config }) => {
    const messages = []
    const result = await fetchInteractions(undefined, { config, notify: ({ message }) => messages.push(message) })
    assert.deepEqual(result, { total: 4, fresh: 4, unchecked: 0 }, "the reply, the share (once, though it links twice), the bookmark and the hidden one; reposts aren't collected")
    assert.ok(messages.some(message => message === "new  /blog/post: app.bsky.feed.post from reply.example: Lovely post!\n\nSecond thought."), messages.join("\n"))
    const stored = await readFile(path.join(sourceFolder, "$links", "vowel-atproto-interactions.yaml"), "utf-8")
    assert.match(stored, /record:\n {10}\$type: app\.bsky\.feed\.post\n {10}text: "?Worth reading/, "the whole record is stored")
    assert.match(stored, /^url: vowel:atproto-interactions\n/)
    assert.ok(!asked.some(subject => /\/tags/.test(subject)), `no tag page is asked about: ${asked.join(", ")}`)
    assert.ok(asked.includes("https://example.com/blog/post"))

    const again = await fetchInteractions(undefined, { config, notify: () => {} })
    assert.equal(again.fresh, 0, "nothing new the second time")
  })
})

test("a busy index is asked again, as Retry-After says", async () => {
  const { network } = stubNetwork({ busy: 3 })
  await withSite(network, async ({ config }) => {
    const result = await fetchInteractions(undefined, { config, notify: () => {} })
    assert.equal(result.unchecked, 0)
    assert.equal(result.total, 4)
  })
})

test("a page that couldn't be checked keeps what the last fetch found", async () => {
  const { network } = stubNetwork()
  await withSite(network, async ({ sourceFolder, configFor }) => {
    await fetchInteractions(undefined, { config: configFor(network), notify: () => {} })
    const messages = []
    const { network: refusing } = stubNetwork({ down: true })
    const result = await fetchInteractions(undefined, { config: configFor(refusing), notify: ({ message }) => messages.push(message) })
    assert.deepEqual(result, { total: 4, fresh: 0, unchecked: 2 }, "both pages unchecked, the post's four kept")
    assert.ok(messages.some(message => /^warning {2}2 of 2 pages couldn't be checked .*answered 500\); what the last fetch found for them is kept$/.test(message)), messages.join("\n"))
    assert.match(await readFile(path.join(sourceFolder, "$links", "vowel-atproto-interactions.yaml"), "utf-8"), /Lovely post/)
  })
})

test("the page shows its interactions, a group per collection, marks apart from messages, leaving out what atproto_hide names", async () => {
  const { network } = stubNetwork()
  await withSite(network, async ({ systemFolder, config }) => {
    await fetchInteractions(undefined, { config, notify: () => {} })
    const site = await votive(config)
    try {
      await (await site.build()).deferred
      const html = await readFile(path.join(systemFolder, "out", "blog", "post.html"), "utf-8")
      const section = html.match(/<section id=interactions[\s\S]*?<\/section><\/section>/)?.[0] ?? ""
      assert.match(section, /^<section id=interactions aria-label=Interactions>/)
      // Posts first, as the setting lists them: every level of the NSID a
      // class, the count on the section, the name in the heading.
      assert.match(section, /<section class="collection collection_app collection_app_bsky collection_app_bsky_feed collection_app_bsky_feed_post"\s?data-count=2><h2><data value=app\.bsky\.feed\.post>Post<\/data><\/h2><ul>/)
      // Who and when both link to the record; the text in its language,
      // its facet a link.
      assert.match(section, /<li><article itemscope><header><a href=https:\/\/bsky\.app\/profile\/did:plc:sharer [^>]*><data itemprop=author value=did:plc:sharer>sharer\.example<\/data><\/a><a href=https:\/\/bsky\.app\/profile\/did:plc:sharer\/post\/3share [^>]*><time [^>]*>March 4, 2026<\/time><\/a><\/header><blockquote cite=at:\/\/did:plc:sharer\/app\.bsky\.feed\.post\/3share itemprop=text lang=fr><p>Worth reading: <a href=https:\/\/example\.com\/blog\/post [^>]*>example\.com\/blog\/post<\/a><\/blockquote><\/article>/)
      assert.match(section, /<blockquote [^>]*><p>Lovely post!<p>Second thought\.<\/blockquote>/, "a blank line is a paragraph")
      // Scalars and lists of them are properties; a structure (the embed) isn't.
      assert.match(section, /<dl class=property_tags><dt>tags<dd><ul><li>design<li>type<\/ul><\/dl><dl class=property_rating><dt>rating<dd>5<\/dl><\/article>/)
      assert.doesNotMatch(section, /property_embed|property_\$type|property_text|property_createdAt/)
      assert.ok(section.indexOf("sharer.example") < section.indexOf("reply.example"), "oldest first")
      // A bookmark has no words: a mark. Its subject is this page, so it isn't a property.
      assert.match(section, /<section class="collection collection_community collection_community_lexicon collection_community_lexicon_bookmarks collection_community_lexicon_bookmarks_bookmark"\s?data-count=1><h2><data value=community\.lexicon\.bookmarks\.bookmark>Bookmark<\/data><\/h2><ul><li itemscope><a href=https:\/\/bsky\.app\/profile\/did:plc:reader [^>]*><data itemprop=author value=did:plc:reader>reader\.example<\/data><\/a><time [^>]*>March 7, 2026<\/time><\/ul><\/section>/, "the author links to the profile in any collection; the date has no link: Vowel knows no web page for a bookmark")
      assert.doesNotMatch(html, /Spam|troll/, "atproto_hide")
      assert.doesNotMatch(html, /<div|<span|@reply/, "no divs, no spans, no @ added to a handle")
      assert.doesNotMatch(await readFile(path.join(systemFolder, "out", "index.html"), "utf-8"), /id=interactions/, "a page with none has no section")
    } finally {
      await site.close()
    }
  })
})

test("limiter runs at most its number of tasks at once, in order", async () => {
  const limit = limiter(2)
  const state = { running: 0, most: 0 }
  const order = []
  const task = (n) => async () => {
    state.running++
    state.most = Math.max(state.most, state.running)
    await new Promise(resolve => setTimeout(resolve, 5))
    order.push(n)
    state.running--
    return n
  }
  const results = await Promise.all([1, 2, 3, 4, 5].map(n => limit(task(n))))
  assert.deepEqual(results, [1, 2, 3, 4, 5])
  assert.equal(state.most, 2)
})

test("at most 20 records of a kind per page, though the index has more", async () => {
  const { network } = stubNetwork({ many: 45 })
  await withSite(network, async ({ sourceFolder, config }) => {
    const result = await fetchInteractions(undefined, { config, notify: () => {} })
    const stored = await readFile(path.join(sourceFolder, "$links", "vowel-atproto-interactions.yaml"), "utf-8")
    const posts = stored.match(/collection: app\.bsky\.feed\.post/g) ?? []
    const bookmarks = stored.match(/collection: community\.lexicon\.bookmarks\.bookmark/g) ?? []
    // 45 posts link the page through their cards; 20 are kept, and the
    // page's other path for posts isn't asked once there are enough.
    assert.equal(posts.length, 20)
    assert.equal(bookmarks.length, 1, "each kind has its own 20")
    assert.equal(result.total, 21)
  })
})

test("app urls: one table, both ways - a Bluesky post's url, and the record a url names", () => {
  assert.equal(recordWebURL("at://did:plc:abc/app.bsky.feed.post/3xyz"), "https://bsky.app/profile/did:plc:abc/post/3xyz")
  assert.equal(recordWebURL("at://did:plc:abc/community.lexicon.bookmarks.bookmark/3xyz"), undefined, "no convention, no url")
  assert.deepEqual(recordFromWebURL("https://bsky.app/profile/someone.bsky.social/post/3xyz?ref=1"), { repo: "someone.bsky.social", collection: "app.bsky.feed.post", rkey: "3xyz" })
  assert.equal(recordFromWebURL("https://example.com/post/3xyz"), undefined)
})
