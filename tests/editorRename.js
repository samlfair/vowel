import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, readdir, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import editor, { renamePage } from "../plugins/editor/index.js"

/**
 * A page and the folder of its subpages are renamed together (Dec 9,
 * per Sam): `blog.md` and `blog/` are one page, and the editor never
 * leaves one behind. Renaming happens through `renamePage`, which
 * `editor-secret` uses to add or remove a key.
 */

/** A project with the given files, each `path: text`. */
async function project(files) {
  const sourceFolder = await mkdtemp(path.join(os.tmpdir(), "vowel-rename-"))
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  return { sourceFolder }
}

/** Every file in the project, project-relative and sorted. */
async function listing(config) {
  const entries = await readdir(config.sourceFolder, { recursive: true, withFileTypes: true })
  return entries
    .filter(entry => entry.isFile())
    .map(entry => path.relative(config.sourceFolder, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
    .sort()
}

test("a page's folder is renamed with its file", async (t) => {
  const config = await project({ "blog.md": "# Blog\n", "blog/first.md": "# First\n", "about.md": "# About\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const result = await renamePage(config, "blog.md", "Journal")
  assert.equal(result.path, "Journal.md")
  assert.equal(result.folder, "Journal")
  assert.equal(result.url, "/journal")
  assert.deepEqual(await listing(config), ["Journal.md", "Journal/first.md", "about.md"])
})

test("a page without a folder is renamed alone", async (t) => {
  const config = await project({ "notes/Plans.md": "# Plans\n", "notes/other/x.md": "# X\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const result = await renamePage(config, "notes/Plans.md", "Ideas")
  assert.equal(result.path, "notes/Ideas.md")
  assert.equal(result.folder, undefined)
  assert.deepEqual(await listing(config), ["notes/Ideas.md", "notes/other/x.md"])
})

test("the folder is the one the page's url leads into, whatever its case", async (t) => {
  const config = await project({ "Field Notes.md": "# Field Notes\n", "field-notes/day.md": "# Day\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  await renamePage(config, "Field Notes.md", "Logbook")
  assert.deepEqual(await listing(config), ["Logbook.md", "Logbook/day.md"])
})

test("a rename is refused, changing nothing, when the folder's new name is taken", async (t) => {
  const config = await project({ "blog.md": "# Blog\n", "blog/first.md": "# First\n", "Journal/old.md": "# Old\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const result = await renamePage(config, "blog.md", "Journal")
  assert.equal(result.error, "exists")
  assert.deepEqual(await listing(config), ["Journal/old.md", "blog.md", "blog/first.md"])
})

test("a rename is refused when the file's new name is taken", async (t) => {
  const config = await project({ "blog.md": "# Blog\n", "Journal.md": "# Journal\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const result = await renamePage(config, "blog.md", "Journal")
  assert.equal(result.error, "exists")
  assert.deepEqual(await listing(config), ["Journal.md", "blog.md"])
})

test("a key makes a page and its folder secret, and taking it off makes both public", async (t) => {
  const config = await project({ "Plans.md": "# Plans\n", "Plans/q1.md": "# Q1\n" })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const secret = editor.commands["editor-secret"]
  const hidden = await secret({ path: "Plans.md", key: "blue-whale" }, { config })
  assert.equal(hidden.path, "Plans##blue-whale.md")
  assert.deepEqual(await listing(config), ["Plans##blue-whale.md", "Plans##blue-whale/q1.md"])
  assert.notEqual(hidden.url, "/plans", "a secret page is served at its hash")
  const shown = await secret({ path: hidden.path, key: "" }, { config })
  assert.equal(shown.url, "/plans")
  assert.deepEqual(await listing(config), ["Plans.md", "Plans/q1.md"])
})

test("the secrets the editor lists are secret pages and folders, not a folder's pages", async (t) => {
  const config = await project({
    "plans##mint.md": "# Plans\n",
    "members##salt/welcome.md": "# Welcome\n",
    "members##salt/deep/more.md": "# More\n",
    "blog/drafts##pepper/one.md": "# One\n",
    "blog/drafts##pepper.md": "# Drafts\n",
    "public.md": "# Public\n"
  })
  t.after(() => rm(config.sourceFolder, { recursive: true }))
  const { pages } = await editor.commands["editor-secrets"]({}, { config })
  assert.deepEqual(pages.map(page => page.path), ["blog/drafts##pepper.md", "members##salt.md", "plans##mint.md"])
})
