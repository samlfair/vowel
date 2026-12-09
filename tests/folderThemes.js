import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir, readdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { themeStylesheets, themeKey, LAYOUT_SHEETS } from "../plugins/styles/theme.js"

/**
 * A theme is a folder setting, so a folder can have its own. The root's
 * theme keeps the plain file names; any other theme's generated sheets
 * carry the theme's key, and folders sharing a theme share a file.
 */

test("themeStylesheets: every built-in named, the blog is the fallthrough and default its old name, an unknown theme gets nothing", () => {
  assert.deepEqual(themeStylesheets(undefined), ["reset.css", "typography.css", "colors.css", "roles.css", "components.css", "themes/blog.css"])
  assert.deepEqual(themeStylesheets("default"), themeStylesheets(undefined))
  assert.deepEqual(themeStylesheets("Docs"), ["reset.css", "typography.css", "colors.css", "roles.css", "components.css", "themes/docs.css"])
  assert.deepEqual(themeStylesheets("wiki").at(-1), "themes/wiki.css")
  assert.deepEqual(themeStylesheets("Reset"), ["reset.css"])
  assert.deepEqual(themeStylesheets("typography"), ["reset.css", "typography.css"])
  assert.deepEqual(themeStylesheets("bogus"), [])
})

test("themeStylesheets: a theme other than the root's gets keyed generated sheets; the bundled ones are shared", () => {
  const blog = { name: "blog", colors: ["#111111", "#222222"] }
  const key = themeKey(blog)
  assert.deepEqual(themeStylesheets(blog, undefined), ["reset.css", "typography.css", `colors-${key}.css`, "roles.css", "components.css", "themes/blog.css"])
  assert.deepEqual(themeStylesheets(blog, blog), ["reset.css", "typography.css", "colors.css", "roles.css", "components.css", "themes/blog.css"])
  // The key is over the canonical form: key order and spelling of the name don't matter.
  assert.equal(themeKey({ colors: ["#111111", "#222222"], name: "Default" }), key)
  assert.notEqual(themeKey({ name: "blog", colors: ["#222222", "#111111"] }), key)
})

test("a folder's theme gets its own colors; a folder with none inherits its ancestor's; the root keeps the plain names", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-themes-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-themes-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  let site
  try {
    const files = {
      "settings.md": "---\ntheme:\n  name: blog\n  colors:\n    - \"#ff0000\"\n    - \"#0000ff\"\n---\n",
      "home.md": "# Home\n",
      "blog/settings.md": "---\ntheme:\n  name: blog\n  colors:\n    - \"#00ff00\"\n    - \"#ff00ff\"\n---\n",
      "blog/post.md": "# Post\n",
      "blog/deep/note.md": "# Note\n",
      "shop/settings.md": "---\ntheme: reset\n---\n",
      "shop/hats.md": "# Hats\n",
      "shop/hats/red.md": "# Red\n",
      "styles.css": "body { margin: 0 }"
    }
    for (const [rel, body] of Object.entries(files)) {
      const full = path.join(sourceFolder, rel)
      await mkdir(path.dirname(full), { recursive: true })
      await writeFile(full, body)
    }
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred

    const page = (file) => readFile(path.join(targetFolder, file), "utf-8")
    const links = (html) => [...html.matchAll(/<link rel=stylesheet href=\/([^?>]+)/g)].map(m => m[1])
    const blogKey = themeKey({ name: "blog", colors: ["#00ff00", "#ff00ff"] })

    assert.deepEqual(links(await page("index.html")), ["reset.css", "typography.css", "colors.css", "roles.css", "components.css", "themes/blog.css", "styles.css"])
    assert.deepEqual(links(await page(path.join("blog", "post.html"))), ["reset.css", "typography.css", `colors-${blogKey}.css`, "roles.css", "components.css", "themes/blog.css", "styles.css"])
    assert.deepEqual(links(await page(path.join("blog", "deep", "note.html"))), links(await page(path.join("blog", "post.html"))), "a subfolder inherits blog's theme")
    assert.deepEqual(links(await page(path.join("shop", "hats.html"))), ["reset.css", "styles.css"])
    assert.deepEqual(links(await page(path.join("shop", "hats", "red.html"))), ["reset.css", "styles.css"], "reset at shop means reset below it, not the blog")

    // Both color files exist, each from its own palette, and no other generated sheet does.
    const root = await readdir(targetFolder)
    assert.deepEqual(root.filter(name => /^colors/.test(name)).sort(), ["colors.css", `colors-${blogKey}.css`].sort())
    const rootColors = await page("colors.css")
    const blogColors = await page(`colors-${blogKey}.css`)
    assert.notEqual(rootColors, blogColors)
    assert.ok(rootColors.includes("--color-primary-") && blogColors.includes("--color-primary-"))
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a theme's layout is linked last, cascades with it, and every layout sheet is published; layout: and default warn", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-layout-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-layout-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  let site
  try {
    const files = {
      "home.md": "# Home\n",
      "docs/settings.md": "---\ntheme: Docs\n---\n",
      "docs/guide.md": "# Guide\n",
      "docs/deep/note.md": "# Note\n",
      "wiki/settings.md": "---\nlayout: wiki\ntheme: reset\n---\n",
      "wiki/page.md": "---\nlayout: post\n---\n# Page\n",
      "old/settings.md": "---\ntheme:\n  name: Default\n---\n",
      "old/page.md": "# Old\n"
    }
    const warnings = []
    for (const [rel, body] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(sourceFolder, rel)), { recursive: true })
      await writeFile(path.join(sourceFolder, rel), body)
    }
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      log: (level, message) => { if (level === "warn") warnings.push(message) }
    }))
    await (await site.build()).deferred
    const page = (file) => readFile(path.join(targetFolder, file), "utf-8")
    const links = (html) => [...html.matchAll(/<link rel=stylesheet href=\/([^?>]+)/g)].map(m => m[1])

    assert.equal(links(await page("index.html")).at(-1), "themes/blog.css", "no theme is the blog")
    assert.equal(links(await page(path.join("docs", "guide.html"))).at(-1), "themes/docs.css")
    assert.equal(links(await page(path.join("docs", "deep", "note.html"))).at(-1), "themes/docs.css", "a subfolder inherits it")
    assert.deepEqual(links(await page(path.join("wiki", "page.html"))), ["reset.css"], "reset has no layout, and layout: is not read")
    assert.equal(links(await page(path.join("old", "page.html"))).at(-1), "themes/blog.css", "default is the blog")
    assert.equal(warnings.filter(message => message.includes("write `theme: wiki`")).length, 1, "layout: wiki points at its theme")
    assert.equal(warnings.filter(message => message.includes("`Default` theme is `blog` now")).length, 1)
    assert.ok(!warnings.some(message => message.includes("page.md")), "Jekyll's layout: post is the author's own")

    const published = (await readdir(targetFolder, { recursive: true })).map(file => file.split(path.sep).join("/"))
    for (const sheet of LAYOUT_SHEETS) assert.ok(published.includes(sheet), sheet)
    const docs = await readFile(path.join(targetFolder, "themes", "docs.css"), "utf-8")
    assert.match(docs, /@import "\.\.\/navs\/global-sidebar-static\.css"/, "a theme imports its layout's parts")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})
