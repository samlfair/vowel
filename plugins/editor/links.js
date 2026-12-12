import path from "node:path"
import { fromHtml } from "hast-util-from-html"
import { toString } from "hast-util-to-string"
import { visit } from "unist-util-visit"
import { displayPath } from "../../secretPaths.js"
import { secretOf } from "../html/partials.js"
import { HEADING_ID_PREFIX } from "../html/headingIds.js"
import { targetURL } from "../../utils.js"

// What the editor's link picker offers (tasks/3-in-review/link-picker.md),
// read from the build's own targets through the command api and never
// from the file system (tasks/2-in-progress/file-system-leaks.md): the
// urls, the sources and which pages exist are the build's answers, so
// the picker cannot offer a link the build would not make.

/**
 * A page's own trigger decides what it may insert, so the command
 * filters per trigger rather than handing one list to all three:
 *
 * - `wikilink`, after `[[`, needs a page with a url: a wikilink is a
 *   link, so a page with no file is not one of them.
 * - `url`, in the link bar, needs anything with a url, pages and files
 *   alike.
 * - `path`, on a directive line, needs a source path, which is what a
 *   card or a listing names - including a page with no file, which is
 *   shown as a card and has no url of its own.
 */
const TRIGGERS = {
  wikilink: (entry) => entry.kind === "page" && Boolean(entry.url),
  url: (entry) => Boolean(entry.url),
  path: (entry) => Boolean(entry.file)
}

/**
 * Whether the page being edited may be offered this target.
 *
 * Outside a secret, anything the build does not hide. Inside one, that
 * secret's own pages as well: pages in the same secret are not secret
 * from each other (per Sam, Dec 11), which is the rule the navs follow
 * (partials.js). A page hidden on purpose (`status: hidden`) stays
 * hidden from them, as it does there, and another secret's pages are
 * never offered: their urls are the secret.
 * @param {any} target
 * @param {string | null} ownSecret - the secret the edited page is in
 */
function offerable(target, ownSecret) {
  const secret = secretOf(target)
  if (!secret) return !target.metadata.hidden
  return secret === ownSecret && target.metadata.fm_status !== "hidden"
}

/**
 * A target's kind: a page the author wrote, a page the build generated
 * (a tag page, a folder index), or a file (an image, a PDF). A
 * generated page's source is a stub, which `api.source` does not
 * answer for, and that is the one honest way to tell them apart.
 * @param {any} target
 * @param {import("votive").CommandAPI} api
 */
function kindOf(target, api) {
  const file = typeof target.source === "string" ? api.source(target.source) : undefined
  if (target.extension !== ".html") return file ? "file" : null
  return file ? "page" : "generated"
}

/**
 * Where a target is served, or nothing when it is served nowhere.
 *
 * A png or jpeg original is a virtual target whose derivatives are
 * what gets published, and a link to the original is rewritten to one
 * of them at write (writeRules.js, internalLink), so it has a url
 * after all. A page with no file (`html_file: false`) has none.
 * @param {any} target
 */
function urlFor(target) {
  if (target.write !== false) return targetURL(target)
  return target.metadata.derivatives?.length ? targetURL(target) : undefined
}

/**
 * One suggestion. `file` is the source path as it is on disk, salt
 * included, because that is what a listing or a card has to name;
 * `name` and `folder` are de-salted, because they are shown and
 * because a wikilink matches a page's de-salted filename
 * (`note_key`, markdown/metadata.js).
 * @param {any} target
 * @param {"page" | "generated" | "file"} kind
 */
function entryOf(target, kind) {
  const shown = kind === "generated" ? null : path.parse(displayPath(target.source))
  return {
    kind,
    file: kind === "generated" ? undefined : target.source,
    url: urlFor(target),
    name: shown ? shown.name : targetURL(target),
    folder: shown ? shown.dir.split(path.sep).join("/") : ""
  }
}

/**
 * An image once. A png or jpeg names the derivatives published for it
 * (image.js), and each of those is a target of its own: offering them
 * would be eight entries for one picture, and the original is the one
 * a link should name.
 * @param {any[]} targets
 */
function withoutDerivatives(targets) {
  const derivatives = new Set(targets.flatMap(target => (target.metadata.derivatives ?? []).map(entry => entry.path)))
  return targets.filter(target => !derivatives.has(target.path))
}

/**
 * `editor-links {page, for}`: what the page being edited may link to.
 *
 * `page` is its source path, and `for` is the trigger asking
 * (`wikilink`, `url` or `path`). Called once per opening of the
 * picker, so a page made since the last one is in it.
 * @param {{page?: string, for?: "wikilink" | "url" | "path"}} payload
 * @param {{api?: import("votive").CommandAPI}} context
 */
async function links({ page, for: trigger = "url" }, { api }) {
  if (!api) throw new Error("editor-links needs the site's own reads, which only a running site has: it is a command of the dev server.")
  const keep = TRIGGERS[trigger]
  if (!keep) throw new Error(`editor-links: "${trigger}" is no trigger. It is one of ${Object.keys(TRIGGERS).join(", ")}.`)

  const own = page ? api.targetBySource(page) : undefined
  const ownSecret = own ? secretOf(own) : null
  const all = api.targets({ folder: "", recursive: true })

  // A page the author is drafting has no url and nothing to link to:
  // the markdown read returns nothing for a draft, so the target has
  // no `prettyURL` either, and asking for one is how the picker leaves
  // out every target with nothing to show at once. A deleted page is
  // kept only so its record can be deleted, so it is left out by name.
  const pages = all.filter(target => (
    target.extension !== ".html"
    || (target.metadata.prettyURL && target.metadata.fm_status !== "deleted")
  ))

  const entries = withoutDerivatives(pages)
    .filter(target => target.source !== page && offerable(target, ownSecret))
    .map(target => {
      const kind = kindOf(target, api)
      return kind ? entryOf(target, kind) : null
    })
    .filter(entry => entry && keep(entry))

  return { links: entries.sort((a, b) => a.name.localeCompare(b.name)) }
}

/**
 * `editor-headings {file, url}`: one page's headings, for a `#` after
 * a page in the picker.
 *
 * Taken from the page as it was written (its `data`), which is where
 * the ids are: `heading_<slug>` is given at write (headingIds.js), so
 * the source cannot answer this and nothing here recomputes a slug.
 * `anchor` is what follows the `#` in a link, the author's own
 * spelling, which the write reads as the heading's id.
 * @param {{file?: string, url?: string}} payload
 * @param {{api?: import("votive").CommandAPI}} context
 */
async function headings({ file, url }, { api }) {
  if (!api) throw new Error("editor-headings needs the site's own reads, which only a running site has: it is a command of the dev server.")
  const target = file
    ? api.targetBySource(file)
    : api.targets({ folder: "", recursive: true, query: { prettyURL: url } })[0]
  const html = target?.data
  // Before its first write a page's `data` is still its markdown, and
  // it has no ids yet.
  if (typeof html !== "string" || !/^\s*</.test(html)) return { headings: [] }

  const found = []
  visit(fromHtml(html), "element", (node) => {
    if (!/^h[1-6]$/.test(node.tagName)) return
    const id = node.properties?.id
    if (typeof id !== "string" || !id.startsWith(HEADING_ID_PREFIX)) return
    found.push({ text: toString(node), anchor: id.slice(HEADING_ID_PREFIX.length) })
  })
  return { headings: found }
}

export { links, headings }
