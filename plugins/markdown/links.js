import path from "node:path"

/**
 * The pages a page links to, explicitly. Recorded at read as
 * `metadata.links`, and read back at write by every page asking "who
 * links to me?" - that is what a backlink is, and it is a listing,
 * which votive already keeps correct (a filtered listing tracks the
 * labels it filters on, so a page gaining or losing a link restales the
 * pages whose backlinks that changes).
 *
 * **Explicit** is the rule, per Sam. What counts:
 *
 *   - a markdown link to a page: `[text](./post.md)` or `[text](/blog/post)`
 *   - a bare reference paragraph: a line that is just `/blog/post`
 *   - a frontmatter value that is a link: `related: ./post.md`
 *
 * What does not: a glob (`/blog/**` lists pages; it does not link to
 * them), an external url, a fragment, and anything a listing *renders*
 * - the author wrote none of those links, so none of them is a backlink.
 *
 * Two kinds of link, as the html write resolves them (per Sam, Nov 20).
 * An ordinary markdown link is a url, as a browser reads it: `/blog/post`
 * from the root, `./post` or `post` from the linking page's folder.
 * Vowel's own paths - a reference paragraph and a frontmatter value -
 * also take source paths: `./post.md` and `../post.md` from the linking
 * file, `~/blog/post.md` from the project's root. A url is recorded in
 * its prettyURL form, a source path as the source path. The backlinks
 * query matches either against the page's own source path or its
 * prettyURL, so a secret page named as `./notes##salt.md` gets its
 * backlink by source path and nothing has to know the hash.
 */

/** @param {string} value */
function isGlob(value) {
  return /\*\s*$/.test(value)
}

/**
 * Normalizes one href to a link identifier, or null when it is not a
 * link to a page in this site.
 * @param {string} href - as written
 * @param {string} fromPath - the linking page's source path
 * @param {"link" | "path"} [kind] - a markdown link is a url; a Vowel
 *   path (a reference paragraph, a frontmatter value) may be a source path
 * @returns {string | null}
 */
function normalizeLink(href, fromPath, kind = "link") {
  if (typeof href !== "string" || !href) return null

  // Decoded: a link is an href, and toHast would percent-encode a marker
  // in it; the source is stored as the author spelled it.
  let decoded
  try { decoded = decodeURIComponent(href) } catch { return null }

  if (kind === "path" && /^(\.\.?|~)\//.test(decoded)) {
    if (isGlob(decoded)) return null
    // A source path may contain the secret marker ("##"), so "#" is not
    // where the path ends. The extension is: a fragment can only follow
    // it. `./notes##salt.md#top` -> `notes##salt.md`; a path with no
    // extension is taken whole.
    const match = decoded.match(/^(.*?\.[a-z0-9]+)(?:[#?].*)?$/i)
    const filePath = match ? match[1] : decoded
    if (filePath.startsWith("~/")) return path.normalize(filePath.slice(2))
    return path.normalize(path.join(path.dirname(fromPath), filePath))
  }

  // A url never carries the marker - it is hashed away - so the first
  // "#" or "?" ends it.
  const withoutFragment = decoded.split("#")[0].split("?")[0]
  if (!withoutFragment || withoutFragment.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(withoutFragment)) return null
  if (isGlob(withoutFragment)) return null

  // A relative url, from the linking page's folder - its source folder,
  // which is its url's folder for every page a link can come from (a
  // secret page is never a linker).
  const absolute = withoutFragment.startsWith("/")
    ? withoutFragment
    : path.posix.join("/", path.dirname(fromPath).split(path.sep).join("/"), withoutFragment)
  // The prettyURL form: no extension, no trailing slash.
  return absolute.replace(/\.html$/, "").replace(/(.)\/$/, "$1")
}

/**
 * The tree's links come from the read walk (readRules.js); this adds the
 * frontmatter's - any declared key whose value is a link - and keeps
 * the list distinct, in order of first appearance.
 * @param {string[]} fromTree - already normalized, from the walk
 * @param {object} metadata - after getMetadata, with frontmatter on it
 * @param {string} fromPath - the linking page's source path
 * @returns {string[]}
 */
function collectLinks(fromTree, metadata, fromPath) {
  const found = [...fromTree]
  const add = (href) => {
    const link = normalizeLink(href, fromPath, "path")
    if (link && !found.includes(link)) found.push(link)
  }

  for (const key of metadata.frontmatter_keys || []) {
    const value = metadata[key] ?? metadata[`fm_${key}`]
    const values = Array.isArray(value) ? value : [value]
    values.forEach(v => typeof v === "string" && /^(\.\.?\/|~\/|\/)/.test(v) && add(v))
  }

  return found
}

export { collectLinks, normalizeLink }
