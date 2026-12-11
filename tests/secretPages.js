import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { stripVTControlCharacters } from "node:util"
import votive from "votive"
import { createConfig } from "../config.js"
import { secretRouter } from "../secretPaths.js"

/**
 * A project built with `overrides`; `lines` is what the build printed
 * with console.info, color stripped.
 */
async function withSite(files, overrides, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-secrets-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-secrets-sys-"))
  const lines = []
  const info = console.info
  console.info = (message) => lines.push(stripVTControlCharacters(String(message)))
  const site = await votive(createConfig(sourceFolder, {
    targetFolder: path.join(systemFolder, "output"),
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "essential",
    urlHostInterval: 0,
    ...overrides
  }))
  try {
    const write = async (relative, body) => {
      await mkdir(path.dirname(path.join(sourceFolder, relative)), { recursive: true })
      await writeFile(path.join(sourceFolder, relative), body)
    }
    for (const [relative, body] of Object.entries(files)) await write(relative, body)
    const build = async () => { await (await site.build({ defer: false })).deferred }
    await build()
    const read = (relative) => readFile(path.join(systemFolder, "output", relative), "utf8")
    await run({ lines, build, write, read })
  } finally {
    console.info = info
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const FILES = {
  "settings.md": "---\nname: T\ndomain: example.com\n---\n",
  "public.md": "# Public\n",
  "members##salt/welcome.md": "# Welcome\n",
  "draft##pepper.md": "# Draft\n",
  "quiet.md": "---\nstatus: hidden\n---\n# Quiet\n"
}

/** The url vowel's router gives a source, as the log prints it. */
const urlOf = (source) => `https://example.com/${secretRouter(source).toLowerCase().replace(/\.md$/, "")}`

const secretLines = (lines) => lines.filter(line => line.startsWith("secret:"))

test("a build prints each secret, file and url, once: a folder as its index, not its pages", async () => {
  await withSite(FILES, {}, async ({ lines, build }) => {
    assert.deepEqual(secretLines(lines).sort(), [
      `secret: draft##pepper.md → ${urlOf("draft##pepper.md")}`,
      `secret: members##salt.md → ${urlOf("members##salt.md")}`
    ].sort(), "the folder's index is the url to share for the whole folder; its pages could be thousands")
    assert.ok(!lines.some(line => line.includes("quiet") || line.includes("public")), "a page that is only hidden, or public, isn't a secret")

    await build()
    assert.equal(secretLines(lines).length, 2, "not again on the next pass")
  })
})

test("a new secret is printed when it appears, and a new page in a secret folder isn't", async () => {
  await withSite(FILES, {}, async ({ lines, build, write }) => {
    await write("members##salt/new.md", "# New\n")
    await build()
    assert.equal(secretLines(lines).length, 2)
    await write("plans##mint.md", "# Plans\n")
    await build()
    assert.equal(secretLines(lines).at(-1), `secret: plans##mint.md → ${urlOf("plans##mint.md")}`)
  })
})

test("the pages in a secret folder are in each other's navs, and nowhere else", async () => {
  const files = {
    ...FILES,
    "members##salt/second.md": "# Second\n",
    "members##salt/quiet.md": "---\nstatus: hidden\n---\n# Hush\n",
    "settings.md": "---\nname: T\ndomain: example.com\ntheme: wiki\n---\n"
  }
  await withSite(files, {}, async ({ read }) => {
    const welcome = await read(secretRouter("members##salt/welcome.html"))
    const local = welcome.match(/<nav aria-label=Local[\s\S]*?<\/nav>/)?.[0] ?? ""
    const global = welcome.match(/<nav aria-label=Global[\s\S]*?<\/nav>/)?.[0] ?? ""
    for (const nav of [local, global]) {
      assert.match(nav, />Second</, "a page in the same secret")
      assert.match(nav, />Members</, "the secret folder, without its salt")
      assert.match(nav, />Public</, "the site's own pages")
      assert.doesNotMatch(nav, /Hush|Draft|Quiet/, "not a page hidden on purpose, or another secret")
    }
    const outside = await read("public.html")
    assert.doesNotMatch(outside, /Welcome|Second|Members/, "a page outside the secret lists none of it")
    assert.doesNotMatch(welcome, /salt/, "no salt in the page")
  })
})

test("every build prints them, the ones that deploy and publish too; only silent logging doesn't", async () => {
  await withSite(FILES, { logging: "silent" }, async ({ lines }) => {
    assert.deepEqual(secretLines(lines), [])
  })
})
