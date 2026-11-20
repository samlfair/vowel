import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, mkdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A hero image's alt is empty unless `image_alt` says otherwise, on the
 * page and on its card; an image from the text keeps the alt written
 * there (per Sam, Nov 11 and 20). tasks: MINOR-hero-image-alt.md.
 */

test("a hero has alt=\"\", or image_alt; a card's first image keeps its own alt; image_alt in a settings file warns", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-alt-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-alt-sys-"))
  const png = await sharp({ create: { width: 40, height: 20, channels: 3, background: "#336699" } }).png().toBuffer()
  const files = {
    "settings.md": "---\nimage_alt: Nothing\n---\n",
    "home.md": "# Home\n\n/*\n",
    "plain.md": "---\nimage: door.png\n---\n# Plain\n",
    "described.md": "---\nimage: door.png\nimage_alt: A red door\n---\n# Described\n",
    "texted.md": "# Texted\n\nSome words first.\n\n![A blue door](door.png)\n",
    "door.png": png
  }
  const warnings = []
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  const site = await votive(createConfig(sourceFolder, {
    targetFolder: path.join(systemFolder, "out"), databasePath: path.join(systemFolder, "db"), cacheDirectory: path.join(systemFolder, "c"),
    log: (level, message) => level === "warn" && warnings.push(message)
  }))
  const read = (file) => readFile(path.join(systemFolder, "out", file), "utf-8")
  try {
    await (await site.build()).deferred
    const imgOf = (html) => html.match(/<img [^>]*>/)?.[0] ?? ""
    assert.match(imgOf((await read("plain.html")).match(/<main.*<\/main>/s)[0]), /\balt(?=[ >])/, "an empty alt, not none")
    assert.doesNotMatch(imgOf((await read("plain.html")).match(/<main.*<\/main>/s)[0]), /alt=/)
    assert.match(await read("described.html"), /<img [^>]*alt="A red door"/)
    const home = await read("index.html")
    const cards = Object.fromEntries([...home.matchAll(/<article class="?page_(\w+)"?\s*itemscope[^>]*>(.*?)<\/article>/gs)].map(match => [match[1], match[2]]))
    assert.match(imgOf(cards.plain), /\balt(?=[ >])/)
    assert.match(imgOf(cards.described), /alt="A red door"/)
    assert.match(imgOf(cards.texted), /alt="A blue door"/, "an inferred hero's alt is the one written in the text")
    assert.ok(warnings.some(message => /image_alt:` in a settings file does nothing/.test(message)), warnings.join("\n"))
    assert.doesNotMatch(await read("described.html"), /fm_image_alt/, "consumed, not shown as a property")
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
