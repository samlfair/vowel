import test from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * The whole link-preview round trip through api.url(): the urls plugin
 * asks for a bare-URL paragraph's URL on the transform side (nothing
 * is fetched yet, the page renders without a card), the deferred pass
 * fetches it and parseLinkPreview stores the result, the page is
 * marked stale because it asked, and the rebuilt page carries the card.
 */
test("a bare URL paragraph becomes a link preview once its fetch has landed", async () => {
  let hits = 0
  const server = http.createServer((req, res) => {
    hits++
    res.writeHead(200, { "content-type": "text/html" })
    res.end(`<html><head><title>Fallback</title><meta property="og:title" content="Fetched Title"><meta property="og:description" content="Fetched description"></head><body></body></html>`)
  })
  await new Promise(resolve => server.listen(0, resolve))
  const url = `http://127.0.0.1:${server.address().port}/article`

  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-sys-"))
  let site

  try {
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\n---\n")
    await writeFile(path.join(sourceFolder, "post.md"), `# Post\n\nSome prose.\n\n${url}\n\nMore prose.\n`)

    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))

    const { deferred } = await site.build()
    const before = await readFile(path.join(targetFolder, "post.html"), "utf-8")
    assert.ok(!before.includes("Fetched Title"), "the foreground pass renders without the preview")

    await deferred
    const after = await readFile(path.join(targetFolder, "post.html"), "utf-8")
    assert.ok(after.includes("Fetched Title"), `the rebuilt page should carry the preview:\n${after.slice(after.indexOf("<main"), after.indexOf("</main>"))}`)
    assert.match(after, /<article itemscope><h1><a href=[^ >]+ target=_blank rel="bookmark external noopener noreferrer">Fetched Title<\/a><\/h1>/, "rendered as a card, its title the link")
    assert.equal(hits, 1)

    // A later edit to the page doesn't fetch again: the url is cached.
    await writeFile(path.join(sourceFolder, "post.md"), `# Post\n\nSome prose, edited.\n\n${url}\n`)
    await (await site.build({ changed: ["post.md"], deleted: [] })).deferred
    assert.equal(hits, 1)
    assert.ok((await readFile(path.join(targetFolder, "post.html"), "utf-8")).includes("Fetched Title"))
  } finally {
    if (site) await site.close()
    await new Promise(resolve => server.close(resolve))
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

/** A fetched page, as votive hands it to readURL. */
function fetched(html, url, redirect) {
  return { url: new URL(url), status: 200, redirect, text: async () => html }
}

test("a relative og:image is resolved against where the page was served", async () => {
  const page = (image) => `<head><meta property="og:image" content="${image}"></head>`
  const { parseLinkPreview } = await import("../plugins/urls/index.js")
  const image = async (...args) => (await parseLinkPreview(fetched(...args))).data.image
  assert.equal(await image(page("/cover.png"), "https://example.com/blog/post"), "https://example.com/cover.png")
  assert.equal(await image(page("cover.png"), "https://example.com/blog/post"), "https://example.com/blog/cover.png")
  assert.equal(await image(page("//cdn.example/a.png"), "https://example.com/post"), "https://cdn.example/a.png")
  assert.equal(await image(page("/cover.png"), "http://example.com/old", "https://www.example.com/new"), "https://www.example.com/cover.png", "after a redirect, against the final url")
  assert.equal(await image(page("https://img.example/a.png"), "https://example.com/post"), "https://img.example/a.png", "an absolute url is unchanged")
  assert.equal(await image(page("javascript:alert(1)"), "https://example.com/post"), undefined, "only a web address is kept")
  assert.equal(await image("<head></head>", "https://example.com/post"), undefined)
})

test("a footnote that is only a url is a link preview too, its back-links after it; a url in a footnote's sentence is not", async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/html" })
    res.end(`<head><meta property="og:title" content="Fetched Title"></head>`)
  })
  await new Promise(resolve => server.listen(0, resolve))
  const url = `http://127.0.0.1:${server.address().port}/article`
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-sys-"))
  let site
  try {
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\n---\n")
    await writeFile(path.join(sourceFolder, "post.md"), `# Post\n\nA claim.[^1] Again.[^1] Other.[^2]\n\n[^1]: ${url}\n[^2]: See ${url} here.\n`)
    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    const html = await readFile(path.join(targetFolder, "post.html"), "utf-8")
    const escaped = url.replace(/[.]/g, "\\.")
    assert.match(html, new RegExp(`<li id=user-content-fn-1>\\s*<article itemscope><h1><a href=${escaped}[^>]*>Fetched Title</a></h1></article> <a href=#user-content-fnref-1 data-footnote-backref aria-label="Back to reference 1">↩</a> <a href=#user-content-fnref-1-2 data-footnote-backref`))
    assert.match(html, new RegExp(`<li id=user-content-fn-2>\\s*<p>See ${escaped} here\\. <a href=#user-content-fnref-2 data-footnote-backref aria-label="Back to reference 2">↩</a>`), "a url in a sentence is left as it was, and no back-link has a class")
  } finally {
    if (site) await site.close()
    await new Promise(resolve => server.close(resolve))
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a url in the frontmatter is a link preview too, once fetched; a url to the site itself stays a link", async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/html" })
    res.end(`<html><head><meta property="og:title" content="Their Page"></head><body></body></html>`)
  })
  await new Promise(resolve => server.listen(0, resolve))
  const url = `http://127.0.0.1:${server.address().port}/page`
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-sys-"))
  let site
  try {
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\ndomain: own.example\n---\n")
    await writeFile(path.join(sourceFolder, "post.md"), `---\nsource: ${url}\nsources:\n  - ${url}\nown: https://own.example/about\n---\n# Post\n`)
    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    const { deferred } = await site.build()
    const before = await readFile(path.join(targetFolder, "post.html"), "utf-8")
    assert.ok(before.includes(`<dl class=fm_source><dt>source<dd><a href=${url}>`), "a link until the fetch lands")
    await deferred
    const after = await readFile(path.join(targetFolder, "post.html"), "utf-8")
    assert.match(after, /<dl class=fm_source><dt>source<dd><article itemscope><h1><a [^>]*rel="bookmark external noopener noreferrer">Their Page<\/a><\/h1><\/article><\/dl>/)
    assert.match(after, /<dl class=fm_sources><dt>sources<dd><ul><li><article itemscope><h1><a /, "each url in a list")
    assert.match(after, /<dl class=fm_own><dt>own<dd><a href=https:\/\/own\.example\/about>/, "the site's own url is not fetched")
  } finally {
    if (site) await site.close()
    await new Promise(resolve => server.close(resolve))
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
