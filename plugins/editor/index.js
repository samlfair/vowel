import { readFile, writeFile, mkdir, readdir, stat, rename } from "node:fs/promises"
import path from "node:path"
import { stringify } from "yaml"
import { openFile, mergeEdit, hashOf, serializeBlock, parseBlocks } from "./source.js"
import { markSelection } from "./marks.js"
import { EXPECTED, STATUSES } from "../markdown/frontmatter.js"
import { secretRouter, displayPath } from "../../secretPaths.js"

// The in-page editor's commands: everything it reads from the project
// and writes to it goes through these, over the dev server's socket.
// Experimental, registered only under `vowel --editor`
// (tasks/2-in-progress/editor.md). Votive refuses commands while the
// server faces the network, so these only ever serve the author's own
// browser.

/** @import * as Votive from "votive" */

/**
 * A project-relative path as an absolute one, or an error for anything
 * that leaves the project or names one of Vowel's own folders.
 * @param {Votive.VotiveConfig} config
 * @param {unknown} relative
 */
function resolve(config, relative) {
  if (typeof relative !== "string") throw new Error("A path is required.")
  const absolute = path.resolve(config.sourceFolder, relative)
  const inside = path.relative(config.sourceFolder, absolute)
  if (inside.startsWith("..") || path.isAbsolute(inside)) throw new Error(`${relative} is outside the project.`)
  if (inside.split(path.sep).some(segment => segment.startsWith(".") || segment.startsWith("$") || segment === "node_modules")) {
    throw new Error(`${relative} is in a folder Vowel doesn't read.`)
  }
  return absolute
}

/** @param {string} absolute */
async function readText(absolute) {
  try {
    return await readFile(absolute, "utf-8")
  } catch (error) {
    if (error.code === "ENOENT") return null
    throw error
  }
}

/** @param {string} absolute */
async function exists(absolute) {
  try {
    await stat(absolute)
    return true
  } catch {
    return false
  }
}

/**
 * A file or folder name as its url segment, the way the markdown
 * router (plugins/markdown/index.js) spells it: every character but a
 * word character a hyphen, hyphens collapsed, lowercased.
 * @param {string} name - without its extension
 */
function routed(name) {
  return name.replaceAll(/[^\w\/]/g, "-").replaceAll(/--+/g, "-").toLowerCase()
}

/**
 * The entry in a folder that a url segment names: a page (`.md`) or a
 * folder whose routed name is the segment.
 * @param {string} folder - absolute
 * @param {string} segment
 * @param {"file" | "folder"} kind
 */
async function entryFor(folder, segment, kind) {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => [])
  const found = entries.find(entry => kind === "folder"
    ? entry.isDirectory() && routed(entry.name) === segment
    : entry.isFile() && entry.name.endsWith(".md") && routed(entry.name.slice(0, -3)) === segment)
  return found?.name ?? null
}

/**
 * A file name is at most 255 bytes on most systems; a title becomes one
 * well short of that, with room for `.md` and a salt.
 */
const MAX_NAME_BYTES = 120

/**
 * A page's title as its file's name, as Obsidian names a note: the
 * title as typed, less the characters a file name or a wikilink can't
 * hold, and cut at a word when it is too long for one.
 * @param {string} title
 */
