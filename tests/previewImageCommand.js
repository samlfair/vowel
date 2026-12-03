import test from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import { mkdtemp, writeFile, rename, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { createConfig } from "../config.js"
import { startPreviewImage, pagePath } from "../plugins/preview-images/dev.js"

/**
 * `vowel preview-image [page]` (plugins/preview-images/dev.js): one
 * page's preview image as a live document, its stylesheet served from
 * the file and reloaded on save, and any other change only noticed.
 */

const get = (url) => fetch(url).then(async response => ({ status: response.status, type: response.headers.get("content-type"), text: await response.text() }))

/** The first event of `name` on the server's event stream, or a timeout. */
function nextEvent(port, name, trigger) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { request.destroy(); reject(new Error(`no ${name} event`)) }, 3000)
    const request = http.get(`http://127.0.0.1:${port}/__vowel/events`, (response) => {
      response.setEncoding("utf8")
      response.on("data", (chunk) => {
        if (chunk.includes(": connected")) trigger()
        if (chunk.includes(`event: ${name}`)) { clearTimeout(timer); request.destroy(); resolve(name) }
      })
    })
  })
}

/** Every event on the server's event stream in the `ms` after `trigger`. */
function eventsDuring(port, trigger, ms) {
  return new Promise((resolve) => {
    const events = []
    const request = http.get(`http://127.0.0.1:${port}/__vowel/events`, (response) => {
      response.setEncoding("utf8")
      response.on("data", (chunk) => {
        if (chunk.includes(": connected")) trigger().then(() => setTimeout(() => { request.destroy(); resolve(events) }, ms))
        events.push(...[...chunk.matchAll(/event: (\w+)/g)].map(match => match[1]))
      })
    })
  })
}

test("preview-image: a page's image document, its stylesheet from the file, a reload on save, and a notice for any other change", async () => {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-pi-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-pi-sys-"))
  let server
  try {
    await writeFile(path.join(sourceFolder, "settings.md"), "---\nname: Site\npreview_images: card.css\n---\n")
    await writeFile(path.join(sourceFolder, "home.md"), "# Home\n")
    await writeFile(path.join(sourceFolder, "post.md"), "---\ndescription: About the post\n---\n# A Post\n")
    await writeFile(path.join(sourceFolder, "card.css"), "h1 { color: red }\n")
    const config = createConfig(sourceFolder, {
      targetFolder: path.join(systemFolder, "output"),
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    })
    const messages = []
    server = await startPreviewImage({ page: "/post", port: 0 }, { config, notify: (message) => messages.push(message.message) })
    const base = `http://127.0.0.1:${server.port}`
    assert.ok(messages.some(message => message.includes(`localhost:${server.port}`)), "it says where it is")

    const shell = await get(`${base}/`)
    assert.match(shell.text, /<option selected>post\.html<\/option>/, "the page asked for is selected")
    assert.match(shell.text, /<option>index\.html<\/option>/, "and every page is listed")
    assert.match(shell.text, /card\.css, reloaded when it's saved/)

    const image = await get(`${base}/__vowel/image?page=post.html`)
    assert.equal(image.status, 200)
    assert.match(image.text, /--frontmatter-title: "A Post";/)
    assert.match(image.text, /--frontmatter-description: "About the post";/)
    assert.match(image.text, /--settings-name: "Site";/)
    assert.match(image.text, /<link rel="stylesheet" href="\/__vowel\/preview-style\.css">/)
    assert.match(image.text, /<h1[^>]*>A Post<\/h1>/)

    assert.equal((await get(`${base}/__vowel/preview-style.css`)).text, "h1 { color: red }\n")
    await nextEvent(server.port, "style", () => writeFile(path.join(sourceFolder, "card.css"), "h1 { color: blue }\n"))
    assert.equal((await get(`${base}/__vowel/preview-style.css`)).text, "h1 { color: blue }\n", "served from the file, with no build")

    const atomic = await eventsDuring(server.port, async () => {
      await writeFile(path.join(sourceFolder, "card.css.tmp"), "h1 { color: green }\n")
      await rename(path.join(sourceFolder, "card.css.tmp"), path.join(sourceFolder, "card.css"))
    }, 300)
    assert.ok(atomic.includes("style"), "a save through a temporary file reloads the stylesheet")
    assert.ok(!atomic.includes("stale"), "and the temporary file is not a change to the site")
    const again = await eventsDuring(server.port, () => writeFile(path.join(sourceFolder, "card.css"), "h1 { color: blue }\n"), 300)
    assert.deepEqual(again, ["style"], "the stylesheet is still watched after it was replaced")

    await nextEvent(server.port, "stale", () => writeFile(path.join(sourceFolder, "post.md"), "# A Post, edited\n"))
    assert.match((await get(`${base}/__vowel/image?page=post.html`)).text, /<h1[^>]*>A Post<\/h1>/, "nothing is rebuilt: the page is only told")

    const theme = await get(`${base}/typography.css`)
    assert.equal(theme.status, 200, "the theme's sheets are served from the site")
    assert.equal((await get(`${base}/__vowel/image?page=nope.html`)).status, 404)
  } finally {
    if (server) await server.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("preview-image: a page is named as a person types it", () => {
  assert.equal(pagePath(undefined), "index.html")
  assert.equal(pagePath("/"), "index.html")
  assert.equal(pagePath("/blog/post"), path.join("blog", "post.html"))
  assert.equal(pagePath("blog/post/"), path.join("blog", "post.html"))
  assert.equal(pagePath("blog/post.html"), path.join("blog", "post.html"))
})
