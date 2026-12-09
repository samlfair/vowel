import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { publishStatus } from "../plugins/publish/index.js"
import { saveCloudflareToken } from "../plugins/deploy-cloudflare/index.js"

/**
 * What the editor's Publish dialog shows before anything is sent (Dec 9):
 * read from the root settings.md, with no secret in it.
 */
test("publish-status reads the root settings and says how each would sign in", async (t) => {
  const folder = await mkdtemp(path.join(tmpdir(), "vowel-publish-"))
  t.after(() => rm(folder, { recursive: true, force: true }))
  await writeFile(path.join(folder, "settings.md"), "---\nname: Field Notes\ndomain: notes.example\ncloudflare_project: field-notes\natproto_did: did:plc:abc\n---\n")
  const saved = process.env.CLOUDFLARE_API_TOKEN
  process.env.CLOUDFLARE_API_TOKEN = "secret"
  t.after(() => { if (saved === undefined) delete process.env.CLOUDFLARE_API_TOKEN; else process.env.CLOUDFLARE_API_TOKEN = saved })
  const status = await publishStatus(null, { config: { sourceFolder: folder } })
  assert.equal(status.name, "Field Notes")
  assert.equal(status.projectName, "field-notes")
  assert.equal(status.cloudflare.signedIn, "environment")
  assert.equal(status.atproto.did, "did:plc:abc")
  assert.ok(!JSON.stringify(status).includes("secret"), "no token in what the page is sent")
})

test("a site with no settings has nothing set up", async (t) => {
  const folder = await mkdtemp(path.join(tmpdir(), "vowel-publish-"))
  t.after(() => rm(folder, { recursive: true, force: true }))
  const status = await publishStatus(null, { config: { sourceFolder: folder } })
  assert.equal(status.projectName, null)
  assert.equal(status.atproto, null)
})

test("an empty Cloudflare token is refused before anything is sent", async () => {
  await assert.rejects(saveCloudflareToken({ token: " " }, { config: { sourceFolder: "/nowhere" }, notify() {} }), /API token is required/)
})