function fileNameOf(title) {
  const name = title.replace(/[\\/:*?"<>|#^\[\]]/g, " ").replace(/\s+/g, " ").replace(/^[\s.]+/, "").trim()
  if (Buffer.byteLength(name) <= MAX_NAME_BYTES) return name
  // Too long for a file name: the words that fit, else the characters.
  const words = name.split(" ")
  const fit = words.findIndex((_, index) => Buffer.byteLength(words.slice(0, index + 1).join(" ")) > MAX_NAME_BYTES)
  if (fit > 0) return words.slice(0, fit).join(" ")
  const characters = [...name]
  const cut = characters.findIndex((_, index) => Buffer.byteLength(characters.slice(0, index + 1).join("")) > MAX_NAME_BYTES)
  return characters.slice(0, cut).join("")
}

/**
 * A file name from an upload's name: lowercase words joined by hyphens.
 * @param {string} title
 */
function slugOf(title) {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * `editor-open {path}`: the file as the editor works on it.
 * @param {{path: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function open({ path: filePath }, { config }) {
  const text = await readText(resolve(config, filePath))
  if (text === null) return { missing: true, path: filePath }
  // The keys Vowel reads and its statuses, so the editor knows which of
  // a page's keys the page shows (the author's own) and which instruct
  // the build, as plugins/html/index.js's genericKeys() decides.
  return { ...openFile(text, filePath), text, expected: Object.keys(EXPECTED), statuses: STATUSES }
}

/**
 * `editor-save`: merges an edit into the file (source.js, mergeEdit).
 * Refused, with the blocks in conflict, when a block the editor changed
 * was changed on disk too, unless `force`. A file that doesn't exist
 * is created when the edit says it expected none (`hash: null`).
 * @param {any} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function save(payload, { config }) {
  const absolute = resolve(config, payload.path)
  const current = await readText(absolute)
  if (current === null && payload.hash) {
    return { error: "missing", message: `${payload.path} was deleted or moved since it was opened.` }
  }
  const result = mergeEdit(current ?? "", payload.path, payload)
  if (result.conflicts.length) return { error: "conflict", conflicts: result.conflicts, message: `${payload.path} changed on disk, in a part you edited too.` }
  if (current !== result.text) {
    await mkdir(path.dirname(absolute), { recursive: true })
    await writeFile(absolute, result.text, "utf-8")
  }
  return { keys: result.keys, merged: result.merged, opened: openFile(result.text, payload.path) }
}

/**
 * `editor-mark {path, type, remove?, selected, before, after}`: read
 * mode's strikethrough or highlight, made in the file (marks.js). The
 * file is read as it is now, so there is nothing to conflict with.
 * @param {{path: string, type: "highlight" | "delete", remove?: boolean, selected: string, before?: string, after?: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function mark(payload, { config }) {
  const absolute = resolve(config, payload.path)
  const current = await readText(absolute)
  if (current === null) return { error: "missing", message: `${payload.path} was deleted or moved.` }
  const result = markSelection(current, payload)
  if ("error" in result) return result
  await writeFile(absolute, result.text, "utf-8")
  return { saved: true }
}

/**
 * `editor-replace {path, hash, text}`: the whole file, from the source
 * view. Refused when the file changed since `hash`, unless `force`.
 * @param {{path: string, hash: string | null, text: string, force?: boolean}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function replace({ path: filePath, hash, text, force }, { config }) {
  const absolute = resolve(config, filePath)
  const current = await readText(absolute)
  if (!force && (current === null ? hash !== null : hashOf(current) !== hash)) {
    return { error: "conflict", message: `${filePath} changed on disk since it was opened.` }
  }
  await mkdir(path.dirname(absolute), { recursive: true })
  await writeFile(absolute, text, "utf-8")
  return { opened: openFile(text, filePath) }
}

/**
 * The folder a page's subpages go in: `blog/post.md`'s are in
 * `blog/post/`, and the home page's are the root's.
 * @param {string | null} parent - the parent page's source path, or null for the root
 */
function subfolderOf(parent) {
  if (!parent) return ""
  const parsed = path.posix.parse(parent)
  if (!parsed.dir && parsed.name === "home") return ""
  return path.posix.join(parsed.dir, parsed.name)
}

/**
 * The folder a page's subpages go in, from the page's url: `/blog/post`
 * is `blog/post/`, `/` the root. Urls are lowercase and the folders on
 * disk may not be, so each segment is matched to one that exists, in
 * any case.
 * @param {Votive.VotiveConfig} config
 * @param {string} url
 */
async function folderFromURL(config, url) {
  const segments = urlSegments(url)
  return segments.reduce(async (folderPromise, segment) => {
    const folder = await folderPromise
    // A folder that doesn't exist yet is named as the page that serves
    // the segment is, so `Field Notes.md`'s subpages go in `Field Notes/`.
    const absolute = resolve(config, folder || ".")
    const existing = await entryFor(absolute, segment, "folder")
    const page = existing ? null : await entryFor(absolute, segment, "file")
    return path.posix.join(folder, existing ?? page?.slice(0, -3) ?? segment)
  }, Promise.resolve(""))
}

/** @param {string} url */
function urlSegments(url) {
  const pathname = new URL(url, "thismessage:/").pathname.replace(/\.html$/, "").replace(/\/index$/, "")
  return pathname.split("/").filter(Boolean).map(decodeURIComponent)
}

/**
 * The page a url serves, as its source path, or null: `/` is
 * `home.md`, and `/blog/first-post` is the file in the folder that
 * routes to `blog/` whose name routes to `first-post`. A secret page
 * isn't found, since its url is a hash.
 * @param {Votive.VotiveConfig} config
 * @param {string} url
 */
async function locate(config, url) {
  const segments = urlSegments(url)
  if (!segments.length) return (await exists(resolve(config, "home.md"))) ? "home.md" : null
  const folder = await folderFromURL(config, "/" + segments.slice(0, -1).join("/"))
  const name = await entryFor(resolve(config, folder || "."), segments.at(-1), "file")
  return name ? path.posix.join(folder, name) : null
}

/**
 * `editor-create {folder | parent | parentURL, title, kind}`: a new page, or a new
 * folder with its index page, in a folder or under a page. Refuses a
 * name that is taken, saying by what, and whether it is a deleted page
 * that `editor-restore` would bring back.
 * @param {{folder?: string, parent?: string | null, parentURL?: string, title: string, kind?: "page" | "folder", properties?: Record<string, unknown>}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function create({ folder, parent, parentURL, title, kind = "page", properties }, { config }) {
  const name = String(title ?? "").trim()
  if (!name) return { error: "invalid", message: "A page needs a title." }
  const baseName = fileNameOf(name)
  if (!routed(baseName).replaceAll("-", "")) return { error: "invalid", message: `"${name}" has no letters or numbers to name a file with.` }
  if (["settings", "agents"].includes(baseName.toLowerCase())) return { error: "invalid", message: `${baseName}.md is a file Vowel reads as something other than a page.` }

  const relativeFolder = typeof folder === "string" ? folder.replace(/^\/+|\/+$/g, "")
    : typeof parentURL === "string" ? await folderFromURL(config, parentURL)
    : subfolderOf(parent ?? null)
  const absoluteFolder = resolve(config, relativeFolder || ".")
  const fileName = `${baseName}.md`
  const relativeFile = path.posix.join(relativeFolder, fileName)

  // Taken is served at the same url: `Field Notes.md` and
  // `field-notes.md` are both /field-notes.
  const takenFile = await entryFor(absoluteFolder, routed(baseName), "file")
  if (takenFile) {
    const text = await readText(path.join(absoluteFolder, takenFile))
    const deleted = text !== null && /^status:\s*deleted\s*$/m.test(text.split(/\n---/)[0])
    return {
      error: "exists",
      path: path.posix.join(relativeFolder, takenFile),
      deleted,
      message: deleted
        ? `A deleted page is already called ${takenFile} in ${relativeFolder || "the root"}. Restore it, or choose another title.`
        : `${takenFile} is already in ${relativeFolder || "the root"}, at the url this page would have.`
    }
  }
  const takenFolder = kind === "folder" ? await entryFor(absoluteFolder, routed(baseName), "folder") : null
  if (takenFolder) return { error: "exists", path: path.posix.join(relativeFolder, takenFolder), message: `A folder called ${takenFolder} is already in ${relativeFolder || "the root"}.` }

  // Named as Obsidian names a note, so the navs' label (the file's
  // name) is the title as typed, and a wikilink to the title finds it.
  // A board's column makes a page with its value (`status: draft`).
  const frontmatter = properties && Object.keys(properties).length ? `---\n${stringify(properties)}---\n` : ""
  const text = `${frontmatter}# ${name}\n`
  await mkdir(absoluteFolder, { recursive: true })
  await writeFile(path.join(absoluteFolder, fileName), text, { encoding: "utf-8", flag: "wx" })
  if (kind === "folder") await mkdir(path.join(absoluteFolder, baseName), { recursive: true })

  // Where the page will be served, as the markdown router spells it.
  const url = "/" + [...relativeFolder.split("/").filter(Boolean), baseName].map(routed).join("/")
  return { path: relativeFile, url }
}

/**
 * Sets or removes `status: deleted`, keeping the rest of the file.
 * @param {Votive.VotiveConfig} config
 * @param {string} filePath
 * @param {boolean} deleted
 */
async function setDeleted(config, filePath, deleted) {
  const absolute = resolve(config, filePath)
  const text = await readText(absolute)
  if (text === null) return { error: "missing", message: `${filePath} doesn't exist.` }
  const opened = openFile(text, filePath)
  const result = mergeEdit(text, filePath, {
    hash: opened.hash,
    base: [],
    blocks: [],
    properties: deleted ? { set: { status: "deleted" } } : { unset: ["status"] }
  })
  await writeFile(absolute, result.text, "utf-8")
  return { path: filePath, url: urlOf(filePath) }
}

/**
 * Where a page's file is served, as the markdown router spells it:
 * `home.md` at the root is `/`.
 * @param {string} filePath
 */
function urlOf(filePath) {
  if (filePath === "home.md") return "/"
  // A secret segment is its hash, as the router (config.js) makes it.
  const hashed = secretRouter(filePath.replace(/\.md$/, "").split("/").join(path.sep)).split(path.sep).join("/")
  return "/" + hashed.split("/").map(routed).join("/")
}

/**
 * `editor-delete {path, force?}`: marks a page deleted in its
 * frontmatter. The file stays, and `editor-restore` takes it back.
 * Asks first (`warning`) when the page has subpages, which stay.
 * @param {{path: string, force?: boolean}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function remove({ path: filePath, force }, { config }) {
  if (path.posix.basename(filePath) === "settings.md") return { error: "invalid", message: "A settings file isn't a page." }
  const subfolder = resolve(config, subfolderOf(filePath) || ".")
  const children = subfolderOf(filePath) ? (await readdir(subfolder).catch(() => [])).filter(name => name.endsWith(".md")) : []
  if (children.length && !force) {
    return { warning: "subpages", count: children.length, message: `This page has ${children.length} ${children.length === 1 ? "subpage" : "subpages"}, which stay published. Delete it anyway?` }
  }
  if (filePath === "home.md" && !force) return { warning: "home", message: "This is the homepage. Delete it anyway?" }
  return setDeleted(config, filePath, true)
}

/**
 * `editor-restore {path}`: takes `status: deleted` back off.
 * @param {{path: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function restore({ path: filePath }, { config }) {
  return setDeleted(config, filePath, false)
}

/**
 * `editor-upload {folder, name, data}`: a file (an image dropped or
 * pasted into a page), base64, written beside the page under a name
 * that is free.
 * @param {{folder: string, name: string, data: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function upload({ folder, name, data }, { config }) {
  const parsed = path.posix.parse(String(name ?? "file"))
  const base = slugOf(parsed.name) || "file"
  const extension = parsed.ext.toLowerCase()
  const absoluteFolder = resolve(config, folder || ".")
  await mkdir(absoluteFolder, { recursive: true })
  const entries = (await readdir(absoluteFolder)).map(entry => entry.toLowerCase())
  const free = (index) => {
    const candidate = `${base}${index ? `-${index + 1}` : ""}${extension}`
    return entries.includes(candidate) ? free(index + 1) : candidate
  }
  const fileName = free(0)
  await writeFile(path.join(absoluteFolder, fileName), Buffer.from(String(data), "base64"), { flag: "wx" })
  return { path: path.posix.join(folder || "", fileName), name: fileName }
}

/**
 * Every folder in the project that holds pages, for the new page
 * dialog's list.
 * @param {string} root - absolute
 * @param {string} relative
 * @returns {Promise<string[]>}
 */
async function foldersIn(root, relative = "") {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true }).catch(() => [])
  const folders = entries.filter(entry => entry.isDirectory() && !/^[.$]/.test(entry.name) && entry.name !== "node_modules")
  const nested = await Promise.all(folders.map(entry => foldersIn(root, path.posix.join(relative, entry.name))))
  return [relative, ...nested.flat()]
}

/**
 * `editor-folders {parentURL?}`: every folder, and the settings.md files
 * that exist. With a page's url, also the folder its subpages go in,
 * as `parent`, which may not exist yet.
 * @param {{parentURL?: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function folders({ parentURL } = {}, { config }) {
  const list = await foldersIn(config.sourceFolder)
  const settings = await Promise.all(list.map(folder => exists(path.join(config.sourceFolder, folder, "settings.md"))))
  const parent = typeof parentURL === "string" ? await folderFromURL(config, parentURL) : undefined
  return { folders: list.map((folder, index) => ({ path: folder, settings: settings[index] })), parent }
}

/**
 * `editor-regroup {url, key, from, to}`: a kanban card moved from one
 * column to another sets its page's property. A list property (tags)
 * swaps the one value; `to: null` is the column of pages without one.
 * @param {{url: string, key: string, from: string | null, to: string | null}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function regroup({ url, key, from, to }, { config }) {
  if (typeof key !== "string" || !/^[\w-]+$/.test(key)) return { error: "invalid", message: `${key} isn't a property name.` }
  const filePath = await locate(config, url)
  if (!filePath) return { error: "missing", message: `No page file serves ${url}.` }
  const absolute = resolve(config, filePath)
  const text = await readText(absolute)
  const opened = openFile(text, filePath)
  const current = opened.frontmatter.data?.[key]
  // `tags` is a list even when the page has none yet.
  const list = Array.isArray(current) || (current === undefined && key === "tags")
  const next = list
    ? [...new Set((current ?? []).flatMap(value => String(value) === from ? (to === null ? [] : [to]) : [value]).concat(from === null && to !== null ? [to] : []))]
    : to
  const empty = next === null || (Array.isArray(next) && !next.length)
  const result = mergeEdit(text, filePath, {
    hash: opened.hash,
    base: [],
    blocks: [],
    properties: empty ? { unset: [key] } : { set: { [key]: next } }
  })
  if (result.text !== text) await writeFile(absolute, result.text, "utf-8")
  return { path: filePath }
}

/**
 * `editor-numbered {urls}`: the properties that hold a number in any of
 * these pages' frontmatter, which a board may keep its cards' places in.
 * @param {{urls: string[]}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function numbered({ urls }, { config }) {
  if (!Array.isArray(urls)) return { error: "invalid", message: "Name the pages by their urls." }
  const keysOf = async (url) => {
    const filePath = await locate(config, url)
    if (!filePath) return []
    const text = await readText(resolve(config, filePath))
    const data = openFile(text, filePath).frontmatter.data ?? {}
    return Object.keys(data).filter(key => typeof data[key] === "number")
  }
  const found = await Promise.all(urls.map(keysOf))
  return { keys: [...new Set(found.flat())].sort() }
}

/**
 * `editor-reorder {key, urls, check?}`: a board's column in its new
 * order. Each page's `key` is set to its place, from 1, written only
 * where it changed. With `check`, only whether it could be.
 * @param {{key: string, urls: string[], check?: boolean}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function reorder({ key, urls, check = false }, { config }) {
  if (typeof key !== "string" || !/^[\w-]+$/.test(key)) return { error: "invalid", message: `${key} isn't a property name.` }
  if (!Array.isArray(urls)) return { error: "invalid", message: "Name the pages by their urls." }
  // A value that isn't a number is the author's, and isn't overwritten:
  // nothing is renumbered while any page has one.
  const files = await Promise.all(urls.map(async url => {
    const filePath = await locate(config, url)
    if (!filePath) return null
    const text = await readText(resolve(config, filePath))
    return { filePath, value: openFile(text, filePath).frontmatter.data?.[key] }
  }))
  const wrong = files.filter(file => file && file.value !== undefined && file.value !== null && typeof file.value !== "number")
  if (wrong.length) {
    const names = wrong.map(file => `${file.filePath} (${key}: ${JSON.stringify(file.value)})`).join(", ")
    return { error: "not-numeric", message: `The cards can't be reordered: ${key} isn't a number in ${names}. Change it to a number, or remove it, then try again.` }
  }
  if (check) return { written: [] }
  const place = async (url, index) => {
    const filePath = await locate(config, url)
    if (!filePath) return null
    const absolute = resolve(config, filePath)
    const text = await readText(absolute)
    const opened = openFile(text, filePath)
    if (opened.frontmatter.data?.[key] === index + 1) return null
    const result = mergeEdit(text, filePath, { hash: opened.hash, base: [], blocks: [], properties: { set: { [key]: index + 1 } } })
    if (result.text === text) return null
    await writeFile(absolute, result.text, "utf-8")
    return filePath
  }
  // One file at a time: two cards may be one page (a list property).
  const written = await urls.reduce(async (done, url, index) => [...await done, await place(url, index)], Promise.resolve([]))
  return { written: written.filter(Boolean) }
}

/**
 * Every page's file in the project, for completing a wikilink: its
 * name without `.md` (what a wikilink names) and its path.
 * @param {string} root - absolute
 * @param {string} relative
 * @returns {Promise<Array<{name: string, path: string}>>}
 */
async function pagesIn(root, relative = "") {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true }).catch(() => [])
  const files = entries
    .filter(entry => entry.isFile() && entry.name.endsWith(".md") && !entry.name.includes("##") && !/^(settings|agents)\.md$/i.test(entry.name))
    .map(entry => ({ name: entry.name.slice(0, -3), path: path.posix.join(relative, entry.name), url: urlOf(path.posix.join(relative, entry.name)) }))
  const folders = entries.filter(entry => entry.isDirectory() && !/^[.$]/.test(entry.name) && entry.name !== "node_modules" && !entry.name.includes("##"))
  const nested = await Promise.all(folders.map(entry => pagesIn(root, path.posix.join(relative, entry.name))))
  return [...files, ...nested.flat()]
}

/**
 * Every secret: a page with a salt in its name, and a folder with one
 * as its index page, the url to share for the folder, not each of its
 * pages, which could be thousands (per Sam, Dec 11).
 */
async function secretPagesIn(root, relative = "") {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true }).catch(() => [])
  const secret = (entry) => entry.name.includes("##")
  const files = entries
    .filter(entry => entry.isFile() && entry.name.endsWith(".md") && secret(entry))
    .map(entry => path.posix.join(relative, entry.name))
  const secretFolders = entries
    .filter(entry => entry.isDirectory() && secret(entry))
    .map(entry => path.posix.join(relative, `${entry.name}.md`))
  const folders = entries.filter(entry => entry.isDirectory() && !secret(entry) && !/^[.$]/.test(entry.name) && entry.name !== "node_modules")
  const nested = await Promise.all(folders.map(entry => secretPagesIn(root, path.posix.join(relative, entry.name))))
  return [...new Set([...files, ...secretFolders]), ...nested.flat()]
}

