// Matches the editor's blocks to the elements of the rendered
// section#content, in order. Only for showing a block as the page shows
// it - a listing, a card, a table, an image's <picture> - never for
// saving, which works on the markdown alone (plugins/editor/source.js).

/** @param {string} text */
function normalize(text) {
  return (text ?? "").toLowerCase().replace(/[*_`#>\[\]()!~=|:-]+/g, " ").replace(/\s+/g, " ").trim()
}

/** @param {string} text */
function bigrams(text) {
  const grams = new Map()
  for (let index = 0; index < text.length - 1; index++) {
    const gram = text.slice(index, index + 2)
    grams.set(gram, (grams.get(gram) ?? 0) + 1)
  }
  return grams
}

/** Dice's coefficient on character pairs, 0 to 1. */
function similarity(left, right) {
  const a = normalize(left)
  const b = normalize(right)
  if (!a && !b) return 1
  if (!a || !b) return 0
  if (a === b) return 1
  const gramsA = bigrams(a)
  const gramsB = bigrams(b)
  const shared = [...gramsA].reduce((sum, [gram, count]) => sum + Math.min(count, gramsB.get(gram) ?? 0), 0)
  return (2 * shared) / Math.max(1, a.length - 1 + b.length - 1)
}

const TAGS = {
  paragraph: ["P", "FIGURE", "PICTURE", "UL", "ARTICLE", "TABLE", "DIV", "IMG"],
  heading: ["H1", "H2", "H3", "H4", "H5", "H6"],
  list: ["UL", "OL"],
  blockquote: ["BLOCKQUOTE"],
  alert: ["ASIDE"],
  code: ["PRE", "FIGURE"],
  thematicBreak: ["HR"],
  table: ["FIGURE", "TABLE"]
}

/**
 * The rendered children worth matching: footnotes are their own section
 * after the content, and a script never renders.
 * @param {Element | null} content
 */
export function renderedBlocks(content) {
  if (!content) return []
  return [...content.children].filter(element => {
    if (element.matches("script, style, template, [data-vowel-client]")) return false
    return !element.matches("section[aria-label=Footnotes]")
  })
}

/**
 * The best order-preserving match of items to elements.
 * @param {Array<{plain: string, type: string}>} items - `type` an mdast type
 * @param {Element[]} elements
 * @returns {Array<Element | null>} an element, or null, per item
 */
export function align(items, elements) {
  const rows = items.length
  const columns = elements.length
  const texts = elements.map(element => element.textContent ?? "")
  const score = (i, j) => {
    const compatible = (TAGS[items[i].type] ?? []).includes(elements[j].tagName)
    return 0.05 + similarity(items[i].plain, texts[j]) + (compatible ? 0.3 : 0)
  }
  const best = Array.from({ length: rows + 1 }, () => new Float64Array(columns + 1))
  for (let i = 1; i <= rows; i++) {
    for (let j = 1; j <= columns; j++) {
      best[i][j] = Math.max(best[i - 1][j], best[i][j - 1], best[i - 1][j - 1] + score(i - 1, j - 1))
    }
  }
  const matched = new Array(rows).fill(null)
  let i = rows
  let j = columns
  while (i > 0 && j > 0) {
    if (best[i][j] === best[i - 1][j]) i--
    else if (best[i][j] === best[i][j - 1]) j--
    else {
      matched[i - 1] = elements[j - 1]
      i--
      j--
    }
  }
  return matched
}

/**
 * A paragraph the page renders as something other than prose: a listing
 * (`/blog/*`), a card (`./post.md`), a link preview, a table listing.
 * @param {Element | null} element
 */
export function rendersAsEmbed(element) {
  if (!element) return false
  if (element.tagName !== "P") return !["H1", "H2", "H3", "H4", "H5", "H6"].includes(element.tagName)
  return Boolean(element.querySelector("picture, article, img.icon:only-child"))
}
