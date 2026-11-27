/**
 * Every web address Vowel knows for an AT Protocol record or account, in one table,
 * by decision (per Sam, Nov 26).
 *
 * The protocol gives a record an AT-URI and nothing else. Whether a web
 * page shows it depends on whether some app renders its lexicon, and
 * nothing in the protocol says which app or at what url. So each entry
 * here is a hard-coded convention of one app, and every place Vowel
 * turns a record into a url, or a url into a record, goes through this
 * table: an interaction's links (plugins/html/index.js), a mention in a
 * record's text (facets.js), and a strongRef written as a url
 * (resolve.js). There is no other copy. Listed in CLAUDE.md
 * ("Hard-coded app URLs"), so the table stays in sight.
 *
 * Two kinds: a record's page (APP_URLS, by collection) and an account's
 * page (ACCOUNT_URLS, by the namespace of the record or facet that
 * names the account: a Bluesky post's author, a mention in a Bluesky
 * post's text).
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

/**
 * @typedef {object} AccountURL
 * @property {string} namespace - an NSID prefix: what names the account
 * @property {string} app
 * @property {(did: string) => string} toURL
 */

/** @type {AccountURL[]} */
const ACCOUNT_URLS = [
  {
    namespace: "app.bsky.",
    app: "Bluesky (bsky.app)",
    toURL: (did) => `https://bsky.app/profile/${did}`
  }
]

/**
 * Where an account can be seen on the web, when Vowel knows: by the
 * namespace of the record (its collection) or the facet (its `$type`)
 * that names it. Undefined for any other.
 * @param {string} did
 * @param {string} nsid - a collection, or a facet feature's `$type`
 * @returns {string | undefined}
 */
export function accountWebURL(did, nsid) {
  const convention = ACCOUNT_URLS.find(entry => String(nsid).startsWith(entry.namespace))
  return convention && did ? convention.toURL(did) : undefined
}

export { APP_URLS, ACCOUNT_URLS }
