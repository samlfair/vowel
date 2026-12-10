import test from "node:test"
import assert from "node:assert/strict"
import { serializeBlock, parseBlocks } from "../plugins/editor/source.js"

const text = (value) => ({ type: "text", value })
const paragraph = (children) => ({ type: "paragraph", children })
const kinds = (markdown) => parseBlocks(markdown)[0].mdast.children.map(node => node.type)

/**
 * A selection that took a space with its words, highlighted in read
 * mode (Dec 10), saved as `Each\=\= page sho\=\=ws`: markdown reads a
 * delimiter only when it hugs its text, so the mark was lost. Its
 * spaces go outside it.
 */
test("a mark's edge spaces are saved outside it, so it reads back as the mark", () => {
  const highlighted = serializeBlock(paragraph([text("Each"), { type: "highlight", children: [text(" page sho")] }, text("ws")]))
  assert.equal(highlighted, "Each ==page sho==ws")
  assert.deepEqual(kinds(highlighted), ["text", "highlight", "text"])

  const bold = serializeBlock(paragraph([text("A "), { type: "strong", children: [text("bold ")] }, text("x")]))
  assert.equal(bold, "A **bold** x")

  const struck = serializeBlock(paragraph([text("Not "), { type: "delete", children: [text("this")] }, text(".")]))
  assert.equal(struck, "Not ~~this~~.", "a mark that hugs its text is unchanged")
})

test("a mark of only spaces is saved as its spaces", () => {
  assert.equal(serializeBlock(paragraph([text("A"), { type: "delete", children: [text(" ")] }, text("x")])), "A x")
})
