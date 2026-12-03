import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * What a page's <head> tells search engines and link previews: the
 * description as both `description` and `og:description`, and an
 * `og:image` - the page's own, else the `fallback_image` setting.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-head-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-head-sys-"))
  let site
  try {
    for (const [rel, body] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, rel)), { recursive: true })
      await writeFile(path.join(sourceFolder, rel), body)
    }
    site = await votive(createConfig(sourceFolder, {
      targetFolder: path.join(systemFolder, "output"),
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    await run((file) => readFile(path.join(systemFolder, "output", file), "utf-8"))
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const head = (html) => html.match(/<head>[\s\S]*?<\/head>|<meta charset[\s\S]*?<body/)[0]

test("a page's description is in <meta name=description> as well as og:description", async () => {
  await withSite({ "home.md": "# Home\n", "about.md": "---\ndescription: All about us.\n---\n# About\n" }, async (page) => {
    const about = head(await page("about.html"))
    assert.match(about, /<meta name=description content="All about us\.">/)
    assert.match(about, /<meta property=og:description content="All about us\.">/)
  })
})

test("og:image is the page's own image, else the fallback_image setting, resolved from the root", async () => {
  await withSite({
    "settings.md": "---\nfallback_image: share.png\n---\n",
    "home.md": "# Home\n",
    "plain.md": "# Plain\n\nNo image here.\n",
    "pictured.md": "---\nimage: own.png\n---\n# Pictured\n",
    "blog/settings.md": "---\nfallback_image: ./blog-share.png\n---\n",
    "blog/post.md": "# Post\n"
  }, async (page) => {
    assert.match(head(await page("plain.html")), /<meta property=og:image content=\/share\.png>/)
    assert.match(head(await page("pictured.html")), /<meta property=og:image content=\/own\.png>/)
    assert.match(head(await page("blog/post.html")), /<meta property=og:image content=\/blog\/blog-share\.png>/, "a folder's own, relative to its settings.md")
  })
})

test("without a fallback_image, a page with no image has no og:image", async () => {
  await withSite({ "home.md": "# Home\n", "plain.md": "# Plain\n" }, async (page) => {
    assert.doesNotMatch(head(await page("plain.html")), /og:image/)
  })
})

test("a page starts with <!doctype html>, with its space, and has no X-UA-Compatible tag", async () => {
  await withSite({ "home.md": "# Home\n" }, async (page) => {
    const home = await page("index.html")
    assert.match(home, /^<!doctype html>/)
    assert.doesNotMatch(home, /X-UA-Compatible/i)
  })
})

test("with a domain, og:image is absolute, as Open Graph requires; an external image is left as written", async () => {
  await withSite({
    "settings.md": "---\ndomain: example.com\nfallback_image: share.png\n---\n",
    "home.md": "# Home\n",
    "plain.md": "# Plain\n",
    "external.md": "---\nimage: https://cdn.example.org/pic.png\n---\n# External\n"
  }, async (page) => {
    assert.match(head(await page("plain.html")), /<meta property=og:image content=https:\/\/example\.com\/share\.png>/)
    assert.match(head(await page("external.html")), /<meta property=og:image content=https:\/\/cdn\.example\.org\/pic\.png>/)
  })
})

test("the header's logo and wordmark are decorative beside the site's name, with no aria-label", async () => {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg'></svg>"
  await withSite({
    "settings.md": "---\nname: Named\nlogo: logo.svg\nwordmark: mark.svg\n---\n",
    "home.md": "# Home\n",
    "logo.svg": svg,
    "mark.svg": svg
  }, async (page) => {
    const header = (await page("index.html")).match(/<header>[\s\S]*?<\/header>/)[0]
    assert.match(header, /<img id=logo src=\/logo\.svg style='--url-source: url\(&#34\/logo\.svg&#34\)'\s?alt>/)
    assert.match(header, /<img id=wordmark src=\/mark\.svg style='--url-source: url\(&#34\/mark\.svg&#34\)'\s?alt>/)
    assert.doesNotMatch(header, /aria-label=(Logo|Wordmark)/)
  })
})

test("every page prerenders the site's own links on hover, with speculation rules", async () => {
  await withSite({ "home.md": "# Home\n" }, async (page) => {
    const script = head(await page("index.html")).match(/<script type=speculationrules>(.*?)<\/script>/)
    assert.ok(script, "the rules are in the head")
    assert.deepEqual(JSON.parse(script[1]), { prerender: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] })
  })
})

test("a page shows the author's own frontmatter keys, never one Vowel reads as an instruction", async () => {
  await withSite({
    "home.md": "# Home\n",
    "extra.css": "p { color: red }",
    "post.md": "---\nstyles: extra.css\ntags: [News]\naliases: [update]\nposition: 2\nhtml_file: true\nrss_item: false\npublished: true\nclient: Acme\nstatus: evergreen\n---\n\n# Post\n\nText.\n"
  }, async (read) => {
    const post = await read("post.html")
    const shown = [...post.matchAll(/<dl class=fm_([a-z_]+)>/g)].map(match => match[1])
    assert.deepEqual(shown, ["tags", "client", "status"], "tags, the author's own key, and a status in the author's own words")
    assert.match(post, /<dl class=fm_tags><dt>tags<dd><ul><li><a href=\/tags\/news rel=tag>News<\/a><\/ul><\/dl>/, "tags as links to their pages, rel=tag, as written, with no # and no class, at lowercased urls")
    assert.match(post, /<link rel=stylesheet href=\/extra.css\?/, "styles still does its job")
  })
})
