import YAML from "yaml"
import { EXPECTED, coerceOne } from "../markdown/frontmatter.js"
import { unprefixedProperties } from "../markdown/metadata.js"

/**
 * A listing's `filter` parameter, compiled to the filter votive's
 * `api.targets({query})` takes (tasks/3-in-review/glob-filters.md).
 *
 *     /blog/*?filter=not(color:"purple")
 *     /blog/**?filter=or(category:"notes";category:"posts")
 *     /articles/**?filter=and(priority:"5";contains(tags:"design"))
 *
 * ## The grammar
 *
 * A filter is one condition. A condition is either a property and a
 * quoted value (`color:"purple"`) or an operator wrapping conditions,
 * so several conditions are written inside `and()` or `or()`:
 *
 *     condition := property ":" value | operator "(" condition… ")"
 *     operator  := "or" | "and" | "not" | "contains"
 *
 * `;` separates an operator's conditions, and `,` is accepted for it
 * too; a trailing separator is ignored. **No whitespace anywhere** (per
 * Sam, for now): a paragraph with a space in it is not a directive at
 * all (`DIRECTIVE_PATH` in writeRules.js), so a filter written with
 * spaces would render as text rather than warn. `not()` and
 * `contains()` take one condition, and `contains()` takes a property
 * and a value - "has this element" is a question about a value, not
 * about a condition.
 *
 * The operators are the readable spelling of three of votive's:
 * `contains` is `~`, `not` is `!`, `or` is `|`. `and` has no operator
 * there because a plain object ANDs its keys. Comparisons (`>`, `<`)
 * are left for later, by decision. Naming them in the value position
 * rather than as bare words is what keeps them from colliding with a
 * property spelled the same way: `or:"x"` filters on a property called
 * `or`, and `or("x")` is the operator.
 *
 * ## Values
 *
 * A value is always quoted, because `;`, `,` and `)` end a condition
 * and a value may contain any of them. The quotation marks are the
 * filter's own delimiters, so what is inside them is read exactly as
 * frontmatter reads the same text unquoted: by the same YAML parser,
 * so `priority:"5"` is the number 5 and `draft:"true"` is the boolean,
 * and then, for a key Vowel reads itself, by the same `coerceOne`, so
 * `date:"2026-03-04"` is the ISO string the page stored and
 * `image:"./pic.jpg"` is the path the page resolved it to. Parity with
 * frontmatter is the point: `~/blog.md` has to mean one thing in both
 * places, and only one utility can decide that.
 *
 * An empty value (`color:""`) is YAML's null, which votive reads as
 * "the property is absent".
 */

const OPERATOR_NAMES = ["or", "and", "not", "contains"]
const SEPARATORS = [";", ","]
const PROPERTY = /^[A-Za-z0-9][\w-]*$/
const QUOTE = '"'
const CLOSE = ")"

/**
 * The metadata label a property names. Vowel stores an author's own key
 * as `fm_<key>` and its own unprefixed, so a filter follows the same
 * rule `properties=` and `column=` do (metadata.js).
 * @param {string} property
 */
const labelFor = (property) => unprefixedProperties.includes(property) ? property : `fm_${property}`

/**
 * A quoted literal as the YAML parser reads the same characters, which
 * is how the frontmatter it is compared against was read. A literal
 * YAML refuses - an anchor, say - is the text it was written as.
 * @param {string} written
 */
function scalar(written) {
  try {
    const parsed = YAML.parse(written)
    return parsed === undefined ? written : parsed
  } catch {
    return written
  }
}

/**
 * What a condition's value stands for: the scalar YAML reads, then, for
 * a key Vowel reads itself, that key's own shape, so the filter holds
 * what the page stored rather than what the author typed.
 * @param {string} property
 * @param {string} written - the text between the quotation marks
 * @param {string} folder - the page's target folder, for a relative path
 * @returns {{value?: unknown, problem?: string}}
 */
function literalValue(property, written, folder) {
  const imputed = scalar(written)
  const shape = EXPECTED[property]
  if (!shape) return { value: imputed }
  const { value, problem } = coerceOne(shape, imputed, folder)
  // A value coerce drops is one the property can never hold, so a
  // filter holding it would quietly match nothing: `date:"Thursday"` is
  // a mistake worth saying, not an empty listing. A problem coerce
  // recovered from is the recovery frontmatter itself makes, so it
  // stands.
  if (value === undefined) return { problem: `\`${property}:"${written}"\` ${problem}` }
  return { value }
}

/**
 * Every filter at once. Votive has no `and`: a plain object ANDs its
 * keys, so conditions on different properties are one object. Two
 * conditions on the same property cannot be - one object has one `tags`
 * key - so those are written as De Morgan's law instead: `a AND b` is
 * `NOT(NOT a OR NOT b)`. Every leaf of a v1 filter compiles to an
 * `EXISTS` or an `IS NULL`, each 1 or 0 and never NULL, so the double
 * negation says exactly what the merge would have. A comparison can be
 * NULL, which is why adding one means revisiting this.
 * @param {object[]} filters
 */
