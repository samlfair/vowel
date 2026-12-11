import test from "node:test"
import assert from "node:assert/strict"
import { markSelection } from "../plugins/editor/marks.js"

const frontmatter = "---\ntitle: Notes\n---\n\n"

/** The file after marking, or the refusal's message. */
const mark = (source, request) => {
  const result = markSelection(source, { type: "highlight", ...request })
  return result.error ? `refused: ${result.message}` : result.text
}

test("reader marks: a selection is wrapped in the mark's delimiters, and nothing else in the file changes", () => {
  const source = `${frontmatter}# Title\n\nA site for  testing,\nand more.   \n\n<!-- a comment -->\n\n[ref]: https://example.com\n`
  assert.equal(mark(source, { selected: "testing" }), source.replace("testing", "==testing=="))
  assert.equal(mark(source, { selected: "testing", type: "delete" }), source.replace("testing", "~~testing~~"))
  // A soft line break reads as a space.
  assert.equal(mark(source, { selected: "testing, and" }), source.replace("testing,\nand", "==testing,\nand=="))
})

test("reader marks: the selection's spaces stay outside the mark", () => {
  assert.equal(mark("Each page shows one thing.\n", { selected: " page sho" }), "Each ==page sho==ws one thing.\n")
})

test("reader marks: text that is in the page more than once is told apart by its surroundings, or refused", () => {
  const source = "the cat and the dog.\n"
  assert.match(mark(source, { selected: "the" }), /^refused/)
  assert.equal(mark(source, { selected: "the", before: "cat and ", after: " dog" }), "the cat and ==the== dog.\n")
  assert.equal(mark("the cat and the dog\n", { selected: "the", before: "", after: " cat" }), "==the== cat and the dog\n")
})

test("reader marks: a selection that ends inside bold text or a link is marked outside it and inside it", () => {
  assert.equal(mark("a **bold word** here\n", { selected: "word here" }), "a **bold ==word==** ==here==\n")
  assert.equal(mark("see [the docs](/docs) now\n", { selected: "see the" }), "==see== [==the== docs](/docs) now\n")
  // Whole, it is inside one mark.
  assert.equal(mark("a **bold** b\n", { selected: "a bold b" }), "==a **bold** b==\n")
  // Code is marked whole.
  assert.equal(mark("run `npm test` now\n", { selected: "run npm" }), "==run `npm test`== now\n")
})

test("reader marks: a selection across paragraphs, headings and items is a mark in each", () => {
  // Built paragraphs have nothing between them, so the page's text is "One.Two.".
  assert.equal(mark("One.\n\nTwo.\n", { selected: "One.Two." }), "==One.==\n\n==Two.==\n")
  assert.equal(mark("## Head\n\nBody text\n", { selected: "Head Body" }), "## ==Head==\n\n==Body== text\n")
  assert.equal(mark("- one\n- two\n- three\n", { selected: "ne two thr" }), "- o==ne==\n- ==two==\n- ==thr==ee\n")
  // A code block between them is left out.
  assert.equal(mark("One.\n\n```\ncode\n```\n\nTwo.\n", { selected: "One.codeTwo." }), "==One.==\n\n```\ncode\n```\n\n==Two.==\n")
})

test("reader marks: inside the mark already, it is taken away; the same mark inside the selection is folded in", () => {
  assert.equal(mark("a ==marked== b\n", { selected: "marked" }), "a marked b\n")
  assert.equal(mark("a ==marked== b\n", { selected: "ark" }), "a marked b\n")
  assert.equal(mark("a ==marked== b\n", { selected: "marked", remove: true }), "a marked b\n")
  assert.equal(mark("a ~~gone~~ b\n", { selected: "gone", type: "delete", remove: true }), "a gone b\n")
  assert.equal(mark("one ==two== three\n", { selected: "one two three" }), "==one two three==\n")
  assert.match(mark("a plain b\n", { selected: "plain", remove: true }), /^refused/)
})

test("reader marks: marks in lists, quotes and alerts", () => {
  assert.equal(mark("- first item\n- second item\n", { selected: "second" }), "- first item\n- ==second== item\n")
  assert.equal(mark("> [!NOTE]\n> Look here.\n", { selected: "Look" }), "> [!NOTE]\n> ==Look== here.\n")
  assert.equal(mark("> one line\n> two lines\n", { selected: "line two" }), "> one ==line\n> two== lines\n")
  assert.equal(mark("- item\n  more of it\n", { selected: "more" }), "- item\n  ==more== of it\n")
  assert.equal(mark("Tom &amp; Jerry \\*and\\* friends\n", { selected: "Jerry *and* friends" }), "Tom &amp; ==Jerry \\*and\\* friends==\n")
  // An escape or an entity at an end is taken with its character.
  assert.equal(mark("a \\*star\\* b\n", { selected: "*star*" }), "a ==\\*star\\*== b\n")
  assert.equal(mark("Tom &amp; Jerry\n", { selected: "& Jerry" }), "Tom ==&amp; Jerry==\n")
})

test("reader marks: what can't be marked is refused, and the file left alone", () => {
  // Not in the markdown as it reads: a footnote's number, a wikilink's label.
  assert.match(mark("A note[^1] here.\n\n[^1]: The note.\n", { selected: "note1 here" }), /^refused/)
  // Only in code.
  assert.match(mark("run `npm test` now\n", { selected: "npm" }), /^refused/)
  assert.match(mark("```\ncode here\n```\n", { selected: "code" }), /^refused/)
  assert.match(mark("text\n", { selected: "text", type: "strong" }), /^refused/)
})
