import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import sharp from "sharp"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * An SVG gets a PNG copy where a page needs a raster (plugins/images):
 * as `og:image`, which link previews don't draw as SVG, and as the
 * square `apple-touch-icon` of an SVG icon. The page itself keeps the
 * SVG.
 */

const DRAWING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect width="400" height="200" fill="#5119ff"/></svg>`
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#00edc6"/></svg>`

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-svg-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-svg-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  let site
  try {
    for (const [name, body] of Object.entries(files)) await writeFile(path.join(sourceFolder, name), body)
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    await run(targetFolder)
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

test("an SVG page image is the page's SVG, and its og:image a 1200-px PNG copy named by the SVG's content", async () => {
  await withSite({
    "settings.md": "---\nname: T\ndomain: example.com\n---\n",
    "home.md": "# Home\n",
    "post.md": "---\nimage: /drawing.svg\n---\n# Post\n",
    "drawing.svg": DRAWING
  }, async (output) => {
    const html = await readFile(path.join(output, "post.html"), "utf-8")
    const files = await readdir(output)
    const raster = files.find(name => /^drawing-[0-9a-f]{8}\.png$/.test(name))
    assert.ok(raster, `a PNG copy is published: ${files.join(", ")}`)
    assert.match(html, new RegExp(`<meta property=og:image content=https://example.com/${raster}>`))
    const { width, height, format } = await sharp(path.join(output, raster)).metadata()
    assert.deepEqual({ width, height, format }, { width: 1200, height: 600, format: "png" }, "drawn at 1200 wide, in the SVG's proportions")
    assert.ok(files.includes("drawing.svg"), "the SVG itself is published as it is")
  })
})

test("an SVG used only on a page gets no PNG copy", async () => {
  await withSite({
    "settings.md": "---\nname: T\n---\n",
    "home.md": "# Home\n\nText first, so the image is content.\n\n![A drawing](/drawing.svg)\n",
    "drawing.svg": DRAWING
  }, async (output) => {
    const files = await readdir(output)
    assert.deepEqual(files.filter(name => name.startsWith("drawing")), ["drawing.svg"])
  })
})

test("an SVG fallback_image is a PNG copy in og:image", async () => {
  await withSite({
    "settings.md": "---\nname: T\ndomain: example.com\nfallback_image: drawing.svg\n---\n",
    "home.md": "# Home\n",
    "drawing.svg": DRAWING
  }, async (output) => {
    const html = await readFile(path.join(output, "index.html"), "utf-8")
    assert.match(html, /<meta property=og:image content=https:\/\/example\.com\/drawing-[0-9a-f]{8}\.png>/)
  })
})

test("an SVG icon is linked as it is, and its square 192-px PNG copy as the apple-touch-icon", async () => {
  await withSite({
    "settings.md": "---\nname: T\nicon: icon.svg\n---\n",
    "home.md": "# Home\n",
    "icon.svg": ICON
  }, async (output) => {
    const html = await readFile(path.join(output, "index.html"), "utf-8")
    assert.match(html, /<link href=\/icon\.svg rel=icon type=image\/svg\+xml>/)
    const touch = html.match(/<link href=\/(favicon-[0-9a-f]{8}\.png) rel=apple-touch-icon>/)
    assert.ok(touch, "an apple-touch-icon is linked")
    const { width, height } = await sharp(path.join(output, touch[1])).metadata()
    assert.deepEqual({ width, height }, { width: 192, height: 192 })
  })
})

test("an SVG with no size to draw at (no viewBox, no width) gets no PNG copy, and no error", async () => {
  await withSite({
    "settings.md": "---\nname: T\ndomain: example.com\nicon: icon.svg\n---\n",
    "home.md": "---\nimage: /drawing.svg\n---\n# Home\n",
    "icon.svg": "<svg/>",
    "drawing.svg": "<svg xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"10\" height=\"10\"/></svg>"
  }, async (output) => {
    const files = await readdir(output)
    assert.deepEqual(files.filter(name => name.endsWith(".png") && name !== "favicon-placeholder.png"), [])
    const html = await readFile(path.join(output, "index.html"), "utf-8")
    assert.match(html, /<meta property=og:image content=https:\/\/example\.com\/drawing\.svg>/, "the SVG itself, as before")
    assert.doesNotMatch(html, /apple-touch-icon/)
  })
})