/**
 * `editor-secrets`: the site's secret pages and folders, with the urls they are
 * served at. Only on the author's own machine: the dev server refuses
 * commands from anywhere else.
 * @param {unknown} _
 * @param {{config: Votive.VotiveConfig}} context
 */
async function secrets(_, { config }) {
  const files = await secretPagesIn(config.sourceFolder)
  return { pages: files.sort().map(file => ({ path: file, name: displayPath(file), url: urlOf(file) })) }
}

/**
 * `editor-secret {path, key}`: makes a page secret, or public again, by
 * its file's name: `Plans.md` with the key `blue-whale` is
 * `Plans##blue-whale.md`, served at a hash of that path. A folder of
 * the page's subpages beside it is renamed with it, so they stay under
 * it. An empty key takes the salt off.
 * @param {{path: string, key: string}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function secret({ path: filePath, key }, { config }) {
  const salt = String(key ?? "").trim()
  if (salt && !/^\w[\w-]*\w$|^\w$/.test(salt)) return { error: "invalid", message: "A key is letters, numbers, hyphens and underscores, starting and ending with a letter or number." }
  const parsed = path.posix.parse(filePath)
  if (parsed.base === "home.md") return { error: "invalid", message: "The homepage can't be secret." }
  const name = parsed.name.split("##")[0]
  return renamePage(config, filePath, salt ? `${name}##${salt}` : name)
}

/**
 * Renames a page's file and, with it, the folder of its subpages beside
 * it, so they stay under it: `Plans.md` and `Plans/` become `Ideas.md`
 * and `Ideas/`. The folder is the one the page's url leads into, so
 * `plans/` beside `Plans.md` counts, whatever its case. Refuses, and
 * changes nothing, when either new name is taken.
 * @param {Votive.VotiveConfig} config
 * @param {string} filePath - the page's file, project-relative
 * @param {string} stem - its new name, without `.md`
 * @returns {Promise<{path: string, url: string, folder?: string} | {error: string, message: string}>}
 */
