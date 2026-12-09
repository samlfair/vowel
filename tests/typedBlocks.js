import test from "node:test"
import assert from "node:assert/strict"
import { parseBlocks } from "../plugins/editor/source.js"

/**
 * A line typed in the editor is read as a page's body is (Dec 9,
 * `editor-parse`): any block's syntax is that block, and the top of the
 * line is no title or natural metadata, as it would be at a file's top.
 */
test("a typed line is read as the block its markdown is", () => {
  const typeOf = (markdown) => parseBlocks(markdown).map(block => block.type + (block.mdast.depth ?? "")).join(", ")
  assert.equal(typeOf("> [!foo] Bar"), "blockquote")
  assert.equal(typeOf("##### Five"), "heading5")
  assert.equal(typeOf("2. Two"), "list")
  assert.equal(typeOf("***"), "thematicBreak")
  assert.equal(typeOf("<div>hi</div>"), "html")
  assert.equal(typeOf("# A heading"), "heading1", "a # line is a heading, not the page's title")
  assert.equal(typeOf("![alt](/x.png)"), "paragraph", "an image paragraph is content, not the page's image")
  assert.equal(typeOf("March 4, 2026"), "paragraph")
})

test("a typed block keeps its own text", () => {
  const [block] = parseBlocks("- [x] Done")
  assert.equal(block.text, "- [x] Done")
  assert.equal(block.mdast.children[0].checked, true)
})
