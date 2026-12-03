import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A footnote whose label is a source, `[^~/sources/book.md|p. 213]`, is
 * a citation: Vowel writes its note, the source's card, with no
 * definition line (tasks/2-in-progress/citations-and-relational-markdown.md).
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-citations-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-citations-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const warnings = []
  let site
  try {
    for (const [rel, body] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, rel)), { recursive: true })
      await writeFile(path.join(sourceFolder, rel), body)
    }
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: ":memory:",
      cacheDirectory: path.join(systemFolder, ".cache"),
      log: (level, message) => { if (level === "warn") warnings.push(message) }
    }))
    await (await site.build({ defer: false }))
    const page = (file) => readFile(path.join(targetFolder, ...file.split("/")), "utf-8")
    const content = async (file) => (await page(file)).match(/<section id=content>.*?<\/section><\/section>|<section id=content>.*?<\/section>/s)[0]
    await run({ page, content, warnings })
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const SOURCES = {
  "home.md": "# Home\n",
  "sources/bartlett.md": "---\nauthor: Frederic Bartlett\ndate: 1932-01-01\n---\n# Remembering\n\nA study.\n",
  "sources/other.md": "# Other\n"
}

/** @param {string} html */
const notes = (html) => [...html.matchAll(/<li id=user-content-fn-([^>]+)>(.*?)(?=<li |<\/ol>)/gs)].map(match => ({ id: match[1], body: match[2].trim() }))

test("a citation is a numbered note holding its source's card, title in a <cite>, author after it", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nMemory is reconstructive.[^~/sources/bartlett.md]\n" }, async ({ content }) => {
    const html = await content("essay.html")
    assert.match(html, /reconstructive\.<sup><a href=#user-content-fn-cite-sources-bartlett id=user-content-fnref-cite-sources-bartlett data-footnote-ref>1<\/a><\/sup>/)
    const [note] = notes(html)
    assert.equal(note.id, "cite-sources-bartlett", "the id is slugged")
    assert.match(note.body, /^<article [^>]*itemscope itemprop=citation><h1><cite><a href=\/sources\/bartlett rel=bookmark>Remembering<\/a><\/cite><\/h1><dl class=fm_author><dt>author<dd>Frederic Bartlett<\/dl><time [^>]*>January 1, 1932<\/time><p itemprop=description>A study\.<\/article> <a href=#user-content-fnref-cite-sources-bartlett data-footnote-backref/)
  })
})

test("a repeated source and comment reuse the note; a different comment is its own note, after the card", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nA[^~/sources/bartlett.md|p. 2] B[^./sources/bartlett.md|p. 2] C[^~/sources/bartlett.md|p. *9*]\n" }, async ({ content }) => {
    const html = await content("essay.html")
    assert.deepEqual([...html.matchAll(/data-footnote-ref>(\d+)</g)].map(match => match[1]), ["1", "1", "2"], "./ and ~/ naming the same file are the same source")
    const found = notes(html)
    assert.equal(found.length, 2)
    assert.match(found[1].body, /<\/article><p>p\. \*9\* <a href=#user-content-fnref-cite-sources-bartlett-p-9/, "the comment is plain text, its own paragraph straight after the card, with the back-link")
  })
})

test("two ~/ citations in one paragraph are not strikethrough", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nA[^~/sources/bartlett.md] and B[^~/sources/other.md].\n" }, async ({ content }) => {
    const html = await content("essay.html")
    assert.doesNotMatch(html, /<del>/)
    assert.equal(notes(html).length, 2)
  })
})

test("a citation of another site is its link preview; a source that names no page warns and stays as written", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nA[^https://example.com/paper|p. 4] B[^~/sources/missing.md]\n" }, async ({ content, warnings }) => {
    const [external, missing] = notes(await content("essay.html"))
    assert.match(external.body, /^<article itemscope itemprop=citation><h1><cite><a href=https:\/\/example\.com\/paper target=_blank rel="bookmark external noopener noreferrer">https:\/\/example\.com\/paper<\/a><\/cite><\/h1><\/article><p>p\. 4 /)
    assert.match(missing.body, /^<p>~\/sources\/missing\.md <a /)
    assert.ok(warnings.some(warning => /essay\.md:3:\d+: the citation ~\/sources\/missing\.md matches no page/.test(warning)), warnings.join("\n"))
  })
})

test("a paragraph of nothing but citations cites for the whole page: notes, no paragraph, no back-link to it", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nText.[^~/sources/other.md]\n\n[^~/sources/bartlett.md] [^~/sources/other.md]\n" }, async ({ content }) => {
    const html = await content("essay.html")
    assert.equal([...html.matchAll(/data-footnote-ref>/g)].length, 1, "only the reference in the text is left")
    const [other, bartlett] = notes(html)
    assert.equal([...other.body.matchAll(/data-footnote-backref/g)].length, 1, "the note keeps its back-link to the text, not to the removed paragraph")
    assert.doesNotMatch(bartlett.body, /data-footnote-backref/)
    assert.match(bartlett.body, /Remembering/)
  })
})

test("a blockquote cites the last source cited in it, a page by its url; one that names no page cites nothing", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\n> One.[^~/sources/other.md]\n>\n> Two.[^./sources/bartlett.md|p. 9]\n\n> Three.[^~/sources/missing.md]\n\n> Four.[^https://example.com/x]\n" }, async ({ content }) => {
    const html = await content("essay.html")
    const cites = [...html.matchAll(/<blockquote([^>]*)>/g)].map(match => match[1])
    assert.deepEqual(cites, [" cite=/sources/bartlett", "", " cite=https://example.com/x"])
  })
})

test("a label the author defined is their footnote; a citation is a backlink on its source", async () => {
  await withSite({ ...SOURCES, "essay.md": "# Essay\n\nOwn[^~/sources/other.md] and cited[^~/sources/bartlett.md].\n\n[^~/sources/other.md]: Defined here.\n" }, async ({ content, page }) => {
    const found = notes(await content("essay.html"))
    assert.match(found[0].body, /^<p>Defined here\./)
    assert.match(await page("sources/bartlett.html"), /<section id=backlinks><ul><li><a href=\/essay>Essay<\/a>/)
  })
})

test("an unresolved path into a secret folder is /404, never its salt: a citation, a card, a link and a frontmatter value", async () => {
  await withSite({
    ...SOURCES,
    "essay.md": "---\nrelated: ./members##purple/gone.md\n---\n# Essay\n\nA[^./members##purple/gone.md]\n\n./members##purple/gone.md\n\nA [link](./members##purple/gone.md).\n"
  }, async ({ page }) => {
    const html = await page("essay.html")
    assert.doesNotMatch(html, /purple/)
    const [note] = notes(html)
    assert.match(note.body, /^<p>\/404 <a /)
    assert.match(html, /<p>\/404<\/p>|<p>\/404\n/, "the card paragraph")
    assert.match(html, /<a href=\/404>link<\/a>/)
    assert.match(html, /<dl class=fm_related><dt>related<dd>\/404<\/dl>/)
  })
})

test("a citation of a secret page is its card at its hashed url, and its id carries no salt", async () => {
  await withSite({ ...SOURCES, "members##purple/notes.md": "# Notes\n", "essay.md": "# Essay\n\nA[^./members##purple/notes.md]\n" }, async ({ page }) => {
    const html = await page("essay.html")
    assert.doesNotMatch(html, /purple/)
    assert.match(notes(html)[0].body, /<cite><a href=\/\S+ rel=bookmark>Notes<\/a><\/cite>/)
  })
})
