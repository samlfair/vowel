import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A date is stored as UTC midnight and shown as that day wherever the
 * build runs. West of UTC, local time at that moment is still the day
 * before: dates showed a day early on any machine there, and passed on
 * a machine (or a CI runner) in UTC. Each test file runs in its own
 * process, so the time zone set here is this file's alone.
 */
process.env.TZ = "America/Los_Angeles"

test("a date is shown as its own day west of UTC, on the page and on a card", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-tz-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-tz-sys-"))
  const site = await votive(createConfig(sourceFolder, {
    targetFolder: path.join(systemFolder, "output"),
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "silent"
  }))
  try {
    assert.equal(new Date("2026-03-04T00:00:00.000Z").getDate(), 3, "the time zone took: local time is the day before")
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n\n/post\n")
    await writeFile(path.join(sourceFolder, "post.md"), "---\ndate: 2026-03-04\n---\n\n# Post\n")
    await (await site.build()).deferred
    const read = (file) => readFile(path.join(systemFolder, "output", file), "utf-8")
    assert.match(await read("post.html"), /<time[^>]*>March 4, 2026<\/time>/)
    assert.match(await read("index.html"), /<time[^>]*>March 4, 2026<\/time>/, "the card too")
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