export function allOf(filters) {
  const keys = filters.flatMap(filter => Object.keys(filter))
  if (new Set(keys).size === keys.length) return Object.assign({}, ...filters)
  return { "!": { "|": filters.map(filter => ({ "!": filter })) } }
}

/**
 * The conditions inside an operator's parentheses, from just after the
 * `(`: `{nodes, end}`, `end` being just after the `)`.
 * @param {string} text
 * @param {number} start
 * @returns {{nodes?: any[], end?: number, problem?: string}}
 */
function readArguments(text, start) {
  if (text[start] === CLOSE) return { nodes: [], end: start + 1 }
  const first = readCondition(text, start)
  if (first.problem) return first
  const separator = text[first.end]
  if (separator === CLOSE) return { nodes: [first.node], end: first.end + 1 }
  if (!SEPARATORS.includes(separator)) return { problem: `\`;\` or \`)\` should follow \`${text.slice(start, first.end)}\`` }
  const rest = readArguments(text, first.end + 1)
  if (rest.problem) return rest
  return { nodes: [first.node, ...rest.nodes], end: rest.end }
}

/**
 * An operator and its conditions, `name` running from `start` to its
 * `(` at `open`.
 * @param {string} text
 * @param {number} start
 * @param {number} open
 */
function readOperator(text, start, open) {
  const name = text.slice(start, open)
  if (!OPERATOR_NAMES.includes(name)) return { problem: `\`${name}\` is not an operator; write ${OPERATOR_NAMES.join(", ")}` }
  const read = readArguments(text, open + 1)
  if (read.problem) return read
  if (!read.nodes.length) return { problem: `\`${name}()\` has no condition in it` }
  const single = name === "not" || name === "contains"
  if (single && read.nodes.length > 1) return { problem: `\`${name}()\` takes one condition; write \`${name}(or(…))\` for several` }
  if (name === "contains" && read.nodes[0].kind !== "property") return { problem: `\`contains()\` takes a property and a value, like \`contains(tags:"design")\`` }
  return { node: { kind: name, args: read.nodes }, end: read.end }
}

/**
 * A property and its quoted value, the `:` between them at `colon`.
 * @param {string} text
 * @param {number} start
 * @param {number} colon
 */
function readProperty(text, start, colon) {
  const property = text.slice(start, colon)
  if (!PROPERTY.test(property)) return { problem: `\`${property}\` is not a property's name` }
  if (text[colon + 1] !== QUOTE) return { problem: `\`${property}\`'s value needs quotation marks, like \`${property}:"purple"\`` }
  const close = text.indexOf(QUOTE, colon + 2)
  if (close === -1) return { problem: `\`${property}\`'s value has no closing quotation mark` }
  return { node: { kind: "property", property, written: text.slice(colon + 2, close) }, end: close + 1 }
}

/**
 * One condition at `start`. A property's name runs to its `:` and an
 * operator's to its `(`, so whichever comes first says which this is -
 * and a `(` or `:` inside a value is always after that one.
 * @param {string} text
 * @param {number} start
 * @returns {{node?: any, end?: number, problem?: string}}
 */
function readCondition(text, start) {
  const open = text.indexOf("(", start)
  const colon = text.indexOf(":", start)
  if (colon !== -1 && (open === -1 || colon < open)) return readProperty(text, start, colon)
  if (open !== -1) return readOperator(text, start, open)
  if (start >= text.length) return { problem: "stops before its condition is finished" }
  return { problem: `\`${text.slice(start)}\` is not a condition; write a property and a value, like \`color:"purple"\`` }
}

/**
 * A parsed condition as votive's filter, or what is wrong with one of
 * its values.
 * @param {any} node
 * @param {string} folder
 * @returns {{query?: object, problem?: string}}
 */
function queryFor(node, folder) {
  if (node.kind === "property") {
    const read = literalValue(node.property, node.written, folder)
    if (read.problem) return read
    return { query: { [labelFor(node.property)]: read.value } }
  }
  if (node.kind === "contains") {
    const [only] = node.args
    const read = literalValue(only.property, only.written, folder)
    if (read.problem) return read
    return { query: { [labelFor(only.property)]: { "~": read.value } } }
  }
  const read = node.args.map(arg => queryFor(arg, folder))
  const failed = read.find(arg => arg.problem)
  if (failed) return failed
  const queries = read.map(arg => arg.query)
  if (node.kind === "not") return { query: { "!": queries[0] } }
  if (node.kind === "or") return { query: { "|": queries } }
  return { query: allOf(queries) }
}

/**
 * A `filter` parameter as votive's query, or what is wrong with it.
 * @param {string} text - the parameter's value, decoded
 * @param {string} [folder] - the page's target folder, for a relative path
 * @returns {{query?: object, problem?: string}}
 */
export function parseFilter(text, folder = "") {
  if (!text) return { problem: "is empty" }
  if (/\s/.test(text)) return { problem: "cannot have spaces in it" }
  const read = readCondition(text, 0)
  if (read.problem) return read
  if (read.end !== text.length) return { problem: `has \`${text.slice(read.end)}\` left over at the end` }
  return queryFor(read.node, folder)
}
