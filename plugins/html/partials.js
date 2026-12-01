import path from "node:path"
import { h } from "hastscript"
import { isListedPage, pageClasses, sortPages } from "../../utils.js"
import { isVowelStylesheet } from "../styles/theme.js"

/** The one stylesheet name linked without being asked for. */
const PROJECT_SHEET = "styles.css"

/**
 * Partials: rendered fragments shared by many pages, built once per
 * pass instead of once per page.
 *
 * The header nav and the aside tree used to be computed inside every
 * page's writeFile from a listing of every page - N listings and N²
 * tracked reads per build (tasks/3-in-review/stress-test-findings.md,
 * B). Now the html processor's enumerator computes the *data* for each
 * partial once, from one untracked listing, and declares it as a
 * virtual stub whose params are that data: votive re-expands it exactly
 * when the data changes. The partial processor's readFile renders the
 * data to hast and stores it as metadata; a page does one tracked read
 * of its partial and walks a copy to mark the current page.
 *
 * Paths: `partials/nav.partial` is the header nav for pages at the
 * root, `partials/nav/<folder>.partial` for pages in a folder - the
 * lists for every level from the root down to that folder, and the
 * project's own stylesheets along that chain (a `styles.css` in any of
 * those folders, with its content hash for the cache-buster).
 * Both are "what this page's folder chain contributes", so they share a
 * stub; the stylesheet half used to be one listing per ancestor per
 * page, whose folder-membership edge restaled every page whenever any
 * file was added at the root. There is
 * one `partials/aside.partial`, the site tree, the same on every page.
 * `partials/backlinks/<page path>.partial` is the "linked from" list
 * of one page, declared only for pages something links to - a page
 * with no linkers reads a miss, which votive tracks, so it is rebuilt
 * the moment a linker appears.
 * `.partial` is an extension nothing else claims, so a project file can
 * never be read as one; the targets are virtual (write: false), which
 * keeps them out of every listing, the sitemap and the feed.
 */

const ASIDE_PARTIAL = path.join("partials", "aside.partial")

/** A page with more siblings than this is left out of the aside and the header nav. */
const MAX_SIBLINGS = 18

/**
 * A folder's pages as a menu, or none: a page with more than
 * MAX_SIBLINGS siblings is left out, and so are its siblings. Their
 * folder's own entry stays, and its pages are a listing's job, not a
 * menu's. Per Sam: "exclude pages with 19 siblings or more", and the
 * header nav follows the same rule as the aside. Without it, a folder
 * of 4,000 undated notes put a 4,000-link nav on each of them: 352 KB of
 * a 355 KB page, and a build that grew with the square of the folder.
 * @template T
 * @param {T[]} pages - one folder's
 * @returns {T[]}
 */
const asMenu = (pages) => pages.length - 1 > MAX_SIBLINGS ? [] : pages

/** @param {string} targetPath - the page's own target path */
function backlinksPartialPath(targetPath) {
  return path.join("partials", "backlinks", `${targetPath}.partial`)
}

/** @param {string} targetPath - the page's own target path */
function sequencePartialPath(targetPath) {
  return path.join("partials", "sequence", `${targetPath}.partial`)
}

/**
 * The order buttons (per Sam): for each page in a folder with a
 * numerical order - every page has a position or a date, or every page
 * a two-digit filename prefix - the pages before and after it in that
 * folder's order (sortPages). An alphabetical order isn't one a reader
 * reads in sequence, so a folder of undated pages has none.
 * @param {any[]} pages - the listed pages
 * @returns {{ path: string, params: { prev: any, next: any } }[]}
 */
function sequenceStubs(pages) {
  const byFolder = new Map()
  for (const page of pages) {
    if (page.path === "index.html") continue
    if (!byFolder.has(page.dir)) byFolder.set(page.dir, [])
    byFolder.get(page.dir).push(page)
  }
  const numbered = (page) => typeof page.metadata.fm_position === "number" || Boolean(page.metadata.date)
  const isSequence = (folder) => folder.length > 1
    && (folder.every(numbered) || folder.every(page => Number.isFinite(page.metadata.inferred_position)))
  const link = (page) => page ? { url: page.metadata.prettyURL, title: page.metadata.title || page.metadata.prettyURL } : null
  return [...byFolder.values()].filter(isSequence).flatMap(folder => {
    const ordered = sortPages(folder)
    return ordered.map((page, index) => ({
      path: sequencePartialPath(page.path),
      params: { prev: link(ordered[index - 1]), next: link(ordered[index + 1]) }
    }))
  })
}

/** @param {string} folder - stored form (path.sep), "" for the root */
function navPartialPath(folder) {
  return folder ? path.join("partials", "nav", `${folder}.partial`) : path.join("partials", "nav.partial")
}

