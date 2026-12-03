import test from "node:test"
import assert from "node:assert"
import path from "node:path"
import { mkdtemp, writeFile, readFile, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import votive from "votive"
import { createConfig } from "../config.js"

const stylesheets = path.join(import.meta.dirname, "..", "stylesheets")

test("no stylesheet sets the root's font size, so a reader's own text size applies (WCAG 1.4.4)", async () => {
  const names = (await readdir(stylesheets)).filter(name => name.endsWith(".css"))
  for (const name of names) {
    const css = await readFile(path.join(stylesheets, name), "utf-8")
    const rootRules = [...css.matchAll(/(?:^|[\s,}])(?:html|:root)\s*\{([^{}]*)\}/g)].map(match => match[1])
    assert.ok(rootRules.every(rule => !/(^|[\s;])font-size\s*:/.test(rule)), `${name} sets the root's font-size`)
  }
})

test("every page asks mobile browsers to follow the operating system's text size", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-textscale-src-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-textscale-sys-"))
  try {
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n")
    const targetFolder = path.join(systemFolder, "output")
    const site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: ":memory:",
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    await site.close()
    const html = await readFile(path.join(targetFolder, "index.html"), "utf-8")
    assert.ok(html.includes("<meta name=text-scale content=scale>"), html.slice(0, 400))
  } finally {
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
