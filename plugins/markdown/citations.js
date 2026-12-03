/**
 * Citations: a footnote whose label is a source, `[^~/sources/book.md]`,
 * `[^./book.md|p. 213]` or `[^https://example.com/paper|p. 4]`, with no
 * definition line. Vowel writes the note from the source (writeRules.js
 * turns it into the source's card), so a citation is read here as a
 * GFM footnote reference plus a definition made for it, and GFM's own
 * numbering, reuse and back-links do the rest.
 *
 * It is a micromark construct, not a rule over text, because by the
 * time there is text it has been taken apart: GFM's strikethrough pairs
 * the `~` of two `~/` citations in one paragraph, and a `*` or `_` in a
 * comment is emphasis. Tried after GFM's footnote call, so a label the
 * author did define (`[^~/x.md]: …`) stays their footnote.
 *
 * Kept free of node builtins.
 */

/** What may follow `[^`: a source path or a url, then an optional `|comment`. */
const CITATION = /^((?:\.\.?\/|~\/|https?:\/\/)[^\s|\\[\]]+)(?:\\?\|([^[\]]*))?$/

/**
 * `[^` + a citation + `]` on one line, as one `citation` token.
 * @type {import("micromark-util-types").Construct}
 */
const citationConstruct = {
  name: "citation",
  tokenize(effects, ok, nok) {
    let inner = ""
    return start

    /** @param {number | null} code */
    function start(code) {
      effects.enter("citation")
      effects.consume(code)
      return caret
    }

    /** @param {number | null} code */
    function caret(code) {
      if (code !== 94) return nok(code)
      effects.consume(code)
      return inside
    }

    /** @param {number | null} code */
    function inside(code) {
      // A line ending (below -2), the end, or a nested `[` is no citation.
      if (code === null || code < -2 || code === 91) return nok(code)
      if (code === 93) {
        if (!CITATION.test(inner)) return nok(code)
        effects.consume(code)
        effects.exit("citation")
        return ok
      }
      inner += code === -2 ? "\t" : code < 0 ? " " : String.fromCharCode(code)
      effects.consume(code)
      return inside
    }
  }
}

/** The micromark extension: `[` in text. */
const citationSyntax = () => ({ text: { 91: citationConstruct } })

/**
 * The mdast extension: a `citation` node with its `source` and
 * `comment`. No `value`, so nothing that reads a paragraph's text (a
 * description, the outline) reads a path.
 */
const citationFromMarkdown = () => ({
  enter: {
    /** @this {any} @param {any} token */
    citation(token) {
      this.enter({ type: "citation", ...parseCitation(this.sliceSerialize(token)) }, token)
    }
  },
  exit: {
    /** @this {any} @param {any} token */
    citation(token) {
      this.exit(token)
    }
  }
})

/**
 * @param {string} written - `[^~/x.md|p. 2]`
 * @returns {{ source: string, comment: string }}
 */
function parseCitation(written) {
  const match = written.slice(2, -1).match(CITATION)
  return { source: match?.[1] ?? "", comment: (match?.[2] ?? "").trim() }
}

/** @param {string} source */
const isURLSource = (source) => /^https?:\/\//.test(source)

/**
 * A citation's footnote identifier, slugged, which GFM makes its ids
 * from: `[^~/sources/bartlett.md|p. 213]` is `cite-sources-bartlett-p-213`.
 * @param {string} source
 * @param {string} comment
 * @param {Set<string>} taken - identifiers already given on this page
 */
function citationIdentifier(source, comment, taken) {
  // Without a secret segment's salt (`members##purple` is `members`),
  // which never reaches the output.
  const unsalted = source.replace(/##[^/.]*/g, "")
  const words = `${unsalted.replace(/^(\.\.?\/|~\/|https?:\/\/)+/, "").replace(/\.md$/i, "")} ${comment}`
  const slug = "cite-" + words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  const candidate = (n) => n === 1 ? slug : `${slug}-${n}`
  // One more number than there are identifiers is always enough.
  const numbers = Array.from({ length: taken.size + 1 }, (_, i) => i + 1)
  return candidate(numbers.find(n => !taken.has(candidate(n))) ?? 1)
}

/**
 * A footnote definition for each distinct source and comment the page
 * cited: the source, which the html write makes its card, then the
 * comment as its own paragraph, which GFM ends with the back-links.
 * @param {Map<string, { identifier: string, source: string, comment: string, position?: any }>} citations
 */
function citationDefinitions(citations) {
  return [...citations.values()].map(({ identifier, source, comment, position }) => ({
    type: "footnoteDefinition",
    identifier,
    label: identifier,
    children: [
      { type: "paragraph", children: [{ type: "citationSource", source, position }] },
      ...(comment ? [{ type: "paragraph", children: [{ type: "text", value: comment }] }] : [])
    ]
  }))
}

export { citationSyntax, citationFromMarkdown, citationIdentifier, citationDefinitions, isURLSource }
