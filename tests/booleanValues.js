import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A boolean in a page's frontmatter (per Sam, Dec 8) is a disabled
 * checkbox, as GFM renders a task list item: on the page, in its cards,
 * and inside a list or an object.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-boolean-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-boolean-sys-"))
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

test("a boolean property is a disabled checkbox, checked when true", async () => {
  await withSite({
    "home.md": "# Home\n\n/recipe\n",
    "recipe.md": "---\nvegan: true\nspicy: false\nnotes:\n  tested: true\n---\n# Recipe\n\nText.\n"
  }, async (page) => {
    const recipe = await page("recipe.html")
    const main = recipe.match(/<main[\s\S]*?<\/main>/)[0]
    assert.match(main, /<dl class=fm_vegan><dt>vegan<dd><input type=checkbox checked disabled><\/dl>/)
    assert.match(main, /<dl class=fm_spicy><dt>spicy<dd><input type=checkbox disabled><\/dl>/)
    assert.match(main, /<dt>tested<dd><input type=checkbox checked disabled>/, "inside an object too")
    const home = await page("index.html")
    assert.match(home, /<dl class=fm_vegan><dt>vegan<dd><input type=checkbox checked disabled><\/dl>/, "and in the page's card")
  })
})
