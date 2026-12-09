import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * In the wiki layout a reference to a page is a line, after Notion: a
 * paragraph of the page's icon and its title, the title its link
 * (per Sam, Dec 9). Any other layout keeps the card.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-wikiref-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-wikiref-sys-"))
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
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      log: (level, message) => { if (level === "warn") warnings.push(message) }
    }))
    await (await site.build()).deferred
    const page = (file) => readFile(path.join(targetFolder, ...file.split("/")), "utf-8")
    await run({ page, warnings })
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const pages = {
  "home.md": "# Home\n\n./emoji.md\n\n./pictured.md\n\n./plain.md\n",
  "emoji.md": "---\nicon: 🌱\n---\n# Garden notes\n",
  "pictured.md": "---\nicon: ./mark.svg\n---\n# Pictured page\n",
  "plain.md": "# Plain page\n",
  "mark.svg": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'></svg>"
}

test("a wiki shows a reference as a paragraph of the page's icon and its linked title", async () => {
  await withSite({ ...pages, "settings.md": "---\nlayout: wiki\n---\n" }, async ({ page }) => {
    const html = await page("index.html")
    assert.match(html, /<p class="reference page_emoji"><a href=\/emoji rel=bookmark><span class=fm_icon>🌱<\/span>Garden notes<\/a>/, "a text icon is a span before the title")
    assert.match(html, /<p class="reference page_pictured"><a href=\/pictured rel=bookmark><img class=fm_icon src=\/mark.svg[^>]*>Pictured page<\/a>/, "an image icon is an img before the title")
    assert.match(html, /<p class="reference page_plain"><a href=\/plain rel=bookmark>Plain page<\/a>/, "a page with no icon is its title alone; the layout draws a page")
    assert.doesNotMatch(html, /<article[^>]*reference/, "no card")
  })
})

test("any other layout keeps the reference card", async () => {
  await withSite(pages, async ({ page }) => {
    const html = await page("index.html")
    assert.match(html, /<article class="[^"]*reference"itemscope><h1><a href=\/plain rel=bookmark>Plain page/)
    assert.doesNotMatch(html, /<p class="reference/)
  })
})
