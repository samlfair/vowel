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

test("reader marks: an end inside bold text or a link takes all of it", () => {
  assert.equal(mark("a **bold word** here\n", { selected: "word here" }), "a ==**bold word** here==\n")
  assert.equal(mark("see [the docs](/docs) now\n", { selected: "see the" }), "==see [the docs](/docs)== now\n")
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
})

test("reader marks: what can't be marked is refused, and the file left alone", () => {
  // Across two paragraphs.
  assert.match(mark("One.\n\nTwo.\n", { selected: "One. Two." }), /^refused: A mark is made within one/)
  // Not in the markdown as it reads: a footnote's number, a wikilink's label.
  assert.match(mark("A note[^1] here.\n\n[^1]: The note.\n", { selected: "note1 here" }), /^refused/)
  // An end in an escape, which is written longer than it reads.
  assert.match(mark("a \\*star\\* b\n", { selected: "*star*" }), /^refused/)
  // In code.
  assert.match(mark("run `npm test` now\n", { selected: "npm" }), /^refused/)
  assert.match(mark("```\ncode here\n```\n", { selected: "code" }), /^refused/)
  assert.match(mark("text\n", { selected: "text", type: "strong" }), /^refused/)
})
