import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * Sites and pages with little or nothing in them (Dec 9): a site with
 * no home.md, a page of empty blocks.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-empty-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-empty-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const errors = []
  const site = await votive(createConfig(sourceFolder, {
    targetFolder,
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    log: (level, message) => { if (level === "error") errors.push(message) }
  }))
  try {
    for (const [file, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
      await writeFile(path.join(sourceFolder, file), text)
    }
    await (await site.build()).deferred
    const content = async (file) => (await readFile(path.join(targetFolder, file), "utf-8")).match(/<section id=content>.*?<\/section>(?=<\/main>)/s)?.[0]
    await run({ content, errors })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

test("a site with no home.md has a homepage listing the root's pages, not itself", async () => {
  await withSite({ "settings.md": "---\nname: S\n---\n", "about.md": "# About\n" }, async ({ content }) => {
    const home = await content("index.html")
    assert.match(home, /<ul class=listing>/)
    assert.match(home, /href=\/about rel=bookmark/)
    assert.doesNotMatch(home, /href=\/ rel=bookmark/, "the homepage isn't one of its own cards")
    assert.doesNotMatch(home, /\/\/\*/)
  })
})

test("a page with an empty heading or an empty list item is read", async () => {
  await withSite({ "home.md": "# Home\n", "empty.md": "# Empty\n\n## \n\n- \n" }, async ({ content, errors }) => {
    assert.deepEqual(errors, [])
    assert.ok(await content("empty.html"))
  })
})
