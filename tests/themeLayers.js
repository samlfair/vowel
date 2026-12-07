import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { colorSchemeCSS, fallbackColors, LAYER_ORDER } from "../plugins/markdown/colorScheme.js"
import { LAYOUT_SHEETS } from "../plugins/styles/theme.js"

/**
 * A project's own stylesheet is unlayered, so it wins over any rule in a
 * layer, whatever the specificity. That only holds while every theme
 * rule is in one: the default theme's sheet once closed its `@layer default` before
 * the footer and the homepage, and `body.page_home main>[itemprop=slogan]`
 * beat a project's `[itemprop=slogan]` on specificity.
 */

/**
 * The selector or at-rule before each top-level block, comments removed.
 * @param {string} css
 */
function topLevelBlocks(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const blocks = []
  const state = { depth: 0, start: 0 }
  for (const [index, character] of text.split("").entries()) {
    if (character === "{" && state.depth === 0) blocks.push(text.slice(state.start, index).trim())
    if (character === "{") state.depth += 1
    if (character === "}") state.depth -= 1
    if (character === "}" && state.depth === 0) state.start = index + 1
    if (character === ";" && state.depth === 0) state.start = index + 1
  }
  return blocks
}

const sheets = ["ResetStyles.css", "TypographyStyles.css", "roles.css", "components.css", "SyntaxHighlightingStyles.css", ...LAYOUT_SHEETS]
const read = (name) => readFileSync(new URL(`../stylesheets/${name}`, import.meta.url), "utf-8")

for (const name of sheets) {
  test(`${name}: every rule is in a layer, so a project's stylesheet wins`, () => {
    const unlayered = topLevelBlocks(read(name)).filter(prelude => !prelude.startsWith("@layer"))
    assert.deepEqual(unlayered, [])
  })
}

// A layer named for the first time after the others goes to the end, so
// every sheet that declares an order has to place syntax-highlighting in
// it: before default, so the default theme overrides the highlighting
// (per Sam).
test("every theme sheet declares the same full layer order, colors.css included", () => {
  // Each sheet declares the whole order (per Sam: a sheet read alone shows
  // it), and they must agree: the first statement that names a layer
  // fixes its place, so two that disagree reorder the cascade silently.
  const full = LAYER_ORDER.split(",").map(layer => layer.trim())
  assert.deepEqual(full, ["reset", "typography", "colors", "syntax-highlighting", "default", "layout", "dynamic-typography"])
  const sources = [...sheets.map(name => [name, read(name)]), ["colors.css", colorSchemeCSS(fallbackColors)]]
  for (const [name, text] of sources) {
    const declarations = [...text.matchAll(/@layer ([\w\s,-]+);/g)].map(match => match[1].split(",").map(layer => layer.trim()))
    assert.equal(declarations.length, 1, `${name} declares the order once`)
    assert.deepEqual(declarations[0], full, name)
  }
  assert.ok(read("SyntaxHighlightingStyles.css").includes("@layer syntax-highlighting {"))
})

test("colors.css: every rule is in a layer, so a project's stylesheet wins", () => {
  const unlayered = topLevelBlocks(colorSchemeCSS(fallbackColors)).filter(prelude => !prelude.startsWith("@layer"))
  assert.deepEqual(unlayered, [])
})
