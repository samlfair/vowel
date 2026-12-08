import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { globParams, globDirective } from "../plugins/html/editor/directives.js"

test("?view=kanban renders a column per value of the group property, pages without one last, and round-trips from its classes", async () => {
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
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\n/ideas/*?view=kanban&group=stage&ordering=alphabetical\n")

    const targetFolder = path.join(systemFolder, "output")
    site = await votive(createConfig(sourceFolder, {
      targetFolder, databasePath: path.join(systemFolder, ".votive.db"), cacheDirectory: path.join(systemFolder, ".cache"), logging: "silent"
    }))
    await (await site.build()).deferred

    const html = await readFile(path.join(targetFolder, "index.html"), "utf-8")
    const board = html.match(/<ul class="listing[^"]*view_kanban[^"]*">[\s\S]*<\/ul>/)?.[0]
    assert.ok(board, `expected a kanban listing:\n${html}`)
    const columns = [...board.matchAll(/<data(?: value=([\w"]+))?>([^<]*)<\/data>/g)].map(match => match[2])
    assert.deepEqual(columns, ["growing", "seedling", "No stage"])
    assert.match(board, /data-count=2><p><data value=growing>growing<\/data>/)
    const growing = board.slice(board.indexOf(">growing<"), board.indexOf(">seedling<"))
    assert.match(growing, /One/)
    assert.match(growing, /Three/)
    assert.doesNotMatch(growing, /Two|Four/)
    assert.match(board.slice(board.indexOf(">No stage<")), /Four/)

    const classes = board.match(/class="([^"]*)"/)[1].split(" ")
    assert.equal(globDirective(globParams(classes)), "/ideas/*?view=kanban&group=stage&ordering=alphabetical")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a kanban groups by status unless it names a group", () => {
  assert.equal(globDirective({ folder: "blog", recursive: false, view: "kanban", group: "status" }), "/blog/*?view=kanban")
})