export async function renamePage(config, filePath, stem) {
  const parsed = path.posix.parse(filePath)
  if (stem === parsed.name) return { path: filePath, url: urlOf(filePath) }
  const newPath = path.posix.join(parsed.dir, `${stem}.md`)
  const folder = await entryFor(resolve(config, parsed.dir || "."), routed(parsed.name), "folder")
  const newFolder = path.posix.join(parsed.dir, stem)
  // A change of case alone is the same file on a case-insensitive disk.
  const taken = async (from, to) => from.toLowerCase() !== to.toLowerCase() && exists(resolve(config, to))
  if (await taken(filePath, newPath)) return { error: "exists", message: `${newPath} already exists.` }
  if (folder && await taken(path.posix.join(parsed.dir, folder), newFolder)) return { error: "exists", message: `A folder called ${newFolder} already exists.` }
  await rename(resolve(config, filePath), resolve(config, newPath))
  if (!folder) return { path: newPath, url: urlOf(newPath) }
  await rename(resolve(config, path.posix.join(parsed.dir, folder)), resolve(config, newFolder))
  return { path: newPath, url: urlOf(newPath), folder: newFolder }
}

/**
 * `editor-pages`: every page, for wikilink completion.
 * @param {unknown} _
 * @param {{config: Votive.VotiveConfig}} context
 */
