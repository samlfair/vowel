import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { sortPages } from "../utils.js"

/**
 * One order for every list (per Sam, MINOR-impute-order.md): ascending by
 * position, then date, then inferred position (only when every page has
 * one), then title; `?ordering` names one key and `?reverse` turns it
 * around.
 */

const page = (title, metadata = {}) => ({ path: `${title}.html`, metadata: { title, ...metadata } })
const titles = (pages) => pages.map(entry => entry.metadata.title)

test("sortPages: position, then date, then title, ascending", () => {
  const pages = [page("Zed"), page("Old", { date: "2020-01-01" }), page("New", { date: "2026-01-01" }), page("Second", { fm_position: 2 }), page("First", { fm_position: 1 }), page("Apple")]
  assert.deepEqual(titles(sortPages(pages)), ["First", "Second", "Old", "New", "Apple", "Zed"])
  assert.deepEqual(titles(sortPages(pages, { reverse: true })), ["Zed", "Apple", "New", "Old", "Second", "First"])
  assert.deepEqual(titles(sortPages(pages, { ordering: "alphabetical" })), ["Apple", "First", "New", "Old", "Second", "Zed"])
  assert.deepEqual(titles(sortPages(pages, { ordering: "chronological" })).slice(0, 2), ["Old", "New"])
})

test("sortPages: an inferred position counts only when every page has one", () => {
  const all = [page("10 b", { inferred_position: 10 }), page("02 z", { inferred_position: 2 }), page("05 a", { inferred_position: 5 })]
  assert.deepEqual(titles(sortPages(all)), ["02 z", "05 a", "10 b"])
  const some = [...all, page("Aardvark")]
  assert.deepEqual(titles(sortPages(some)), ["02 z", "05 a", "10 b", "Aardvark"].sort((a, b) => a.localeCompare(b)), "by title, as if none had one")
})

test("a listing is ascending by default; ?reverse is newest first; a filename prefix is a position", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-order-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-order-sys-"))
  const files = {
    "home.md": "# Home\n\n/blog/*\n\n/blog/*?reverse&count=1\n\n/tutorial/*\n",
    "blog/a.md": "---\ndate: 2026-01-01\n---\n# January\n",
    "blog/b.md": "---\ndate: 2026-02-01\n---\n# February\n",
    "tutorial/02-second.md": "# Second\n",
    "tutorial/10-last.md": "# Last\n",
    "tutorial/01-first.md": "# First\n"
  }
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  const site = await votive(createConfig(sourceFolder, { targetFolder: path.join(systemFolder, "out"), databasePath: path.join(systemFolder, "db"), cacheDirectory: path.join(systemFolder, "c"), logging: "silent" }))
  try {
    await (await site.build()).deferred
    const home = await readFile(path.join(systemFolder, "out", "index.html"), "utf-8")
    const lists = [...home.matchAll(/<ul class="listing[^"]*">(.*?)<\/ul>/gs)].map(match => [...match[1].matchAll(/<h1><a [^>]*>(.*?)<\/a><\/h1>/g)].map(title => title[1]))
    assert.deepEqual(lists, [["January", "February"], ["February"], ["First", "Second", "Last"]])
    assert.match(home, /class="listing folder_blog count_1 reverse_true"/)
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a page in a folder with a numerical order links the pages before and after it; an alphabetical folder has no buttons", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-seq-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-seq-sys-"))
  const files = {
    "home.md": "# Home\n",
    "blog/a.md": "---\ndate: 2026-01-01\n---\n# January\n",
    "blog/b.md": "---\ndate: 2026-02-01\n---\n# February\n",
    "blog/c.md": "---\ndate: 2026-03-01\n---\n# March\n",
    "notes/x.md": "# X\n",
    "notes/y.md": "# Y\n"
  }
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  const site = await votive(createConfig(sourceFolder, { targetFolder: path.join(systemFolder, "out"), databasePath: path.join(systemFolder, "db"), cacheDirectory: path.join(systemFolder, "c"), logging: "silent" }))
  const read = (file) => readFile(path.join(systemFolder, "out", file), "utf-8")
  try {
    await (await site.build()).deferred
    assert.match(await read("blog/b.html"), /<\/section><nav aria-label=Sequential><a rel=prev href=\/blog\/a>January<\/a><a rel=next href=\/blog\/c>March<\/a><\/nav>/)
    assert.match(await read("blog/a.html"), /<nav aria-label=Sequential><a rel=next href=\/blog\/b>February<\/a><\/nav>/, "the first page has only a next")
    assert.doesNotMatch(await read("notes/x.html"), /aria-label=Sequential/, "an order by title alone is no sequence")
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
