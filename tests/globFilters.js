import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, mkdir, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"
import { parseFilter, allOf } from "../plugins/html/globFilter.js"

/**
 * A listing's `filter` parameter (tasks/3-in-review/glob-filters.md):
 * one predicate, a property with a comparator and an argument or an
 * operator wrapping predicates, compiled to the filter votive's
 * `api.targets` takes.
 */

const query = (text, folder) => parseFilter(text, folder).query
const problem = (text) => parseFilter(text).problem

test("a property, a comparator and a value is one predicate", () => {
  assert.deepEqual(query(`color:"purple"`), { fm_color: "purple" })
  // An author's own key is stored `fm_<key>`; a key Vowel reads itself
  // is stored as written, and `tags` is the frontmatter's and the
  // page's hashtags together.
  assert.deepEqual(query(`title:"Dune"`), { title: "Dune" })
  assert.deepEqual(query(`html_file:"false"`), { html_file: false })
  // `status` is a key Vowel reads, but it stores it prefixed.
  assert.deepEqual(query(`status:"evergreen"`), { fm_status: "evergreen" })
})

test("a value is read as frontmatter reads the same text", () => {
  // The same YAML parser, so the quotation marks are the filter's own
  // delimiters and not YAML's.
  assert.deepEqual(query(`priority:"5"`), { fm_priority: 5 })
  assert.deepEqual(query(`draft:"true"`), { fm_draft: true })
  assert.deepEqual(query(`price:"$"`), { fm_price: "$" })
  // Then the key's own shape, so a filter holds what the page stored:
  // `date` is normalized to ISO and a path is resolved and lowercased,
  // against the page's folder, the way a frontmatter path is.
  assert.deepEqual(query(`date:"2026-03-04"`), { date: "2026-03-04T00:00:00.000Z" })
  assert.deepEqual(query(`image:"./Pic.jpg"`, "blog"), { image: "/blog/pic.jpg" })
  assert.deepEqual(query(`image:"~/pic.jpg"`, "blog"), { image: "/pic.jpg" })
  // An empty value is YAML's null, which votive reads as "absent".
  assert.deepEqual(query(`color:""`), { fm_color: null })
})

test("an operator wraps predicates, not values", () => {
  assert.deepEqual(query(`not(color:"purple")`), { "!": { fm_color: "purple" } })
  assert.deepEqual(query(`or(a:"1";b:"2")`), { "|": [{ fm_a: 1 }, { fm_b: 2 }] })
  // Votive has no `and`: a plain object ANDs its keys.
  assert.deepEqual(query(`and(a:"1";b:"2")`), { fm_a: 1, fm_b: 2 })
  // Operators nest.
  assert.deepEqual(
    query(`not(or(color:"purple";color:"orange"))`),
    { "!": { "|": [{ fm_color: "purple" }, { fm_color: "orange" }] } }
  )
  // A value is not a predicate, so an operator never takes one.
  assert.match(problem(`supplies:or("purple";"red")`), /is not a condition/)
})

test("two predicates about one property are De Morgan's law", () => {
  // One object has one `price` key, so `and` cannot merge them: `a AND b`
  // is `NOT(NOT a OR NOT b)`, which SQL's three-valued logic makes exact
  // even where a leaf is NULL - `votive/tests/getMany.js` checks the two
  // forms return the same rows for a pair of ranges.
  assert.deepEqual(query(`and(price:"3"..;price:.."5")`), {
    "!": { "|": [{ "!": { fm_price: { ">": 3 } } }, { "!": { fm_price: { "<": 5 } } }] }
  })
  assert.deepEqual(allOf([{ a: 1 }, { b: 2 }]), { a: 1, b: 2 })
  assert.deepEqual(allOf([{ a: 1 }, { a: 2 }]), { "!": { "|": [{ "!": { a: 1 } }, { "!": { a: 2 } }] } })
})

