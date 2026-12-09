import { createRequire } from "node:module"
import { fromHtml } from "hast-util-from-html"

/**
 * Mermaid diagrams, drawn at build time by pele as inline SVG, which
 * takes its colors from `--pele-*` variables (components.css maps them
 * to the theme's roles). Pele is 700 KB, so it is loaded the first time
 * a page has a diagram, with a synchronous `require()` of its ES module,
 * since the html write is synchronous; it takes about 20 ms.
 */

const require = createRequire(import.meta.url)

/** @type {any} */
let pele = null

/**
 * The diagram `text` as hast, `<svg>` with the text as its `<desc>`, so
 * the markdown mirror and the atproto body can write the fence back; or
 * the reason pele gave for not drawing it.
 * @param {string} text - the fence's content
 * @param {string} idPrefix - keeps two diagrams' ids apart on one page
 * @returns {{svg: any, error?: undefined} | {svg?: undefined, error: string}}
 */
export function renderDiagram(text, idPrefix) {
  pele ??= require("pele")
  try {
    const rendered = pele.render(text, { idPrefix })
    const svg = fromHtml(rendered.svg, { fragment: true }).children.find(child => child.type === "element")
    const [title, ...rest] = svg.children
    const desc = { type: "element", tagName: "desc", properties: {}, children: [{ type: "text", value: text.replace(/\n$/, "") }] }
    const children = title?.tagName === "title" ? [title, desc, ...rest] : [desc, ...svg.children]
    return { svg: { ...svg, children } }
  } catch (error) {
    // A parse error is a line, the text with a caret beneath, and what
    // was expected: the first and the last are the message.
    const lines = String(error.message).split("\n").filter(line => line.trim())
    return { error: lines.length > 1 ? `${lines[0]} ${lines.at(-1)}` : lines[0] }
  }
}
