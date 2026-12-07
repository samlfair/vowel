import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, readFile, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import votive from "votive"
import { createConfig } from "../config.js"
import { frontmatterVariables, settingsVariables, previewPage, themeVariables } from "../plugins/preview-images/page.js"
import { findBrowser } from "../plugins/preview-images/browser.js"

/**
 * Preview images (plugins/preview-images): with `preview_images:` in the
 * root settings.md, every written page gets `<page>.preview.png`, drawn
 * from the page's own <main> in a browser on the machine, and its
 * og:image names it. The drawing needs a browser; those tests are
 * skipped without one.
 */

const exists = (file) => stat(file).then(() => true, () => false)

/** A settings view with fixed values, as lastNonNull would give them. */
const settingsOf = (values) => ({ lastNonNull: (label) => values[label] })
/** An api with no targets: imageURL leaves a path as it is. */
const noTargets = { target: () => undefined }

test("preview images: the page's metadata is typed CSS - text quoted, numbers bare, booleans 1/0, paths and links url(), dates as the page shows them", () => {
  const page = {
    metadata: {
      title: 'Say "hi" </style>',
      date: "2026-01-02T00:00:00.000Z",
      description: "About it",
      image: "/pic.png",
      fm_count: 3,
      fm_draft: true,
      fm_tags: ["a", "b"],
      fm_homepage: "https://example.com",
      fm_place: { city: "Paris" },
      fm_slogan: "Warm heads",
      "fm_odd key": "skipped",
      frontmatter_keys: ["title", "count", "draft", "tags", "homepage", "place", "slogan", "odd key"]
    },
    types: { date: "date", fm_count: "integer", fm_draft: "true", fm_tags: "array" }
  }
  assert.deepEqual(frontmatterVariables(page, noTargets), [
    '--frontmatter-title: "Say \\"hi\\" \\3C /style>";',
    '--frontmatter-date: "January 2, 2026";',
    '--frontmatter-description: "About it";',
    '--frontmatter-image: url("/pic.png");',
    "--frontmatter-count: 3;",
    "--frontmatter-draft: 1;",
    '--frontmatter-tags: "a, b";',
    '--frontmatter-homepage: url("https://example.com");',
    '--frontmatter-slogan: "Warm heads";'
  ])
  assert.deepEqual(settingsVariables(settingsOf({ fm_name: "Site", logo: "/logo.svg", fm_icon: null }), noTargets), [
    '--settings-name: "Site";',
    '--settings-logo: url("/logo.svg");'
  ])
})