async function pages(_, { config }) {
  return { pages: await pagesIn(config.sourceFolder) }
}

/**
 * `editor-markdown {mdast}`: a block as markdown, the way a save writes
 * it, for editing a block as markdown.
 * @param {{mdast: any}} payload
 */
async function markdown({ mdast }) {
  return { markdown: serializeBlock(mdast) }
}

/**
 * `editor-parse {markdown}`: a line of markdown typed in the editor, as
 * blocks, so a paragraph typed as any block becomes that block.
 * @param {{markdown: string}} payload
 */
async function parseTyped({ markdown }) {
  return { blocks: parseBlocks(String(markdown ?? "")) }
}

/** @type {Votive.VotivePlugin} */
export default {
  name: "editor",
  commands: {
    "editor-open": open,
    "editor-save": save,
    "editor-mark": mark,
    "editor-replace": replace,
    "editor-create": create,
    "editor-delete": remove,
    "editor-restore": restore,
    "editor-upload": upload,
    "editor-folders": folders,
    "editor-markdown": markdown,
    "editor-parse": parseTyped,
    "editor-regroup": regroup,
    "editor-numbered": numbered,
    "editor-reorder": reorder,
    "editor-pages": pages,
    "editor-secrets": secrets,
    "editor-secret": secret
  }
}