/** A page is off when the author set the key to 0 or false. */
const isOn = (value) => value !== 0 && value !== false

/** What the header nav lists in a folder. */
function inHeaderNav(page) {
  return page.path
    && page.extension === ".html"
    && !page.metadata.date
    && page.path !== "index.html"
    && page.path !== "tags.html"
    && page.dir !== "tags"
    && isOn(page.metadata.local_nav_item)
    && isOn(page.metadata.html_file)
}

/** A nav's order: Vowel's one order, named by each page's breadcrumb. */
const navOrder = (pages) => sortPages(pages, { label: (page) => page.metadata.breadcrumb })

/** The folder and every ancestor, root first: "" , "a", "a/b". */
function chain(folder) {
  if (!folder) return [""]
  const segments = folder.split(path.sep)
  return ["", ...segments.map((_, i) => segments.slice(0, i + 1).join(path.sep))]
}

/**
 * The class a nav's `<li>` carries (per Sam, Nov 7): the page class of
 * the page it links to, the same as that page's `<body>` and cards
 * (`page_blog_hello-world`).
 * @param {any} page
 */
const pageClass = (page) => pageClasses(page.metadata.prettyURL, page.source).at(-1)

/**
 * The class a nav's `<ul>` carries: the folder its pages are in, as
 * their own classes name it (`folder_blog`), or null for the root's.
 * @param {any[]} pages - one folder's
 */
const folderClass = (pages) => {
  const classes = pages.length ? pageClasses(pages[0].metadata.prettyURL, pages[0].source) : []
  return classes.length > 1 ? classes.at(-2) : null
}

/** A nav entry: where it goes, what it says, and its page's class. */
const item = (page) => ({ url: page.metadata.prettyURL, label: page.metadata.breadcrumb, page: pageClass(page) })

/**
 * The aside tree: top-level pages with no date, each with the pages of
 * the folder it names beneath it, recursively; the home page first.
 * @param {any[]} pages
 */
function asideTree(pages) {
  const undated = pages.filter(page => page.path?.endsWith(".html") && !page.metadata.date)
  const home = undated.find(page => page.path === "index.html" && page.dir === "")

  // Indexed by folder url once: finding each node's children by filtering
  // the whole list was O(N²), and the enumerator runs every pass.
  const byFolder = new Map()
  for (const page of undated) {
    if (page.path === "index.html") continue
    const url = "/" + page.dir.split(path.sep).join("/")
    if (!byFolder.has(url)) byFolder.set(url, [])
    byFolder.get(url).push(page)
  }
  // A folder with too many pages for a menu shows its own entry only (asMenu).
  const children = (parent) => asMenu(navOrder(byFolder.get(parent.metadata.prettyURL) ?? []))

  function node(page) {
    const below = children(page)
    // The aside links the file, not the pretty url - kept as it was
    // (see the note in the commit).
    const entry = { url: "/" + page.path, label: page.metadata.breadcrumb, page: pageClass(page) }
    return below.length ? { ...entry, children: below.map(node), folder: folderClass(below) } : entry
  }

  const top = navOrder(undated
    .filter(page => page.dir === "" && page.path !== "index.html" && page.path !== "tags.html"
      && isOn(page.metadata.global_nav_item) && isOn(page.metadata.html_file)))
    .map(node)

  // The home entry is the root's url: its bare path, `index.html`, is
  // relative, and from /blog/post it named /blog/index.html.
  return [...(home ? [item(home)] : []), ...top]
}

/**
 * Who links to whom, from every page's recorded `links` (see
 * plugins/markdown/links.js for the three spellings: a source path, a
 * pretty url, a `[[Name]]`). Returns, per linked page, its linkers
 * sorted by path. A name two pages share links both - the ambiguity
 * the author wrote. The reverse index used to be a filtered listing
 * per page: a full-table query with json_each per page, and a `links`
 * change anywhere restaled every page.
 * @param {any[]} pages - the linkers: what a listing shows
 * @param {any[]} [linkable] - what can be linked to: every page, hidden
 *   ones included (a secret page gets its backlinks; it just never
 *   appears as a linker)
 * @returns {Map<string, any[]>} target path -> linkers
 */