test("preview images: the drawing's page is the metadata in the page's <main>, not its content, under the theme's sheets and then the preview stylesheet", () => {
  const html = '<!doctype html><html><head><link rel=stylesheet href="/reset.css?1"><link rel=stylesheet href="/styles.css?5"><link rel=icon href=/f.png></head>'
    + '<body class="folder_blog page_blog_post"><header>Site</header><main itemscope><h1>Post</h1>'
    + '<p class=fm_slogan itemprop=slogan>Warm</p><nav aria-label=Breadcrumbs><a href=/>Home</a></nav>'
    + '<time itemprop=date datetime=2026-01-02>January 2, 2026</time><dl class=fm_client><dt>client<dd>Acme</dl>'
    + '<nav aria-label=Contents><ol></ol></nav><section id=content><p>The whole text.</section><section id=backlinks>Linked</section>'
    + '</main><footer>©</footer></body></html>'
  const page = previewPage(html, "/card.css?2", ["--frontmatter-title: \"Post\";"])
  assert.match(page, /<html lang="en">/)
  assert.match(page, /<style>:root \{\n {2}--frontmatter-title: "Post";\n\}<\/style><link rel="stylesheet" href="\/reset.css\?1"><link rel="stylesheet" href="\/card.css\?2">/)
  assert.doesNotMatch(page, /styles\.css/, "the author's own sheets stay out")
  assert.match(page, /<body class="folder_blog page_blog_post"><main itemscope><h1>Post<\/h1><p class="fm_slogan" itemprop="slogan">Warm<\/p><time itemprop="date" datetime="2026-01-02">January 2, 2026<\/time><dl class="fm_client"><dt>client<\/dt><dd>Acme<\/dd><\/dl><\/main><\/body>/)
  assert.doesNotMatch(page, /<header>|<footer>|f\.png|<nav|whole text|Linked|class="preview/, "only <main>'s metadata, no favicon, no class of Vowel's")
  assert.equal(previewPage("<p>not rendered yet</p>", "/card.css", []), undefined)
})

test("preview images: with true, Vowel's own style is inlined after the theme's sheets, and the author's sheets stay out", () => {
  const html = '<!doctype html><html><head><link rel=stylesheet href="/reset.css?1"><link rel=stylesheet href="/colors.css?2">'
    + '<link rel=stylesheet href="/styles.css?3"><link rel=stylesheet href="/home.css?4"></head><body><main><h1>Home</h1></main></body></html>'
  const page = previewPage(html, undefined, [])
  assert.match(page, /<link rel="stylesheet" href="\/reset.css\?1"><link rel="stylesheet" href="\/colors.css\?2"><style>\/\*\n\tVowel's default breakpoint is 44em\.\n\n\tVowel's preview image/)
  assert.doesNotMatch(page, /styles\.css|home\.css/)
})

test("preview images: a theme sheet comes through as its variables alone, wherever they are", () => {
  const css = "@layer typography{:root{--a:1}body{margin:3em}@supports (x:y){:root{--b:2}main h1{color:red}}}h1{color:blue}:root,body{--c:3}"
  const kept = themeVariables(css)
  assert.match(kept, /:root\{--a:1\}/)
  assert.match(kept, /:root\{--b:2\}/)
  assert.doesNotMatch(kept, /margin|color|--c/, "page rules go, and a rule for :root and something else too")
})

/** A site in temporary folders; `run` gets helpers to build and read it. */
async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-preview-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const logged = []
  const site = await votive(createConfig(sourceFolder, {
    targetFolder,
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "silent",
    log: (level, message) => logged.push([level, message])
  }))
  try {
    await Promise.all(Object.entries(files).map(async ([name, text]) => {
      await mkdir(path.dirname(path.join(sourceFolder, name)), { recursive: true })
      await writeFile(path.join(sourceFolder, name), text)
    }))
    const out = (name) => path.join(targetFolder, name)
    await run({ site, sourceFolder, out, logged })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

/** The color of one pixel of a PNG, as #rrggbb. */
async function pixel(file, x, y) {
  const { data } = await sharp(file).extract({ left: x, top: y, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true })
  return "#" + [...data.subarray(0, 3)].map(channel => channel.toString(16).padStart(2, "0")).join("")
}

const SITE = {
  "settings.md": "---\nname: Test Site\ndomain: example.com\npreview_images: card.css\n---\n",
  "card.css": "body { background: rgb(255, 0, 0); margin: 0 }\nmain { display: block }",
  // A page's own stylesheet: nothing of it reaches the image.
  "styles.css": "body { background: rgb(0, 0, 255) !important }",
  "home.md": "# Home\n\nWelcome.\n",
  "about.md": "# About\n\nHello.\n"
}

test("preview images: every written page gets one, 1200 by 630, in the preview stylesheet, and its og:image names it by hash", { skip: !findBrowser() && "no browser installed" }, async () => {
  await withSite(SITE, async ({ site, out, logged }) => {
    await (await site.build()).deferred

    assert.equal(await exists(out("about.preview.png")), true)
    assert.equal(await exists(out("index.preview.png")), true, "the homepage too")
    const { width, height } = await sharp(out("about.preview.png")).metadata()
    assert.deepEqual([width, height], [1200, 630])
    assert.equal(await pixel(out("about.preview.png"), 2, 600), "#ff0000", "drawn with card.css")

    const about = await readFile(out("about.html"), "utf-8")
    const hash = site.database.target.get("about.preview.png").metadata.hash
    assert.match(hash, /^[0-9a-f]{8}$/)
    assert.match(about, new RegExp(`<meta property=og:image content="?https://example.com/about.preview.png\\?${hash}"?>`))
    assert.match(about, /<meta property=og:image:width content=1200><meta property=og:image:height content=630><meta name=twitter:card content=summary_large_image>/)
    assert.deepEqual(logged.filter(([level]) => level === "error" || level === "warn"), [])
  })
})

test("preview images: a page with its own image is shared with it, and gets no preview image; one that gains an image loses it", { skip: !findBrowser() && "no browser installed" }, async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><rect width="30" height="20" fill="#5119ff"/></svg>'
  await withSite({
    ...SITE,
    "pic.svg": svg,
    "cover.md": "---\nimage: /pic.svg\n---\n# Cover\n",
    "inline.md": "# Inline\n\nThe description.\n\n![A picture](/pic.svg)\n\n---\n\nBody.\n"
  }, async ({ site, sourceFolder, out }) => {
    await (await site.build()).deferred
    for (const page of ["cover", "inline"]) {
      assert.equal(await exists(out(`${page}.preview.png`)), false, `${page} has no preview image`)
      assert.match(await readFile(out(`${page}.html`), "utf-8"), /<meta property=og:image content=https:\/\/example.com\/pic-[0-9a-f]{8}\.png>/, `${page} is shared with its own image's PNG copy`)
    }
    assert.match(await readFile(out("cover.html"), "utf-8"), /<img src=\/pic\.svg alt itemprop=image[^>]*class=fm_image>/, "an SVG image: is the page's hero")

    await writeFile(path.join(sourceFolder, "about.md"), "---\nimage: /pic.svg\n---\n# About\n\nHello.\n")
    await (await site.build({ changed: ["about.md"] })).deferred
    assert.equal(await exists(out("about.preview.png")), false, "the preview image a page no longer needs is removed")
    assert.doesNotMatch(await readFile(out("about.html"), "utf-8"), /preview\.png/)
  })
})

test("preview images: a changed page is drawn again under a new hash; an unchanged one isn't", { skip: !findBrowser() && "no browser installed" }, async () => {
  await withSite(SITE, async ({ site, sourceFolder, out }) => {
    await (await site.build()).deferred
    const first = site.database.target.get("about.preview.png").metadata.hash
    const home = site.database.target.get("index.preview.png").metadata.hash

    await writeFile(path.join(sourceFolder, "about.md"), "# About us\n\nHello.\n")
    await (await site.build({ changed: ["about.md"] })).deferred
    const second = site.database.target.get("about.preview.png").metadata.hash
    assert.notEqual(second, first)
    assert.match(await readFile(out("about.html"), "utf-8"), new RegExp(`about.preview.png\\?${second}`))
    assert.equal(site.database.target.get("index.preview.png").metadata.hash, home)

    await (await site.build({ changed: [] })).deferred
    assert.equal(site.database.target.get("about.preview.png").metadata.hash, second, "settled")
    assert.deepEqual(site.database.target.getStale().map(target => target.path), [])
  })
})

test("preview images: off without the setting; a subfolder's preview_images warns, and a missing stylesheet is said once", async () => {
  await withSite({
    "settings.md": "---\nname: Test Site\n---\n",
    "home.md": "# Home\n",
    "blog.md": "# Blog\n",
    "blog/settings.md": "---\npreview_images: card.css\n---\n"
  }, async ({ site, out, logged }) => {
    await (await site.build()).deferred
    assert.equal(await exists(out("index.preview.png")), false)
    assert.doesNotMatch(await readFile(out("index.html"), "utf-8"), /preview\.png|twitter:card/)
    assert.ok(logged.some(([level, message]) => level === "warn" && /blog\/settings\.md.*preview_images:.*only in the root settings\.md/.test(message)), JSON.stringify(logged))
  })
  await withSite({
    "settings.md": "---\nname: Test Site\npreview_images: missing.css\n---\n",
    "home.md": "# Home\n"
  }, async ({ site, out, logged }) => {
    await (await site.build()).deferred
    await (await site.build({ changed: [] })).deferred
    assert.equal(await exists(out("index.preview.png")), false)
    assert.equal(logged.filter(([, message]) => /preview_images names \/missing\.css, which isn't in the project/.test(message)).length, 1)
  })
})

test("preview images: true draws every page in Vowel's own style, which the author's styles.css doesn't touch", { skip: !findBrowser() && "no browser installed" }, async () => {
  await withSite({
    "settings.md": "---\nname: Test Site\ndomain: example.com\npreview_images: true\n---\n",
    "styles.css": "body { background: rgb(255, 0, 0) !important }",
    "home.md": "# Home\n",
    "about.md": "# About\n\nHello.\n"
  }, async ({ site, out, logged }) => {
    await (await site.build()).deferred
    assert.equal(await exists(out("about.preview.png")), true)
    const background = await pixel(out("about.preview.png"), 600, 400)
    assert.notEqual(background, "#ff0000", "styles.css stays out")
    assert.notEqual(await pixel(out("about.preview.png"), 4, 300), background, "the accent down the left edge")
    assert.match(await readFile(out("about.html"), "utf-8"), /og:image content="?https:\/\/example.com\/about.preview.png\?[0-9a-f]{8}/)
    assert.deepEqual(logged.filter(([level]) => level === "error" || level === "warn"), [])
  })
})
