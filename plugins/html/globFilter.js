import YAML from "yaml"
import { EXPECTED, coerceOne } from "../markdown/frontmatter.js"
import { unprefixedProperties } from "../markdown/metadata.js"

/**
 * A listing's `filter` parameter, compiled to the filter votive's
 * `api.targets({query})` takes (tasks/3-in-review/glob-filters.md).
 *
 *     /blog/*?filter=not(color:"purple")
 *     /blog/**?filter=or(category:"notes";category:"posts")
 *     /articles/**?filter=and(priority:"5";tags:~($:"design"))
 *
 * ## The grammar
 *
 * A filter is one predicate. A predicate is a property, a comparator and
 * an argument (`color:"purple"`), or an operator wrapping predicates, so
 * several predicates are written inside `and()` or `or()`:
 *
 *     predicate  := property comparator argument | operator group | group
 *     group      := "(" predicate (separator predicate)* separator? ")"
 *     operator   := "or" | "and" | "not"
 *     comparator := ":" | ":~"
 *     argument   := value | ".." value | value ".." | operator group | group
 *     property   := name | "$"
 *
 * "Predicate" is the grammar's word and Sam's; a warning says
 * "condition", which is the word the docs teach an author.
 *
 * `;` separates an operator's predicates, and `,` is accepted for it
 * too; a trailing separator is ignored. **No whitespace anywhere** (per
 * Sam, for now): a paragraph with a space in it is not a directive at
 * all (`DIRECTIVE_PATH` in writeRules.js), so a filter written with
 * spaces would render as text rather than warn. `not()` takes one
 * predicate, and so does a group that no operator names: a bare `(…)`
 * is one predicate in brackets, never an implied `and`.
 *
 * `not` is votive's `!` and `or` is its `|`. Votive has no `and`,
 * because a plain object ANDs its keys; two predicates about one
 * property cannot share an object, so those are written as De Morgan's
 * law instead (see `allOf`). Naming the operators in front of a bracket
 * rather than as bare words is what keeps them from colliding with a
 * property spelled the same way: `or:"x"` filters on a property called
 * `or`, and `or("x")` is the operator - which is an error, because an
 * operator wraps a predicate and `"x"` is a value.
 *
 * ## An argument is a value, a range or a predicate
 *
 * A **value** is always quoted, because `;`, `,`, `)` and `..` end an
 * argument and a value may contain any of them (it may not contain a
 * quotation mark). The quotation marks are the filter's own delimiters,
 * so what is inside them is read exactly as frontmatter reads the same
 * text unquoted: by the same YAML parser, so `priority:"5"` is the
 * number 5 and `draft:"true"` is the boolean, and then, for a key Vowel
 * reads itself, by the same `coerceOne`, so `date:"2026-03-04"` is the
 * ISO string the page stored and `image:"./pic.jpg"` is the path the
 * page resolved it to. Parity with frontmatter is the point: `~/blog.md`
 * has to mean one thing in both places, and only one utility can decide
 * that. An empty value (`color:""`) is YAML's null, which votive reads
 * as "the property is absent".
 *
 * A **range** is `..` on the side the values fall: `price:.."5"` is
 * under five and `price:"5"..` is over five, both exclusive. A span has
 * two ends and therefore two predicates - `and(price:"3"..;price:.."5")`
 * - and `price:"3".."5"` is an error rather than a guess. `or()` of a
 * value and a range is how an end is included.
 *
 * A **predicate** as the argument reads the property's own value as the
 * object or array it is, so a nested property is a nested predicate:
 * `supplies:(flashlight:"true")` asks about `supplies.flashlight`. The
 * top level of a page is an object too, which is why the parameter as a
 * whole is a predicate and this is the same grammar one level down.
 *
 * ## `:~` and `$`
 *
 * `:~` is "contains". With a value it is a substring of text, which is
 * the one argument read as written rather than through YAML: a
 * substring is characters, and `date:~"2026"` means the four of them,
 * not a day. With a predicate it is a predicate about **one item** of a
 * list, which `$` names:
 *
 *     supplies:~"flashlight"                    text holding the word
 *     supplies:~($:"flashlight")                a list holding the word
 *     supplies:~($:(and(name:"x";done:"true"))) a list holding that object
 *     supplies:~($:~($:"flashlight"))           a list holding such a list
 *     prices:~($:.."3")                         a list holding a small number
 *
 * `$` is the item itself, so it is a property only inside a `:~`, and
 * every property inside a `:~` is `$` - the brackets after it describe
 * one item, and nothing else is in scope there. `price:~.."3"` is an
 * error for the same reason: text does not contain a number.
 *
 * ## What votive cannot be asked yet
 *
 * The whole grammar parses, and two of its leaves then say they are not
 * supported yet rather than pretending to be a syntax error
 * (`UNSUPPORTED` below; `tasks/1-proposed/glob-filters-in-vowel.md`):
 *
 * - **a substring** (`supplies:~"flashlight"`), because votive's `~` is
 *   "an array holds this element" and there is no text containment in
 *   its grammar;
 * - **`$` with anything but a plain value** (`$:(name:"x")`, `$:~(…)`,
 *   `$:.."3"`), because answering it means walking `json_each` with a
 *   filter read against each element. SQLite's JSON paths have no
 *   wildcard - `$[*].name` is a "bad JSON path" and `$.*` reads a
 *   literal key called `*` - so nested paths are no way round it.
 *
 * Everything else is votive's, exactly: equality, absent, `..` as `<`
 * and `>`, a nested predicate as a nested path, and - the form that
 * carries most use - `$` with a plain value, which is precisely
 * `{"~": value}`. So a filter is one indexed query and vowel evaluates
 * nothing. Giving the two leaves an answer is options 2 and 3 of that
 * ticket, and it is where a second evaluator in vowel would come from.
 *
 * ## Properties and labels
 *
 * The **outermost** property names a metadata label the way `properties=`
 * and `column=` do: as written when Vowel stores it unprefixed, else
 * `fm_<key>` (`unprefixedProperties` in metadata.js). Below that, a
 * property is a key inside a stored value, named as the author wrote it,
 * and nothing coerces it: only a top-level key Vowel reads itself has a
 * shape to be read into.
 */

