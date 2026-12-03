import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * `?content=true` shows each listed page's content under its card (per
 * Sam, Nov 20): read from the page's tree, walked as that page, one level
 * deep, never the listing page itself. tasks: MINOR-listing-content.md.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-content-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-content-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const config = createConfig(sourceFolder, {
    targetFolder,
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "silent"
  })
  const site = await votive(config)
  try {
    for (const [file, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
      await writeFile(path.join(sourceFolder, file), text)
    }
    await (await site.build()).deferred
    const page = (file) => readFile(path.join(targetFolder, file), "utf-8")
    const content = async (file) => (await page(file)).match(/<section id=content>.*?<\/section>(?=<\/main>|<section id=backlinks|<nav)/s)?.[0] ?? (await page(file))
    await run({ page, content, site, sourceFolder })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

test("a listing with ?content=true shows each page's content in its card, the title its link", async () => {
  await withSite({
    "home.md": "# Home\n\n/blog/*?content=true\n",
    "blog/post.md": "---\ndate: 2026-03-04\n---\n# A Post\n\nThe body, with [a link](./other) and a ![picture](pic.svg).\n",
    "blog/other.md": "# Other\n",
    "blog/pic.svg": "<svg xmlns='http://www.w3.org/2000/svg'></svg>"
  }, async ({ page }) => {
    const home = await page("index.html")
    const item = home.match(/<ul class="listing folder_blog content_true"><li>(?:(?!<li>).)*?<a href=\/blog\/post rel=bookmark>.*?<\/article>/s)?.[0]
    assert.ok(item, home.match(/<section id=content>.*?<\/main>/s)?.[0])
    assert.match(item, /<li><article class="folder_blog page_blog_post"\s*itemscope><h1><a href=\/blog\/post rel=bookmark>A Post<\/a><\/h1>/, "its title is the link, as every card's is")
    assert.match(item, /<section itemprop=articleBody><p>The body, with <a href=\/blog\/other>a link<\/a>/, "the content, a relative link resolved from the post")
    assert.match(item, /src=\/blog\/pic\.svg/, "and a relative image from the post's folder")
  })
})

test("two pages that list each other with their content build, and are the same on a second build", async () => {
  await withSite({
    "home.md": "# Home\n",
    "a.md": "# A\n\nAbout A.\n\n/*?content=true\n",
    "b.md": "# B\n\nAbout B.\n\n/*?content=true\n"
  }, async ({ page, site }) => {
    const first = await page("a.html")
    assert.match(first, /About B\./, "A shows B's content")
    assert.doesNotMatch(first.match(/<section itemprop=articleBody>(?:(?!<\/section>).)*About B(?:.(?!<\/section>))*?<\/section>/s)?.[0] ?? "", /About A/, "B's content shows no content of A: one level deep")
    assert.equal([...first.matchAll(/itemprop=articleBody/g)].length, 2, "home and B, never A itself")
    await (await site.build()).deferred
    assert.equal(await page("a.html"), first, "stable")
  })
})

test("the content leaves out the date, image and description the card shows, and footnotes don't collide", async () => {
  await withSite({
    "home.md": "# Home\n\n/notes/*?content\n",
    "notes/one.md": "# One\n\nMarch 4, 2026\n\nThe first.[^1]\n\n[^1]: A note.\n",
    "notes/two.md": "# Two\n\nThe second.[^1]\n\n[^1]: Another.\n"
  }, async ({ page }) => {
    const home = await page("index.html")
    const bodies = [...home.matchAll(/<section itemprop=articleBody>(.*?)<\/section><\/article>/gs)].map(match => match[1])
    assert.equal(bodies.length, 2, "a bare ?content is true")
    assert.ok(bodies.every(body => !/March 4, 2026/.test(body)), "the date line is the card's")
    assert.match(home, /id=page_notes_one-user-content-fn-1/)
    assert.match(home, /id=page_notes_two-user-content-fn-1/)
    assert.match(home, /href=#page_notes_one-user-content-fn-1/)
  })
})

test("?content=false is a plain listing; with view=table, content is a column", async () => {
  await withSite({
    "home.md": "# Home\n\n/notes/*?content=false\n\n/notes/*?view=table&content=true\n",
    "notes/one.md": "# One\n\nThe first.\n"
  }, async ({ page }) => {
    const home = await page("index.html")
    assert.match(home, /<ul class="listing folder_notes"><li><article [^>]*><h1><a href=\/notes\/one rel=bookmark>/)
    assert.match(home, /<th>title<th>content<\/thead>|<th>title<th>content/)
    assert.match(home, /<td><p>The first\./)
  })
})
