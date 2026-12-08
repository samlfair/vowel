import { readFile, writeFile, mkdir, readdir, stat } from "node:fs/promises"
import path from "node:path"
import { labelFromName } from "../../utils.js"
import { openFile, mergeEdit, hashOf, serializeBlock } from "./source.js"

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
 * A name in a folder that is already taken, compared the way vowel's
 * urls are: lowercased, so `Notes.md` and `notes.md` are one page.
 * @param {string} folder - absolute
 * @param {string} name
 * @returns {Promise<string | null>} the name as it is on disk
 */
async function taken(folder, name) {
  const entries = await readdir(folder).catch(() => [])
  return entries.find(entry => entry.toLowerCase() === name.toLowerCase()) ?? null
}

/**
 * A file name from a title: lowercase words joined by hyphens, which is
 * what the url would be anyway.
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
  return { ...openFile(text, filePath), text }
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
  const pathname = new URL(url, "thismessage:/").pathname.replace(/\.html$/, "").replace(/\/index$/, "")
  const segments = pathname.split("/").filter(Boolean).map(decodeURIComponent)
  return segments.reduce(async (folderPromise, segment) => {
    const folder = await folderPromise
    const existing = await taken(resolve(config, folder || "."), segment)
    return path.posix.join(folder, existing ?? segment)
  }, Promise.resolve(""))
}

/**
 * `editor-create {folder | parent | parentURL, title, kind}`: a new page, or a new
 * folder with its index page, in a folder or under a page. Refuses a
 * name that is taken, saying by what, and whether it is a deleted page
 * that `editor-restore` would bring back.
 * @param {{folder?: string, parent?: string | null, title: string, kind?: "page" | "folder"}} payload
 * @param {{config: Votive.VotiveConfig}} context
 */
async function create({ folder, parent, parentURL, title, kind = "page" }, { config }) {
  const name = String(title ?? "").trim()
  if (!name) return { error: "invalid", message: "A page needs a title." }
  const slug = slugOf(name)
  if (!slug) return { error: "invalid", message: `"${name}" has no letters or numbers to name a file with.` }
  if (slug === "settings" || slug === "agents") return { error: "invalid", message: `${slug}.md is a file Vowel reads as something other than a page.` }

  const relativeFolder = typeof folder === "string" ? folder.replace(/^\/+|\/+$/g, "")
    : typeof parentURL === "string" ? await folderFromURL(config, parentURL)
    : subfolderOf(parent ?? null)
  const absoluteFolder = resolve(config, relativeFolder || ".")
  const fileName = `${slug}.md`
  const relativeFile = path.posix.join(relativeFolder, fileName)

  const takenFile = await taken(absoluteFolder, fileName)
  if (takenFile) {
    const text = await readText(path.join(absoluteFolder, takenFile))
    const deleted = text !== null && /^status:\s*deleted\s*$/m.test(text.split(/\n---/)[0])
    return {
      error: "exists",
      path: path.posix.join(relativeFolder, takenFile),
      deleted,
      message: deleted
        ? `A deleted page is already called ${takenFile} in ${relativeFolder || "the root"}. Restore it, or choose another title.`
        : `A page called ${takenFile} is already in ${relativeFolder || "the root"}.`
    }
  }
  const takenFolder = kind === "folder" ? await taken(absoluteFolder, slug) : null
  if (takenFolder) return { error: "exists", path: path.posix.join(relativeFolder, takenFolder), message: `A folder called ${takenFolder} is already in ${relativeFolder || "the root"}.` }

  // The navs label a page by its file's name, so a title that the name
  // can't spell is its breadcrumb too.
  const breadcrumb = labelFromName(slug) === name ? "" : `breadcrumb: ${JSON.stringify(name)}\n`
  const text = `${breadcrumb ? `---\n${breadcrumb}---\n\n` : ""}# ${name}\n`
  await mkdir(absoluteFolder, { recursive: true })
  await writeFile(path.join(absoluteFolder, fileName), text, { encoding: "utf-8", flag: "wx" })
  if (kind === "folder") await mkdir(path.join(absoluteFolder, slug), { recursive: true })

  // Where the page will be served, as the markdown plugin routes it.
  const url = "/" + path.posix.join(relativeFolder, slug).toLowerCase()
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
  return { path: filePath }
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
  if (filePath === "home.md" && !force) return { warning: "home", message: "This is the home page. Delete it anyway?" }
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
 * `editor-folders`: every folder, and the settings.md files that exist.
 * @param {unknown} _
 * @param {{config: Votive.VotiveConfig}} context
 */
async function folders(_, { config }) {
  const list = await foldersIn(config.sourceFolder)
  const settings = await Promise.all(list.map(folder => exists(path.join(config.sourceFolder, folder, "settings.md"))))
  return { folders: list.map((folder, index) => ({ path: folder, settings: settings[index] })) }
}

/**
 * `editor-markdown {mdast}`: a block as markdown, the way a save writes
 * it, for editing a block as markdown.
 * @param {{mdast: any}} payload
 */
async function markdown({ mdast }) {
  return { markdown: serializeBlock(mdast) }
}

/** @type {Votive.VotivePlugin} */
export default {
  name: "editor",
  commands: {
    "editor-open": open,
    "editor-save": save,
    "editor-replace": replace,
    "editor-create": create,
    "editor-delete": remove,
    "editor-restore": restore,
    "editor-upload": upload,
    "editor-folders": folders,
    "editor-markdown": markdown
  }
}