test("a predicate as the argument reads a property's own object", () => {
  assert.deepEqual(query(`supplies:(flashlight:"true")`), { fm_supplies: { flashlight: true } })
  // A nested key is the author's own, named as written: only an
  // outermost key is a metadata label, and only one Vowel reads itself
  // has a shape to be read into.
  assert.deepEqual(query(`event:(date:"2026-03-04")`), { fm_event: { date: "2026-03-04" } })
  // "flashlight exists and is not true", which is De Morgan's law.
  assert.deepEqual(query(`supplies:not(or(flashlight:"true";flashlight:""))`), {
    fm_supplies: { "!": { "|": [{ flashlight: true }, { flashlight: null }] } }
  })
  // Brackets hold one predicate, never an implied `and`.
  assert.match(problem(`supplies:(a:"1";b:"2")`), /brackets hold one/)
  assert.match(problem(`supplies:()`), /no condition/)
})

test("`$` is one item of a list, and only a `:~` has items", () => {
  // One plain value is votive's `~` exactly: the array holds it.
  assert.deepEqual(query(`supplies:~($:"flashlight")`), { fm_supplies: { "~": "flashlight" } })
  // `$` reads the item, so nothing coerces it: `tags` coerces to a list
  // and an item of that list is one string.
  assert.deepEqual(query(`tags:~($:"design")`), { tags: { "~": "design" } })
  assert.deepEqual(query(`supplies:~($:"5")`), { fm_supplies: { "~": 5 } })
  // Outside a `:~` there is no item to name, and inside one there is
  // nothing else to name.
  assert.match(problem(`supplies:($:"flashlight")`), /belongs inside a `:~`/)
  assert.match(problem(`$:"flashlight"`), /belongs inside a `:~`/)
  assert.match(problem(`supplies:~(name:"flashlight")`), /describes one item/)
})

test("the two leaves votive has no operator for parse, and say they are not supported", () => {
  // The grammar is whole, so an author is told what is missing rather
  // than that their filter is malformed
  // (tasks/1-proposed/glob-filters-in-vowel.md).
  assert.match(problem(`supplies:~"flashlight"`), /asks for a substring, which Vowel cannot filter on yet/)
  assert.match(problem(`date:~"2026"`), /asks for a substring/)
  const shape = /asks about an item's own shape, which Vowel cannot filter on yet/
  assert.match(problem(`supplies:~($:(and(name:"flashlight";done:"true")))`), shape)
  assert.match(problem(`supplies:~($:(name:"flashlight"))`), shape)
  assert.match(problem(`supplies:~($:~($:"flashlight"))`), shape)
  assert.match(problem(`prices:~($:.."3")`), shape)
  assert.match(problem(`supplies:~(or($:"a";$:"b"))`), shape)
})

test("`..` is over and under, exclusive", () => {
  assert.deepEqual(query(`price:.."5"`), { fm_price: { "<": 5 } })
  assert.deepEqual(query(`price:"5"..`), { fm_price: { ">": 5 } })
  assert.deepEqual(query(`or(price:"3";price:"3"..)`), { "|": [{ fm_price: 3 }, { fm_price: { ">": 3 } }] })
  // A span is two predicates about one property, so its shape is De
  // Morgan's law, which the test above covers; what matters here is that
  // both ends reach the query.
  assert.deepEqual(query(`and(price:"3"..;price:.."5")`), {
    "!": { "|": [{ "!": { fm_price: { ">": 3 } } }, { "!": { fm_price: { "<": 5 } } }] }
  })
  // A naturally written date is compared as the ISO text the page
  // stored, which is what makes a lexical comparison a chronological one.
  assert.deepEqual(query(`date:.."2025/12/31"`), { date: { "<": "2025-12-31T00:00:00.000Z" } })
  // A span has two ends, so it is two predicates.
  assert.match(problem(`price:"3".."5"`), /range with two ends/)
  // Text does not contain a number.
  assert.match(problem(`price:~.."3"`), /cannot contain a number/)
  // A range binds to SQL, so its value has to be a quantity.
  assert.match(problem(`styles:.."a.css"`), /is not a quantity/)
})

test("`;` separates an operator's predicates, and `,` is accepted too", () => {
  const semicolons = query(`or(a:"1";b:"2";c:"3")`)
  assert.deepEqual(query(`or(a:"1",b:"2",c:"3")`), semicolons)
  // A trailing separator is ignored.
  assert.deepEqual(query(`or(a:"1";)`), { "|": [{ fm_a: 1 }] })
  // A separator, a bracket or a `..` inside a value is part of it.
  assert.deepEqual(query(`list:"a;b"`), { fm_list: "a;b" })
  assert.deepEqual(query(`note:"one(two)"`), { fm_note: "one(two)" })
  assert.deepEqual(query(`range:"3..5"`), { fm_range: "3..5" })
})

