/**
 * Every web address Vowel knows for an AT Protocol record, in one table,
 * by decision (per Sam, Nov 26).
 *
 * The protocol gives a record an AT-URI and nothing else. Whether a web
 * page shows it depends on whether some app renders its lexicon, and
 * nothing in the protocol says which app or at what url. So each entry
 * here is a hard-coded convention of one app, and every place Vowel
 * turns a record into a url, or a url into a record, goes through this
 * table: an interaction's link (plugins/html/index.js) and a strongRef
 * written as a url (resolve.js). There is no other copy. Listed in
 * CLAUDE.md ("Hard-coded app URLs"), so the table stays in sight.
 *
 * Add an entry only when a feature needs that url, and keep each one to
 * what the app actually serves.
 */

/**
 * @typedef {object} AppURL
 * @property {string} collection - the record's NSID
 * @property {string} app - who serves the url, for a reader of this table
 * @property {(record: { did: string, rkey: string }) => string} toURL
 * @property {RegExp} pattern - matches the url, capturing the repo (a DID
 *   or a handle) and the rkey
 */

/** @type {AppURL[]} */
const APP_URLS = [
  {
    collection: "app.bsky.feed.post",
    app: "Bluesky (bsky.app)",
    toURL: ({ did, rkey }) => `https://bsky.app/profile/${did}/post/${rkey}`,
    pattern: /^https:\/\/bsky\.app\/profile\/([^/]+)\/post\/([^/?#]+)/
  }
]

/**
 * Where a record can be read on the web, when Vowel knows; undefined for
 * every collection the table doesn't name.
 * @param {string} uri - `at://<did>/<collection>/<rkey>`
 * @returns {string | undefined}
 */
export function recordWebURL(uri) {
  const [, , did, collection, rkey] = String(uri).split("/")
  const convention = APP_URLS.find(entry => entry.collection === collection)
  return convention && did && rkey ? convention.toURL({ did, rkey }) : undefined
}

/**
 * The record a web url names, when it is one of the table's; undefined
 * for any other url.
 * @param {string} url
 * @returns {{ repo: string, collection: string, rkey: string } | undefined}
 */
export function recordFromWebURL(url) {
  const found = APP_URLS
    .map(entry => ({ entry, match: String(url).match(entry.pattern) }))
    .find(({ match }) => match)
  if (!found) return undefined
  return { repo: decodeURIComponent(found.match[1]), collection: found.entry.collection, rkey: found.match[2] }
}

export { APP_URLS }
