import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * GFM's task lists (per Sam, Dec 8): `- [x]` is an item with a checked,
 * disabled checkbox, in GFM's own markup and classes, and the markdown
 * mirror writes it back.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-tasks-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-tasks-sys-"))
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

test("a task list item has a disabled checkbox, checked by [x]", async () => {
  await withSite({
    "settings.md": "---\nmarkdown_mirror: true\n---\n",
    "home.md": "# Home\n\nText.\n",
    "chores.md": "# Chores\n\n- [x] Dishes\n- [ ] Laundry\n- Not a task\n"
  }, async (page) => {
    const chores = await page("chores.html")
    assert.match(chores, /<ul class=contains-task-list>/)
    assert.match(chores, /<li class=task-list-item><input type=checkbox checked disabled> Dishes\n/)
    assert.match(chores, /<li class=task-list-item><input type=checkbox disabled> Laundry\n/)
    assert.match(chores, /<li>Not a task\n/, "an item without a box is an ordinary item")
    const mirror = await page("chores.md")
    assert.match(mirror, /- \[x\] Dishes\n- \[ \] Laundry/, "the mirror writes the boxes back")
  })
})
