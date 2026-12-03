import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A paragraph that is only a path is a card or a listing, and its path
 * is Vowel's own (per Sam, Nov 20): `/` a published path, `./` and
 * `../` a source path from the page's file, `~/` a source path from the
 * project's root. A bare `x.md` is text.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-directive-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-directive-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const site = await votive(createConfig(sourceFolder, {
    targetFolder,
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "silent"
  }))
  try {
    for (const [file, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
      await writeFile(path.join(sourceFolder, file), text)
    }
    await (await site.build()).deferred
    const page = (file) => readFile(path.join(targetFolder, file), "utf-8")
    const content = async (file) => (await page(file)).match(/<section id=content>.*?<\/section>/s)[0]
    await run({ content, page })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const card = (href) => new RegExp(`<article class="[^"]*reference"itemscope><h1><a href=${href} rel=bookmark>`, "g")
const count = (html, pattern) => [...html.matchAll(pattern)].length

test("a card names a source file with its extension, from the page or from the project's root", async () => {
  await withSite({
    "home.md": "# Home\n\n./hello-world.md\n\n./blog/post.md\n\n~/blog/post.md\n\n/hello-world\n",
    "hello-world.md": "# Hello World\n",
    "blog/post.md": "# A Post\n",
    "blog/other.md": "# Other\n\n../hello-world.md\n\n./post.md\n\n~/hello-world.md\n"
  }, async ({ content }) => {
    const home = await content("index.html")
    assert.equal(count(home, card("/hello-world")), 2, "./hello-world.md and /hello-world")
    assert.equal(count(home, card("/blog/post")), 2, "./blog/post.md and ~/blog/post.md")
    const other = await content("blog/other.html")
    assert.equal(count(other, card("/hello-world")), 2, "../hello-world.md and ~/hello-world.md")
    assert.equal(count(other, card("/blog/post")), 1)
    assert.doesNotMatch(other, /<p>(\.\.\/|\.\/|~\/)/, "every path became a card")
  })
})

test("a bare path is text, and a published path with a source's extension names nothing", async () => {
  await withSite({
    "home.md": "# Home\n\nhello-world.md\n\n/hello-world.md\n",
    "hello-world.md": "# Hello World\n"
  }, async ({ content }) => {
    const home = await content("index.html")
    assert.match(home, /<p>hello-world\.md/)
    assert.match(home, /<p>\/hello-world\.md/)
  })
})

test("a listing from the project's root: ~/blog/* is ./blog/* from anywhere", async () => {
  await withSite({
    "home.md": "# Home\n",
    "blog/post.md": "# A Post\n",
    "notes/deep/page.md": "# Deep\n\n~/blog/*\n"
  }, async ({ content }) => {
    assert.match(await content("notes/deep/page.html"), /<ul class="[^"]*"><li><article [^>]*><h1><a href=\/blog\/post rel=bookmark>/)
  })
})

test("a card shows the title, date, image and description, then the page's own frontmatter; ?properties picks and orders them", async () => {
  await withSite({
    "home.md": "# Home\n\n/blog/*\n\n/blog/*?properties=client,title\n\n/blog/post?properties=date\n",
    "blog/post.md": "---\ndate: 2026-03-04\ndescription: About the post.\nclient: Acme\nstatus: growing\nstatus_note: \nsite: https://example.org\n---\n# A Post\n"
  }, async ({ content }) => {
    const home = await content("index.html")
    const cards = [...home.matchAll(/<article[^>]*>(.*?)<\/article>/g)].map(match => match[1])
    assert.equal(cards.length, 3)
    assert.match(cards[0], /^<h1><a href=\/blog\/post rel=bookmark>A Post<\/a><\/h1><time [^>]*>March 4, 2026<\/time><p itemprop=description>About the post\.<dl class=fm_client><dt>client<dd>Acme<\/dl><dl class=fm_status><dt>status<dd>growing<\/dl><dl class=fm_site><dt>site<dd>https:\/\/example\.org<\/dl>$/, "the defaults, then the page's frontmatter in order, the title the link; a url is text, since the title's link covers the card")
    assert.match(cards[1], /^<dl class=fm_client><dt>client<dd>Acme<\/dl><h1><a href=\/blog\/post rel=bookmark>A Post<\/a><\/h1>$/, "?properties picks and orders")
    assert.match(cards[2], /^<h1><a href=\/blog\/post rel=bookmark>A Post<\/a><\/h1><time [^>]*>March 4, 2026<\/time>$/, "a single card takes ?properties too, and its title comes first when they leave it out")
    assert.doesNotMatch(home, /<a [^>]*><article/, "no card is inside its link")
  })
})

test("a frontmatter value that names a page renders as its card, on the page but not on the page's own card", async () => {
  await withSite({
    "home.md": "# Home\n\n/blog/*\n",
    "about.md": "# About\n",
    "blog/post.md": "---\nrelated: ../about.md\nsee_also:\n  - ~/about.md\n  - /about\nsource: ./notes.md\n---\n# A Post\n"
  }, async ({ content, page }) => {
    const post = (await page("blog/post.html")).match(/<main.*<\/main>/s)[0]
    assert.match(post, /<dl class=fm_related><dt>related<dd><article class="[^"]*reference"itemscope><h1><a href=\/about rel=bookmark>/)
    assert.equal([...post.matchAll(/<li><article [^>]*><h1><a href=\/about rel=bookmark>/g)].length, 2, "each item of a list")
    assert.match(post, /<dl class=fm_source><dt>source<dd>\.\/notes\.md<\/dl>/, "a path to nothing stays text")
    const home = await content("index.html")
    assert.match(home, /<dl class=fm_related><dt>related<dd>\.\.\/about\.md<\/dl>/, "a card's properties stay text")
  })
})
