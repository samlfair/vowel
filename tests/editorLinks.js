import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import votive from "votive"
import { createConfig } from "../config.js"
import { links, headings } from "../plugins/editor/links.js"
import { rankLinks, linkItem, sectionOf, headingItems } from "../plugins/html/editor/links.js"

/**
 * `editor-links` and `editor-headings`, the editor link picker's two
 * commands (tasks/3-in-review/link-picker.md). What they answer is
 * the build's own answer: the urls, the sources, which pages exist and
 * which are hidden all come from the targets a real build left behind,
 * so these tests build a site and ask about it.
 *
 * The `api` here is the shape votive hands a command
 * (votive/lib/commandAPI.js), built from the site's database: votive
 * tests its own reads, and this keeps these tests honest with any
 * installed votive. Only `source()`'s existence is used - whether a
 * target came from a file or from a stub - so nothing here reads bytes.
 */
function commandAPI(site) {
  const database = site.database
  return {
    target: (file) => database.target.get(file),
    targetBySource: (source) => database.target.getBySource(source),
    targets: (params = {}) => database.target.getByFolder({ ...params, dependent: undefined }),
    settings: (folder = "") => database.setting.getByFolder(folder),
    source: (file) => database.source.getFile(file)
  }
}

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-links-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-links-sys-"))
  const site = await (async () => {
    for (const [file, body] of Object.entries(files)) {
      const full = path.join(sourceFolder, file)
      await mkdir(path.dirname(full), { recursive: true })
      if (file.endsWith(".jpg")) await sharp({ create: { width: 60, height: 40, channels: 3, background: "#406080" } }).jpeg().toFile(full)
      else await writeFile(full, body)
    }
    return votive(createConfig(sourceFolder, {
      targetFolder: path.join(systemFolder, "output"),
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
  })()
  try {
    await (await site.build()).deferred
    const api = commandAPI(site)
    const ask = (payload) => links(payload, { api })
    await run({ ask, api, sourceFolder })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const named = (result, name) => result.links.find(entry => entry.name === name)

test("a page's entry is the build's: its file, its url, and its folder shown beside it", async () => {
  await withSite({
    "home.md": "# Home\n",
    "blog/Field Notes.md": "# Field Notes\n\nA post.\n",
    "about.md": "# About\n"
  }, async ({ ask }) => {
    const result = await ask({ page: "home.md", for: "url" })
    const post = named(result, "Field Notes")
    assert.deepEqual(post, { kind: "page", file: "blog/Field Notes.md", url: "/blog/field-notes", name: "Field Notes", folder: "blog" })
    assert.ok(named(result, "about"), "every other page is there")
    assert.ok(!named(result, "home"), "and the page being edited is not")
  })
})

test("a generated page is offered by its url, with no file to name", async () => {
  await withSite({
    "home.md": "# Home\n",
    "blog/first.md": "# First\n\nTagged #design.\n"
  }, async ({ ask }) => {
    const result = await ask({ page: "home.md", for: "url" })
    const generated = result.links.filter(entry => entry.kind === "generated")
    const urls = generated.map(entry => entry.url).sort()
    assert.ok(urls.includes("/blog"), `the folder index: ${urls}`)
    assert.ok(urls.includes("/tags/design"), `the tag page: ${urls}`)
    assert.ok(generated.every(entry => entry.file === undefined), "a stub has no file to name")
    assert.deepEqual(generated.find(entry => entry.url === "/blog").name, "/blog", "so it shows its url")
  })
})

test("a draft is offered nowhere, and neither is a deleted or a hidden page", async () => {
  await withSite({
    "home.md": "# Home\n",
    "draft.md": "---\nstatus: draft\n---\n\n# Draft\n",
    "gone.md": "---\nstatus: deleted\n---\n\n# Gone\n",
    "quiet.md": "---\nstatus: hidden\n---\n\n# Quiet\n",
    "about.md": "# About\n"
  }, async ({ ask }) => {
    for (const trigger of ["wikilink", "url", "path"]) {
      const result = await ask({ page: "home.md", for: trigger })
      const names = result.links.map(entry => entry.name)
      assert.ok(names.includes("about"), `${trigger}: an ordinary page is there`)
      assert.ok(!names.includes("draft"), `${trigger}: a draft has no url to link`)
      assert.ok(!names.includes("gone"), `${trigger}: a deleted page is kept only for its record`)
      assert.ok(!names.includes("quiet"), `${trigger}: a page hidden on purpose stays hidden`)
    }
  })
})

test("each trigger is offered what it can insert", async () => {
  await withSite({
    "home.md": "# Home\n",
    "card-only.md": "---\nhtml_file: false\n---\n\n# Card Only\n",
    "notes.pdf": "%PDF-1.4 a document\n"
  }, async ({ ask }) => {
    const wikilink = await ask({ page: "home.md", for: "wikilink" })
    assert.ok(!named(wikilink, "card-only"), "a page with no file has no url, so no wikilink reaches it")
    assert.ok(!named(wikilink, "notes"), "and a wikilink names notes, not files")

    const url = await ask({ page: "home.md", for: "url" })
    assert.equal(named(url, "notes").url, "/notes.pdf", "the link bar offers a file")
    assert.ok(!named(url, "card-only"), "and not a page served nowhere")

    const paths = await ask({ page: "home.md", for: "path" })
    assert.equal(named(paths, "card-only").file, "card-only.md", "a card can name a page with no file")
    assert.equal(named(paths, "notes").file, "notes.pdf")
    assert.ok(paths.links.every(entry => entry.kind !== "generated"), "a generated page has no source path to name")
  })
})

test("an image is offered once, as the original a link is rewritten from", async () => {
  await withSite({
    "home.md": "# Home\n",
    "pic.jpg": ""
  }, async ({ ask }) => {
    const result = await ask({ page: "home.md", for: "url" })
    const pictures = result.links.filter(entry => entry.name.startsWith("pic"))
    assert.deepEqual(pictures.map(entry => entry.url), ["/pic.jpg"], `the original only: ${JSON.stringify(pictures)}`)
    assert.equal(pictures[0].kind, "file")
  })
})

test("a secret's pages are offered to each other, and to nobody else", async () => {
  await withSite({
    "home.md": "# Home\n",
    "members##purple-moon.md": "# Members\n",
    "members##purple-moon/Plan.md": "# Plan\n",
    "members##purple-moon/Notes.md": "# Notes\n"
  }, async ({ ask }) => {
    const outside = await ask({ page: "home.md", for: "wikilink" })
    assert.deepEqual(outside.links.map(entry => entry.name), [], "a page outside the secret is offered none of it")

    const inside = await ask({ page: "members##purple-moon/Plan.md", for: "wikilink" })
    const names = inside.links.map(entry => entry.name).sort((a, b) => a.localeCompare(b))
    assert.deepEqual(names, ["home", "members", "Notes"], `its own secret, and the site: ${names}`)

    const sibling = named(inside, "Notes")
    assert.equal(sibling.folder, "members", "the folder shown beside it is de-salted")
    assert.equal(sibling.name, "Notes", "and the name is the filename, which is what a wikilink matches (note_key)")
    assert.equal(sibling.file, "members##purple-moon/Notes.md", "the salt is only in the file, which is what a card has to name")
    assert.ok(sibling.url.startsWith("/") && !sibling.url.includes("purple-moon"), `the url is the hash the build published: ${sibling.url}`)
  })
})

test("headings come from the page as it was written, with the anchor an author types", async () => {
  await withSite({
    "home.md": "# Home\n",
    "guide.md": "# Guide\n\n## Kerning\n\nText.\n\n### Tracking is **close**\n"
  }, async ({ api }) => {
    const result = await headings({ file: "guide.md" }, { api })
    assert.deepEqual(result.headings, [
      { text: "Kerning", anchor: "kerning" },
      { text: "Tracking is close", anchor: "tracking-is-close" }
    ])
    const byURL = await headings({ url: "/guide" }, { api })
    assert.deepEqual(byURL.headings, result.headings, "a generated page is found by its url instead")
    assert.deepEqual((await headings({ file: "nothing.md" }, { api })).headings, [], "a page that isn't there has none")
  })
})

test("a command without the site's reads says so rather than guessing", async () => {
  await assert.rejects(() => links({ page: "home.md", for: "url" }, {}), /running site/)
  await assert.rejects(() => headings({ file: "home.md" }, {}), /running site/)
  await assert.rejects(() => links({ page: "home.md", for: "nonsense" }, { api: {} }), /no trigger/)
})

/**
 * The picker's ranking and its items, which every trigger shares
 * (plugins/html/editor/links.js). Pure, so they are tested here rather
 * than in a browser; that module asks for its data through the socket
 * and holds nothing else.
 */

const entry = (name, extra = {}) => ({ kind: "page", name, folder: "", file: `${name}.md`, url: `/${name.toLowerCase()}`, ...extra })

test("ranking puts a name that starts with the query first, then pages before files", () => {
  const entries = [
    entry("Notes on kerning"),
    entry("Kerning", { folder: "type" }),
    entry("kerning.pdf", { kind: "file", file: "kerning.pdf", url: "/kerning.pdf" }),
    entry("Tags", { kind: "generated", file: undefined, url: "/tags" })
  ]
  const names = rankLinks(entries, "kerning").map(item => item.name)
  assert.deepEqual(names, ["Kerning", "kerning.pdf", "Notes on kerning"], "a prefix first, then the page's kind decides")
  assert.equal(rankLinks(entries, "type")[0].name, "Kerning", "a folder is searched too")
  assert.equal(rankLinks(entries, "/tags")[0].name, "Tags", "and so is a url")
  assert.deepEqual(rankLinks(entries, "", 2).length, 2, "an empty query is everything, cut to the limit")
})

test("an item shows the filename, with its folder beside it", () => {
  assert.deepEqual(linkItem(entry("Field Notes", { folder: "blog" })), {
    id: "Field Notes.md",
    kind: "page",
    name: "Field Notes",
    where: "blog",
    entry: entry("Field Notes", { folder: "blog" })
  })
  const generated = linkItem({ kind: "generated", name: "/tags/design", folder: "", url: "/tags/design" })
  assert.equal(generated.where, "", "a generated page's name is its url, so nothing is shown twice")
  const rooted = linkItem({ kind: "file", name: "notes", folder: "", url: "/notes.pdf", file: "notes.pdf" })
  assert.equal(rooted.where, "/notes.pdf", "a file in the root shows where it is served")
})

test("a `#` names a page by what was typed, and then the headings are the list", () => {
  const entries = [entry("Guide"), entry("Other")]
  assert.equal(sectionOf(entries, "Guide#ker").page.name, "Guide", "by name, as a wikilink names it")
  assert.equal(sectionOf(entries, "/guide#ker").page.name, "Guide", "or by the url the link bar holds")
  assert.equal(sectionOf(entries, "Guide#ker").query, "ker")
  assert.equal(sectionOf(entries, "Guide"), null, "without a `#` there is no section")

  const headings = [{ text: "Kerning", anchor: "kerning" }, { text: "Tracking", anchor: "tracking" }]
  const items = headingItems(headings, "ker")
  assert.deepEqual(items.map(item => item.name), ["Kerning"])
  assert.equal(items[0].heading.anchor, "kerning", "the anchor a url needs travels with it")
})