test("an operator's name only reads as one in front of its bracket", () => {
  // Votive dropped word operators because `in` collided with a label
  // spelled the same way. These cannot: a property is followed by `:`.
  assert.deepEqual(query(`or:"x"`), { fm_or: "x" })
  assert.deepEqual(query(`and:"x"`), { fm_and: "x" })
  assert.deepEqual(query(`not:"x"`), { fm_not: "x" })
  // `contains` was an operator and is a property's name like any other.
  assert.deepEqual(query(`contains:"x"`), { fm_contains: "x" })
})

test("a filter that isn't one says what is wrong with it", () => {
  assert.match(problem(`color:purple`), /needs quotation marks/)
  assert.match(problem(`color:"purple`), /no closing quotation mark/)
  assert.match(problem(`color "purple"`), /cannot have spaces/)
  assert.match(problem(`xor(color:"a")`), /is not an operator/)
  assert.match(problem(`not(a:"1";b:"2")`), /takes one condition/)
  assert.match(problem(`or()`), /has no condition in it/)
  assert.match(problem(`or(`), /stops before its condition/)
  assert.match(problem(`color:"a")`), /left over at the end/)
  assert.match(problem(`or(a:"1"b:"2")`), /should follow/)
  assert.match(problem(``), /is empty/)
  // A value the property can never hold would quietly match nothing.
  assert.match(problem(`date:"Thursday"`), /expected a date/)
})

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-filter-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-filter-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const warnings = []
  const site = await votive(createConfig(sourceFolder, {
    targetFolder,
    databasePath: path.join(systemFolder, ".votive.db"),
    cacheDirectory: path.join(systemFolder, ".cache"),
    logging: "silent",
    log: (level, message) => { if (level === "warn") warnings.push(message) }
  }))
  const write = async (file, text) => {
    await mkdir(path.dirname(path.join(sourceFolder, file)), { recursive: true })
    await writeFile(path.join(sourceFolder, file), text)
  }
  try {
    for (const [file, text] of Object.entries(files)) await write(file, text)
    await (await site.build()).deferred
    // A card's title is its link, and a card is the only thing on these
    // pages that makes one: `rel=bookmark` names every listed page.
    const titles = async (file) => {
      const html = await readFile(path.join(targetFolder, file), "utf-8")
      return [...html.matchAll(/rel=bookmark>([^<]*)</g)].map(match => match[1])
    }
    await run({ titles, warnings, write, rebuild: async () => { await (await site.build()).deferred } })
  } finally {
    await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const post = (title, frontmatter) => `---\n${frontmatter}\n---\n\n# ${title}\n\nSome words.\n`

const site = {
  "blog/one.md": post("One", "category: posts\ncolor: purple\ntags: [design, type]"),
  "blog/two.md": post("Two", "category: posts\ncolor: orange\ntags: [design]"),
  "blog/three.md": post("Three", "category: notes\ncolor: orange\npriority: 5"),
  "blog/four.md": post("Four", "category: notes")
}

test("a filter narrows a listing", async () => {
  await withSite({
    ...site,
    "equal.md": "# Equal\n\n/blog/*?filter=category:\"posts\"&ordering=alphabetical",
    "negated.md": "# Negated\n\n/blog/*?filter=not(color:\"orange\")&ordering=alphabetical",
    "either.md": "# Either\n\n/blog/*?filter=or(color:\"purple\";priority:\"5\")&ordering=alphabetical",
    "both.md": "# Both\n\n/blog/*?filter=and(category:\"notes\";color:\"orange\")&ordering=alphabetical",
    "held.md": "# Held\n\n/blog/*?filter=tags:~($:\"design\")&ordering=alphabetical",
    "absent.md": "# Absent\n\n/blog/*?filter=color:\"\"&ordering=alphabetical"
  }, async ({ titles, warnings }) => {
    assert.deepEqual(await titles("equal.html"), ["One", "Two"])
    // `not` includes a page with no colour at all, as votive's `!` does.
    assert.deepEqual(await titles("negated.html"), ["Four", "One"])
    assert.deepEqual(await titles("either.html"), ["One", "Three"])
    assert.deepEqual(await titles("both.html"), ["Three"])
    assert.deepEqual(await titles("held.html"), ["One", "Two"])
    assert.deepEqual(await titles("absent.html"), ["Four"])
    assert.deepEqual(warnings, [])
  })
})

test("a number in a filter is a number, as it is in frontmatter", async () => {
  await withSite({
    ...site,
    "numbers.md": "# Numbers\n\n/blog/*?filter=priority:\"5\""
  }, async ({ titles }) => {
    assert.deepEqual(await titles("numbers.html"), ["Three"])
  })
})

test("a filter reads a page's nested properties, its list items and its quantities", async () => {
  await withSite({
    "shop/one.md": post("One", "price: 3\ntags: [camping]\nstock:\n  shelf: A\n  count: 2"),
    "shop/two.md": post("Two", "price: 7\ntags: [camping, winter]\nstock:\n  shelf: B\n  count: 9"),
    // A page whose `stock` is plain text: json_extract throws on text
    // that is not JSON, so every nested filter has to tolerate it.
    "shop/three.md": post("Three", "price: 11\nstock: none"),
    "nested.md": "# Nested\n\n/shop/*?filter=stock:(shelf:\"A\")&ordering=alphabetical",
    "item.md": "# Item\n\n/shop/*?filter=tags:~($:\"camping\")&ordering=alphabetical",
    "under.md": "# Under\n\n/shop/*?filter=price:..\"7\"&ordering=alphabetical",
    "span.md": "# Span\n\n/shop/*?filter=and(price:\"3\"..;price:..\"11\")&ordering=alphabetical",
    "deep.md": "# Deep\n\n/shop/*?filter=stock:(count:\"5\"..)&ordering=alphabetical"
  }, async ({ titles, warnings }) => {
    assert.deepEqual(await titles("nested.html"), ["One"])
    assert.deepEqual(await titles("item.html"), ["One", "Two"])
    assert.deepEqual(await titles("under.html"), ["One"])
    assert.deepEqual(await titles("span.html"), ["Two"])
    assert.deepEqual(await titles("deep.html"), ["Two"])
    assert.deepEqual(warnings, [])
  })
})

test("`tag` and `filter` together are an `and`", async () => {
  await withSite({
    "blog/one.md": post("One", "category: posts") + "\n#design\n",
    "blog/two.md": post("Two", "category: notes") + "\n#design\n",
    "both.md": "# Both\n\n/blog/*?tag=design&filter=category:\"posts\"",
    // `tag` and a filter on `tags` name one label, which is why they are
    // an `&` rather than one merged object.
    "twice.md": "# Twice\n\n/blog/*?tag=design&filter=tags:~($:\"notes\")",
    "tagged.md": "# Tagged\n\n/blog/*?tag=design&ordering=alphabetical"
  }, async ({ titles }) => {
    assert.deepEqual(await titles("both.html"), ["One"])
    assert.deepEqual(await titles("twice.html"), [])
    assert.deepEqual(await titles("tagged.html"), ["One", "Two"])
  })
})

test("a filter that doesn't parse warns, and the listing shows every page", async () => {
  await withSite({
    ...site,
    "broken.md": "# Broken\n\n/blog/*?filter=category:posts&ordering=alphabetical"
  }, async ({ titles, warnings }) => {
    assert.deepEqual(await titles("broken.html"), ["Four", "One", "Three", "Two"])
    assert.equal(warnings.length, 1)
    assert.match(warnings[0], /broken\.md:3:1: filter=category:posts .*needs quotation marks.*shows every page/)
  })
})

test("a filtered listing is rebuilt when a page's value for a filtered property changes", async () => {
  // The filter compiles to SQL, where getByFolder registers a folder
  // dependency per label it names - the reader never touches the
  // property, so nothing else would track it.
  await withSite({
    ...site,
    "equal.md": "# Equal\n\n/blog/*?filter=category:\"posts\"&ordering=alphabetical"
  }, async ({ titles, write, rebuild }) => {
    assert.deepEqual(await titles("equal.html"), ["One", "Two"])
    await write("blog/four.md", post("Four", "category: posts"))
    await rebuild()
    assert.deepEqual(await titles("equal.html"), ["Four", "One", "Two"])
  })
})