const OPERATOR_NAMES = ["or", "and", "not"]
const SEPARATORS = [";", ","]
const NAME = /\$|[A-Za-z0-9][\w-]*/y
const ITEM = "$"
const QUOTE = '"'
const OPEN = "("
const CLOSE = ")"
const RANGE = ".."
const CONTAINS = ":~"

/**
 * What a predicate is read against, which decides how its property is
 * read: `label` is the page itself, whose keys are metadata labels;
 * `key` is a stored object, whose keys are the author's own; `item` is
 * one entry of a list, named `$` and nothing else. The compiler sees
 * only the first two: the one item predicate it can answer is read where
 * the `:~` is, and the rest are `unsupported`.
 * @typedef {"label" | "key" | "item"} Scope
 */

/**
 * The metadata label an outermost property names. Vowel stores an
 * author's own key as `fm_<key>` and its own unprefixed.
 * @param {string} property
 */
const labelFor = (property) => unprefixedProperties.includes(property) ? property : `fm_${property}`

/**
 * The name at `start` - a property or an operator - or "" where there is
 * none.
 * @param {string} text
 * @param {number} start
 */
function nameAt(text, start) {
  NAME.lastIndex = start
  return NAME.exec(text)?.[0] ?? ""
}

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
 * What a value stands for: the scalar YAML reads, then, for an outermost
 * key Vowel reads itself, that key's own shape, so the filter holds what
 * the page stored rather than what the author typed.
 * @param {string} property
 * @param {string} written - the text between the quotation marks
 * @param {Scope} scope
 * @param {string} folder - the page's target folder, for a relative path
 * @returns {{value?: unknown, problem?: string}}
 */
