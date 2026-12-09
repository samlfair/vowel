import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { globParams, globDirective } from "../plugins/html/editor/directives.js"
import { readListing, writeListing } from "../plugins/html/editor/embeds.js"

test("?view=kanban renders a column per value of its column property, pages without one first, and round-trips from its classes", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-kanban-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-kanban-sys-"))
  let site
  try {
    await mkdir(path.join(sourceFolder, "ideas"))
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\n---\n")
    await writeFile(path.join(sourceFolder, "ideas", "one.md"), "---\nstage: growing\n---\n\n# One\n")
    await writeFile(path.join(sourceFolder, "ideas", "two.md"), "---\nstage: seedling\n---\n\n# Two\n")
    await writeFile(path.join(sourceFolder, "ideas", "three.md"), "---\nstage: growing\n---\n\n# Three\n")
    await writeFile(path.join(sourceFolder, "ideas", "four.md"), "# Four\n")
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\n/ideas/*?view=kanban&column=stage&ordering=alphabetical\n")

    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder, databasePath: path.join(systemFolder, ".votive.db"), cacheDirectory: path.join(systemFolder, ".cache"), logging: "silent"
    }))
    await (await site.build()).deferred

    const html = await readFile(path.join(targetFolder, "index.html"), "utf-8")
    const board = html.match(/<ul class="listing[^"]*view_kanban[^"]*">[\s\S]*<\/ul>/)?.[0]
    assert.ok(board, `expected a kanban listing:\n${html}`)
    const columns = [...board.matchAll(/<data(?: value=([\w"]+))?>([^<]*)<\/data>/g)].map(match => match[2])
    assert.deepEqual(columns, ["No stage", "growing", "seedling"])
    assert.match(board, /data-count=2><p><data value=growing>growing<\/data>/)
    const growing = board.slice(board.indexOf(">growing<"), board.indexOf(">seedling<"))
    assert.match(growing, /One/)
    assert.match(growing, /Three/)
    assert.doesNotMatch(growing, /Two|Four/)
    assert.match(board.slice(board.indexOf(">No stage<"), board.indexOf(">growing<")), /Four/)

    const classes = board.match(/class="([^"]*)"/)[1].split(" ")
    assert.equal(globDirective(globParams(classes)), "/ideas/*?view=kanban&ordering=alphabetical")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a board's columns are its pages' stage unless it names a column", () => {
  assert.equal(globDirective({ folder: "blog", recursive: false, view: "kanban", column: "stage" }), "/blog/*?view=kanban")
  assert.equal(globDirective({ folder: "blog", recursive: false, view: "kanban", column: "phase", columns: ["new", "done"] }), "/blog/*?view=kanban&column=phase&columns=new,done")
})

test("?position names the property a board's order is kept in; it leads any ordering, and round-trips", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-position-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-position-sys-"))
  let site
  try {
    await mkdir(path.join(sourceFolder, "ideas"))
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\n---\n")
    await writeFile(path.join(sourceFolder, "ideas", "apple.md"), "---\nstage: growing\nrank: 2\n---\n\n# Apple\n")
    await writeFile(path.join(sourceFolder, "ideas", "banana.md"), "---\nstage: growing\nrank: 1\n---\n\n# Banana\n")
    await writeFile(path.join(sourceFolder, "ideas", "cherry.md"), "---\nstage: growing\n---\n\n# Cherry\n")
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\n/ideas/*?view=kanban&column=stage&ordering=alphabetical&position=rank\n")

    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder, databasePath: path.join(systemFolder, ".votive.db"), cacheDirectory: path.join(systemFolder, ".cache"), logging: "silent"
    }))
    await (await site.build()).deferred

    const html = await readFile(path.join(targetFolder, "index.html"), "utf-8")
    const board = html.match(/<ul class="listing[^"]*view_kanban[^"]*">[\s\S]*<\/ul>/)?.[0]
    const titles = [...board.matchAll(/>(Apple|Banana|Cherry)</g)].map(match => match[1]).slice(0, 3)
    // Ranked first, in rank order; the unranked page after, alphabetically.
    assert.deepEqual(titles, ["Banana", "Apple", "Cherry"])
    const classes = board.match(/class="([^"]*)"/)[1].split(" ")
    assert.ok(classes.includes("position_rank"))
    assert.equal(globDirective(globParams(classes)), "/ideas/*?view=kanban&ordering=alphabetical&position=rank")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a listing's position survives the editor's settings dialog", () => {
  const listing = readListing("./*?view=kanban&column=phase&columns=a,b&position=rank")
  assert.equal(listing.position, "rank")
  assert.equal(writeListing(listing), "./*?view=kanban&column=phase&columns=a,b&position=rank")
  assert.equal(writeListing({ ...readListing("./*?view=kanban"), position: "order" }), "./*?view=kanban&position=order")
})

test("?columns are always shown, in their order, after the pages with no value and before any other value", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-columns-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-columns-sys-"))
  let site
  try {
    await mkdir(path.join(sourceFolder, "ideas"))
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: T\n---\n")
    await writeFile(path.join(sourceFolder, "ideas", "one.md"), "---\nphase: done\n---\n\n# One\n")
    await writeFile(path.join(sourceFolder, "ideas", "two.md"), "---\nphase: parked\n---\n\n# Two\n")
    await writeFile(path.join(sourceFolder, "ideas", "three.md"), "# Three\n")
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\n/ideas/*?view=kanban&column=phase&columns=new,started,done\n")
    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder, databasePath: path.join(systemFolder, ".votive.db"), cacheDirectory: path.join(systemFolder, ".cache"), logging: "silent"
    }))
    await (await site.build()).deferred
    const html = await readFile(path.join(targetFolder, "index.html"), "utf-8")
    const board = html.match(/<ul class="listing[^"]*view_kanban[^"]*">[\s\S]*<\/ul>/)?.[0]
    const columns = [...board.matchAll(/<data(?: value=[\w"]+)?>([^<]*)<\/data>/g)].map(match => match[1])
    assert.deepEqual(columns, ["No phase", "new", "started", "done", "parked"])
    assert.match(board, /data-count=0><p><data value=new>/)
    const classes = board.match(/class="([^"]*)"/)[1].split(" ")
    assert.equal(globDirective(globParams(classes)), "/ideas/*?view=kanban&column=phase&columns=new,started,done")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
