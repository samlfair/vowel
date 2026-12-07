import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { isImageReference } from "../utils.js"

/**
 * A page's own `icon:` (per Sam, Dec 7): an image reference is an
 * <img class=fm_icon> beneath the title, in <main> and in the page's
 * cards, never inside the <h1>; anything else is a property, a
 * <dl class=fm_icon>. A text icon is no favicon.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-icon-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-icon-sys-"))
  const targetFolder = path.join(systemFolder, "output")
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
      logging: "silent"
    }))
    await (await site.build()).deferred
    await run((file) => readFile(path.join(targetFolder, file), "utf-8"))
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>`

test("isImageReference: a url, or a path with an image's extension", () => {
  for (const value of ["/icons/rocket.svg", "rocket.PNG", "./a.jpeg?v=2", "https://example.com/avatar"]) assert.ok(isImageReference(value), value)
  for (const value of ["🚀", "rocket", "notes.md", 3, null]) assert.ok(!isImageReference(value), String(value))
})

test("an image icon is an <img class=fm_icon> after the <h1>, not in it, and in the page's card", async () => {
  await withSite({
    "home.md": "# Home\n\n/plan\n",
    "icons/rocket.svg": SVG,
    "plan.md": "---\nicon: icons/rocket.svg\n---\n# Launch plan\n\nText.\n"
  }, async (page) => {
    const plan = await page("plan.html")
    const main = plan.match(/<main[\s\S]*?<\/main>/)[0]
    assert.match(main, /<h1>Launch plan<\/h1>/, "the title is only the title")
    assert.match(main, /<img class=fm_icon src=\/icons\/rocket\.svg alt style='--url-source: url\(&#34\/icons\/rocket\.svg&#34\)'>/, "an <img> with its own url, empty alt")
    assert.ok(main.indexOf("fm_icon") > main.indexOf("</h1>"), "beneath the title")
    assert.doesNotMatch(main, /<dl class=fm_icon>/, "not also a property")
    assert.doesNotMatch(plan, /<link[^>]*rel=icon[^>]*rocket/, "a page's own icon is not the favicon")
    const card = (await page("index.html")).match(/<article[^>]*itemscope[\s\S]*?<\/article>/)[0]
    assert.match(card, /<h1><a href=\/plan rel=bookmark>Launch plan<\/a><\/h1><img class=fm_icon src=\/icons\/rocket\.svg/, "the card shows it after its title")
  })
})

test("an icon that isn't an image reference is a property, and no favicon", async () => {
  await withSite({
    "settings.md": "---\nicon: 🌱\n---\n",
    "home.md": "# Home\n",
    "plan.md": "---\nicon: 🚀\n---\n# Launch plan\n"
  }, async (page) => {
    const plan = await page("plan.html")
    assert.match(plan, /<dl class=fm_icon><dt>icon<dd>🚀<\/dl>/)
    assert.doesNotMatch(plan, /<img class=fm_icon/)
    assert.match(plan, /<link[^>]*href=\/favicon-placeholder\.png/, "a text icon setting falls through to the placeholder")
  })
})