function backlinkIndex(pages, linkable = pages) {
  const bySource = new Map()
  const byURL = new Map()
  const byLabel = new Map()
  for (const page of linkable) {
    if (page.source) bySource.set(page.source, page)
    if (page.metadata.prettyURL) byURL.set(page.metadata.prettyURL, page)
    // Under every name a [[wikilink]] could reach it by: its filename
    // key and its aliases (metadata.js), as readRules records them.
    for (const name of [page.metadata.note_key, ...(page.metadata.note_aliases ?? [])]) {
      if (!name) continue
      const key = `[[${name}]]`
      if (!byLabel.has(key)) byLabel.set(key, [])
      byLabel.get(key).push(page)
    }
  }

  const linkers = new Map()
  const add = (linked, linker) => {
    if (!linked || linked.path === linker.path) return
    if (!linkers.has(linked.path)) linkers.set(linked.path, new Map())
    linkers.get(linked.path).set(linker.path, linker)
  }
  for (const linker of pages) {
    for (const link of linker.metadata.links ?? []) {
      if (typeof link !== "string") continue
      add(bySource.get(link), linker)
      add(byURL.get(link), linker)
      for (const linked of byLabel.get(link) ?? []) add(linked, linker)
    }
  }

  return new Map([...linkers].map(([target, map]) => [target, [...map.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)]))
}

/**
 * Every partial the site needs this pass, as stubs. One untracked
 * listing; the enumerator runs every pass by contract.
 * @param {any} api - the enumerator's api
 */
function createPartialStubs(api) {
  // One listing, every pass: the pages, the linkable pages (hidden
  // ones can still be linked to) and the stylesheets are three views of
  // it, and a listing is the enumerator's whole cost.
  const all = api.targets({ folder: "", recursive: true })
  const pages = all.filter(isListedPage)
  const linkable = all.filter(page => page.write !== false && page.extension === ".html")

  const backlinks = [...backlinkIndex(pages, linkable)].map(([target, linkers]) => ({
    path: backlinksPartialPath(target),
    params: { pages: linkers.map(page => ({ url: page.metadata.prettyURL, title: page.metadata.title || page.metadata.prettyURL })) }
  }))

  const lists = new Map()
  for (const page of pages) {
    if (!inHeaderNav(page)) continue
    if (!lists.has(page.dir)) lists.set(page.dir, [])
    lists.get(page.dir).push(page)
  }
  // The home page heads the root's list, as it heads the aside (per Sam,
  // Dec 1), so a site's second page makes a menu of two; an author takes
  // it out with `local_nav_item: false`.
  const home = pages.find(page => page.path === "index.html" && isOn(page.metadata.local_nav_item))
  const sortedLists = new Map([...lists].map(([folder, list]) => [folder, navOrder(list)]))
  if (home) sortedLists.set("", [home, ...(sortedLists.get("") ?? [])])

  // A nav partial for every folder any written page lives in, and every
  // ancestor of it - a folder of dated posts still shows its ancestors'
  // lists, and a folder of hidden pages does too, with the project's
  // stylesheets the partial also carries. The partials are virtual, so
  // a hidden folder's path is never published by one.
  const folders = new Set([""])
  for (const page of linkable) for (const folder of chain(page.dir)) folders.add(folder)

  // The project's stylesheets by folder: a `styles.css` the author wrote
  // (has a source, is not one vowel generates), with the hash its read
  // recorded. Only that name: any other .css is published but linked only
  // where a `styles:` names it (the html plugin) - a sheet dropped into a
  // folder used to restyle every page below it.
  const sheets = new Map()
  for (const sheet of all) {
    if (!sheet.source || sheet.extension !== ".css" || isVowelStylesheet(sheet.path)) continue
    if (path.basename(sheet.path) !== PROJECT_SHEET) continue
    if (!sheets.has(sheet.dir)) sheets.set(sheet.dir, [])
    sheets.get(sheet.dir).push({ path: sheet.path, hash: sheet.metadata?.hash ?? "" })
  }
  for (const list of sheets.values()) list.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0)

  const navs = [...folders].sort().map(folder => ({
    path: navPartialPath(folder),
    params: {
      // The root's pages are the top of the menu, as in the aside; below
      // it, a folder with too many pages shows none of them (asMenu).
      levels: chain(folder).map(level => {
        const list = sortedLists.get(level) ?? []
        const shown = level ? asMenu(list) : list
        return { folder: folderClass(shown), items: shown.map(item) }
      }),
      sheets: chain(folder).flatMap(level => sheets.get(level) ?? [])
    }
  }))

  return [...navs, { path: ASIDE_PARTIAL, params: { items: asideTree(pages) } }, ...backlinks, ...sequenceStubs(pages)]
}

/** @type {import("votive").ProcessorExpand} */
function expandPartial({ params }) {
  return { text: JSON.stringify(params) }
}

