import { h } from "hastscript"
import { accountWebURL } from "./appURLs.js"
import { externalProperties } from "../html/externalLinks.js"

/**
 * A record's text with its facets, as HTML (hast), but only when every
 * facet can be read reliably (per Sam, Nov 27); otherwise undefined, and
 * the caller shows the plain text.
 *
 * A facet is the same shape in every lexicon that has them (Bluesky's
 * `app.bsky.richtext.facet`, Leaflet's, pckt's): a byte range in the
 * UTF-8 text, `index.byteStart`/`byteEnd`, and a list of features, each
 * with a `$type`. A feature is read by its fragment name, whatever its
 * lexicon - the way Vowel's publishing writes them (body.js):
 *
 * - `#link` with an http(s) `uri`: a link to it.
 * - `#mention` with a `did`: a link to the account where an app
 *   convention knows one (appURLs.js), else its text.
 * - anything else (`#tag`, a feature Vowel doesn't know): its text.
 *
 * Reliable means: every range is whole numbers, inside the text, in
 * order and not overlapping, and starts and ends on a character - a
 * range that splits a UTF-8 sequence (an emoji, an accented letter) is
 * a sign the offsets were counted some other way. One bad facet and
 * none are used, so a page never shows text cut in the wrong place.
 * Plain text, never HTML: every piece is a text node.
 */

/** Whether a byte is the start of a character, not the middle of one (10xxxxxx). @param {number} byte */
const startsCharacter = (byte) => (byte & 0b1100_0000) !== 0b1000_0000

/**
 * The facets as ranges, sorted, or undefined when any of them isn't
 * reliable.
 * @param {unknown} facets
 * @param {Buffer} bytes - the text, as UTF-8
 * @returns {{ start: number, end: number, features: any[] }[] | undefined}
 */
function readFacets(facets, bytes) {
  if (!Array.isArray(facets)) return undefined
  const ranges = facets.map(facet => ({
    start: facet?.index?.byteStart,
    end: facet?.index?.byteEnd,
    features: Array.isArray(facet?.features) ? facet.features : []
  }))
  const onCharacter = (offset) => offset === bytes.length || startsCharacter(bytes[offset])
  const valid = ranges.every(({ start, end, features }) => Number.isInteger(start) && Number.isInteger(end)
    && start >= 0 && start < end && end <= bytes.length
    && onCharacter(start) && onCharacter(end)
    && features.length > 0 && features.every(feature => typeof feature?.$type === "string"))
  if (!valid) return undefined
  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const overlapping = sorted.some((range, index) => index > 0 && range.start < sorted[index - 1].end)
  return overlapping ? undefined : sorted
}

/** A feature's fragment name: `app.bsky.richtext.facet#link` is "link". @param {any} feature */
const fragmentOf = (feature) => String(feature.$type).split("#").at(-1)

/** Whether a uri is a web address, the only links Vowel makes from a record. @param {unknown} uri */
const isWebURL = (uri) => typeof uri === "string" && /^https?:\/\//i.test(uri)

/**
 * The element a facet's text becomes: the first feature Vowel can show,
 * else the text itself.
 * @param {string} text
 * @param {any[]} features
 */
function facetNode(text, features) {
  const link = features.find(feature => fragmentOf(feature) === "link" && isWebURL(feature.uri))
  if (link) return h("a", externalProperties({ href: link.uri }), text)
  const mention = features.find(feature => fragmentOf(feature) === "mention" && typeof feature.did === "string")
  const profile = mention ? accountWebURL(mention.did, String(mention.$type)) : undefined
  if (profile) return h("a", externalProperties({ href: profile }), text)
  return { type: "text", value: text }
}

/**
 * The text's pieces in order: plain text between facets, each facet's
 * element.
 * @param {Buffer} bytes
 * @param {{ start: number, end: number, features: any[] }[]} ranges
 */
function pieces(bytes, ranges) {
  const decode = (start, end) => bytes.subarray(start, end).toString("utf8")
  const { nodes, at } = ranges.reduce(({ nodes, at }, range) => ({
    nodes: [...nodes, ...(range.start > at ? [{ type: "text", value: decode(at, range.start) }] : []), facetNode(decode(range.start, range.end), range.features)],
    at: range.end
  }), { nodes: [], at: 0 })
  return at < bytes.length ? [...nodes, { type: "text", value: decode(at, bytes.length) }] : nodes
}

/**
 * Pieces as paragraphs: a blank line in a text piece starts a new
 * paragraph, and a single line break is a <br>.
 * @param {any[]} nodes
 */
function paragraphs(nodes) {
  const lines = (value) => value.split("\n").flatMap((line, index) => index ? [h("br"), line] : [line]).filter(part => part !== "")
  const grouped = nodes.reduce((groups, node) => {
    if (node.type !== "text") return [...groups.slice(0, -1), [...groups.at(-1), node]]
    const [first, ...rest] = node.value.split(/\n[^\S\n]*\n\s*/)
    const withFirst = [...groups.slice(0, -1), [...groups.at(-1), ...lines(first)]]
    return rest.reduce((all, part) => [...all, lines(part)], withFirst)
  }, [[]])
  return grouped.filter(group => group.length).map(group => h("p", group))
}

/**
 * The record's text as paragraphs, with its facets when they are
 * reliable. Without facets, or with any that aren't, the plain text.
 * @param {string} text
 * @param {unknown} facets
 * @returns {{ nodes: any[], faceted: boolean }}
 */
export function richText(text, facets) {
  const bytes = Buffer.from(text, "utf8")
  const ranges = facets === undefined ? undefined : readFacets(facets, bytes)
  if (!ranges || !ranges.length) return { nodes: paragraphs([{ type: "text", value: text }]), faceted: false }
  return { nodes: paragraphs(pieces(bytes, ranges)), faceted: true }
}