function literalValue(property, written, scope, folder) {
  const imputed = scalar(written)
  const shape = scope === "label" ? EXPECTED[property] : undefined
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
 * The predicates inside a bracket, from just after the `(`:
 * `{nodes, end}`, `end` being just after the `)`.
 * @param {string} text
 * @param {number} start
 * @param {Scope} scope
 * @returns {{nodes?: any[], end?: number, problem?: string}}
 */
function readPredicates(text, start, scope) {
  if (text[start] === CLOSE) return { nodes: [], end: start + 1 }
  const first = readPredicate(text, start, scope)
  if (first.problem) return first
  const separator = text[first.end]
  if (separator === CLOSE) return { nodes: [first.node], end: first.end + 1 }
  if (!SEPARATORS.includes(separator)) return { problem: `\`;\` or \`)\` should follow \`${text.slice(start, first.end)}\`` }
  const rest = readPredicates(text, first.end + 1, scope)
  if (rest.problem) return rest
  return { nodes: [first.node, ...rest.nodes], end: rest.end }
}

/**
 * An operator and the predicates it wraps, `name` running to its `(` at
 * `open`.
 * @param {string} text
 * @param {string} name
 * @param {number} open
 * @param {Scope} scope
 */
function readOperator(text, name, open, scope) {
  if (!OPERATOR_NAMES.includes(name)) return { problem: `\`${name}\` is not an operator; write ${OPERATOR_NAMES.join(", ")}` }
  const read = readPredicates(text, open + 1, scope)
  if (read.problem) return read
  if (!read.nodes.length) return { problem: `\`${name}()\` has no condition in it` }
  if (name === "not" && read.nodes.length > 1) return { problem: `\`not()\` takes one condition; write \`not(or(…))\` for several` }
  return { node: { kind: name, args: read.nodes }, end: read.end }
}

/**
 * One predicate in brackets. A bracket no operator names is not an
 * implied `and`: it holds one predicate, as the parameter itself does.
 * @param {string} text
 * @param {number} start - at the `(`
 * @param {Scope} scope
 */
function readGroup(text, start, scope) {
  const read = readPredicates(text, start + 1, scope)
  if (read.problem) return read
  if (!read.nodes.length) return { problem: `\`${text.slice(start, read.end)}\` has no condition in it` }
  if (read.nodes.length > 1) return { problem: `\`${text.slice(start, read.end)}\` holds several conditions; brackets hold one, so write \`and(…)\` or \`or(…)\`` }
  return { node: read.nodes[0], end: read.end }
}

/**
 * A predicate in brackets, with or without an operator in front of it,
 * or `null` where there is none at `start`.
 * @param {string} text
 * @param {number} start
 * @param {Scope} scope
 */
function readNested(text, start, scope) {
  if (text[start] === OPEN) return readGroup(text, start, scope)
  const name = nameAt(text, start)
  if (name && text[start + name.length] === OPEN) return readOperator(text, name, start + name.length, scope)
  return null
}

/**
 * A quoted value, `start` at its opening quotation mark.
 * @param {string} text
 * @param {number} start
 * @param {string} property
 */
function readValue(text, start, property) {
  if (text[start] !== QUOTE) return { problem: `\`${property}\`'s value needs quotation marks, like \`${property}:"purple"\`` }
  const close = text.indexOf(QUOTE, start + 1)
  if (close === -1) return { problem: `\`${property}\`'s value has no closing quotation mark` }
  return { written: text.slice(start + 1, close), end: close + 1 }
}

/**
 * What a comparator compares against: a value, a range, or a predicate
 * about the property's own value.
 * @param {string} text
 * @param {number} start
 * @param {string} property
 * @param {string} comparator
 * @returns {{node?: any, end?: number, problem?: string}}
 */
function readArgument(text, start, property, comparator) {
  // `:~` reads one item of a list, `:` reads the value as an object.
  const nested = readNested(text, start, comparator === CONTAINS ? "item" : "key")
  if (nested) {
    if (nested.problem) return nested
    return { node: { kind: "nested", node: nested.node }, end: nested.end }
  }
  if (text.startsWith(RANGE, start)) {
    const value = readValue(text, start + RANGE.length, property)
    if (value.problem) return value
    return { node: { kind: "range", operator: "<", written: value.written }, end: value.end }
  }
  const value = readValue(text, start, property)
  if (value.problem) return value
  if (!text.startsWith(RANGE, value.end)) return { node: { kind: "value", written: value.written }, end: value.end }
  const end = value.end + RANGE.length
  if (text[end] === QUOTE) return { problem: `\`${property}\` has a range with two ends; write \`and(${property}:"…"..;${property}:.."…")\` for a span` }
  return { node: { kind: "range", operator: ">", written: value.written }, end }
}

/**
 * A property, its comparator and its argument, the `:` at `colon`.
 * @param {string} text
 * @param {string} property
 * @param {number} colon
 * @param {Scope} scope
 */
function readComparison(text, property, colon, scope) {
  if (property === ITEM && scope !== "item") return { problem: `\`$\` is a list's item, so it belongs inside a \`:~\`, like \`tags:~($:"design")\`` }
  if (property !== ITEM && scope === "item") return { problem: `\`${property}\` names a property, and a \`:~\` describes one item of a list; write \`$:(${property}:"…")\` for an item's own property` }
  const comparator = text.startsWith(CONTAINS, colon) ? CONTAINS : ":"
  const read = readArgument(text, colon + comparator.length, property, comparator)
  if (read.problem) return read
  if (comparator === CONTAINS && read.node.kind === "range") return { problem: `\`${property}\` cannot contain a number; write \`${property}:~($:${text.slice(colon + comparator.length, read.end)})\` for a list's items` }
  return { node: { kind: "property", property, comparator, argument: read.node }, end: read.end }
}

/**
 * One predicate at `start`.
 * @param {string} text
 * @param {number} start
 * @param {Scope} scope
 * @returns {{node?: any, end?: number, problem?: string}}
 */
function readPredicate(text, start, scope) {
  const nested = readNested(text, start, scope)
  if (nested) return nested
  const name = nameAt(text, start)
  if (name && text[start + name.length] === ":") return readComparison(text, name, start + name.length, scope)
  if (start >= text.length) return { problem: "stops before its condition is finished" }
  return { problem: `\`${text.slice(start)}\` is not a condition; write a property and a value, like \`color:"purple"\`` }
}

/**
 * Every filter at once. Votive has no `and`: a plain object ANDs its
 * keys, so predicates about different properties are one object. Two
 * predicates about the same property cannot be - one object has one
 * `price` key - so those are written as De Morgan's law instead: `a AND
 * b` is `NOT(NOT a OR NOT b)`. SQL's three-valued logic satisfies De
 * Morgan, so this is exact even for a range, whose leaf is NULL where
 * the property is absent; `tests/globFilters.js` pins it against the two
 * forms agreeing.
 * @param {object[]} filters
 */
export function allOf(filters) {
  const keys = filters.flatMap(filter => Object.keys(filter))
  if (new Set(keys).size === keys.length) return Object.assign({}, ...filters)
  return { "!": { "|": filters.map(filter => ({ "!": filter })) } }
}

/**
 * The two leaves votive has no operator for. They parse, so the grammar
 * is whole and an author is told what is missing rather than that their
 * filter is malformed (`tasks/1-proposed/glob-filters-in-vowel.md`).
 * @param {string} wanted - what the filter asked for
 * @param {string} instead - the nearest thing that does work
 */
const unsupported = (wanted, instead) => ({ problem: `${wanted}, which Vowel cannot filter on yet; ${instead}` })

/**
 * An argument as the votive filter for the value it reads.
 * @param {any} argument
 * @param {string} property
 * @param {string} comparator
 * @param {Scope} scope
 * @param {string} folder
 * @returns {{query?: unknown, problem?: string}}
 */
function queryForArgument(argument, property, comparator, scope, folder) {
  if (argument.kind === "nested") {
    // An item predicate that is one plain value is votive's `~` exactly:
    // "the array holds this element". Anything else - an item's own
    // properties, a list inside a list, an item compared - means walking
    // each element against a filter, which votive has no operator for.
    if (comparator === CONTAINS) {
      const item = argument.node
      if (item.kind !== "property" || item.comparator !== ":" || item.argument.kind !== "value") {
        return unsupported(`\`${property}:~\` asks about an item's own shape`, `write \`${property}:~($:"…")\` to look for an item that is one value`)
      }
      // An item is read by YAML and no further: a key's shape describes
      // the whole value, so `tags`' shape is a list and an item of it is
      // one string.
      return { query: { "~": scalar(item.argument.written) } }
    }
    const read = queryFor(argument.node, "key", folder)
    if (read.problem) return read
    return { query: read.query }
  }
  // A substring of text, which votive's `~` is not: `~` holds an element.
  if (comparator === CONTAINS) return unsupported(`\`${property}:~"${argument.written}"\` asks for a substring`, `write \`${property}:"${argument.written}"\` for the whole value, or \`${property}:~($:"${argument.written}")\` if ${property} is a list`)
  const read = literalValue(property, argument.written, scope, folder)
  if (read.problem) return read
  if (argument.kind === "value") return { query: read.value }
  // A range binds its value to SQL directly, so it has to be one thing
  // SQLite can compare. A date is its ISO text and a number is itself;
  // anything a key's shape turns into a list or an object is not a
  // quantity at all.
  if (typeof read.value !== "number" && typeof read.value !== "string") return { problem: `\`${property}:"${argument.written}"\` is not a quantity, so there is nothing to be over or under` }
  return { query: { [argument.operator]: read.value } }
}

/**
 * A parsed predicate as votive's filter, or what is wrong with one of
 * its values.
 * @param {any} node
 * @param {Scope} scope
 * @param {string} folder
 * @returns {{query?: unknown, problem?: string}}
 */
function queryFor(node, scope, folder) {
  if (node.kind === "property") {
    const read = queryForArgument(node.argument, node.property, node.comparator, scope, folder)
    if (read.problem) return read
    return { query: { [scope === "label" ? labelFor(node.property) : node.property]: read.query } }
  }
  const read = node.args.map(arg => queryFor(arg, scope, folder))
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
  const read = readPredicate(text, 0, "label")
  if (read.problem) return read
  if (read.end !== text.length) return { problem: `has \`${text.slice(read.end)}\` left over at the end` }
  return queryFor(read.node, "label", folder)
}