/**
 * The header nav: one <ul> per level that has entries, root first.
 * Labeled "Local" and the aside "Global", after the settings that
 * leave a page out of each (`local_nav_item`, `global_nav_item`), so a
 * screen reader can tell the page's navs apart. The labels are CSS
 * hooks too, like `nav[aria-label=Breadcrumbs]`: renaming one breaks
 * an author's stylesheet.
 */
function renderNav({ levels }) {
  return h("nav", { "aria-label": "Local" }, levels
    .filter(level => level.items.length)
    .map(level => h("ul", classed(level.folder), level.items.map(({ url, label, page }) => h("li", classed(page), h("a", { href: url }, label)))))
  )
}

/** One class, or none. @param {string | null | undefined} name */
const classed = (name) => name ? { className: [name] } : {}

/** The aside tree. */
function renderAside({ items }) {
  const li = ({ url, label, page, children, folder }) => children
    ? h("li", classed(page), [h("a", { href: url }, label), h("ul", classed(folder), children.map(li))])
    : h("li", classed(page), h("a", { href: url }, label))
  return h("nav", { "aria-label": "Global" }, h("ul", items.map(li)))
}

/**
 * The order buttons: the page before and the page after, each a link
 * with `rel=prev` or `rel=next`, labeled "Sequential" beside the other
 * navs' labels. Outside section#content, like the backlinks.
 */
function renderSequence({ prev, next }) {
  return h("nav", { "aria-label": "Sequential" }, [
    prev ? h("a", { rel: "prev", href: prev.url }, prev.title) : null,
    next ? h("a", { rel: "next", href: next.url }, next.title) : null
  ].filter(Boolean))
}

/** "Linked from", outside section#content: it is generated, and the editor must not see it. */
function renderBacklinks({ pages }) {
  return h("section#backlinks", [
    h("ul", pages.map(({ url, title }) => h("li", h("a", { href: url }, title))))
  ])
}

/**
 * A partial's source is the JSON its stub was expanded to; the hast is
 * rendered here and stored, so a page never renders it again. Which
 * renderer is the path's business.
 * @type {import("votive").ProcessorRead}
 */
function readPartial(source) {
  const data = JSON.parse(source.text || "{}")
  const kind = source.path.split(path.sep)[1]?.replace(/\.partial$/, "")
  const render = kind === "aside" ? renderAside : kind === "backlinks" ? renderBacklinks : kind === "sequence" ? renderSequence : renderNav
  // A nav partial also carries its chain's stylesheets, as data: the
  // page builds the <link>s, since the theme's sheets come first.
  return { metadata: { hast: render(data), ...(data.sheets ? { sheets: data.sheets } : {}) }, write: false }
}

/**
 * A nav link's href as the page url it names: the aside links files
 * (`/blog.html`, and `/index.html` for the home page), the header nav
 * pretty urls.
 * @param {string} href
 */
const linkedURL = (href) => href === "/index.html" ? "/" : href.replace(/\.html$/, "")

/**
 * The urls of the folders above a page, not the root: `/blog` and
 * `/blog/2020` for `/blog/2020/post`. Each is its folder's index page.
 * @param {string} url
 */
function ancestorURLs(url) {
  const segments = url.split("/").filter(Boolean)
  return segments.slice(0, -1).map((segment, index) => "/" + segments.slice(0, index + 1).join("/"))
}

/**
 * The page's copy of a nav, with the current page marked
 * `aria-current=page` and the folders above it `aria-current=true`
 * (per Sam, Nov 7), the home page aside, since every page is below it.
 * A copy: the tracked read hands back a fresh parse, but a rule that
 * relies on that would be fragile, and the walk mutates.
 * @param {any} hast
 * @param {string} url - the page's prettyURL
 */
function withCurrent(hast, url) {
  const copy = structuredClone(hast)
  const ancestors = new Set(ancestorURLs(url))
  const walk = (node) => {
    const href = node.type === "element" && node.tagName === "a" && typeof node.properties?.href === "string" ? linkedURL(node.properties.href) : null
    if (href === url) node.properties.ariaCurrent = "page"
    else if (href !== null && ancestors.has(href)) node.properties.ariaCurrent = "true"
    node.children?.forEach(walk)
  }
  walk(copy)
  return copy
}

/** @type {import("votive").VotiveProcessor} */
const partialsProcessor = {
  extensions: [".partial"],
  format: "text",
  router: ({ name, dir, ext }) => ({ name, dir, ext }),
  readFile: readPartial,
  // Virtual: nothing lands on disk, and returning nothing marks it fresh.
  writeFile: () => undefined
}

export { ASIDE_PARTIAL, navPartialPath, backlinksPartialPath, sequencePartialPath, createPartialStubs, expandPartial, withCurrent, partialsProcessor, inHeaderNav, asideTree, backlinkIndex }
