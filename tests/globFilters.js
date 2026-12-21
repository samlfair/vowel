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
 * one condition, a property and a quoted value or an operator wrapping
 * conditions, compiled to the filter votive's `api.targets` takes.
 */

test("a property and a quoted value is one condition", () => {
  assert.deepEqual(parseFilter(`color:"purple"`).query, { fm_color: "purple" })
  // An author's own key is stored `fm_<key>`; a key Vowel reads itself
  // is stored as written, and `tags` is the frontmatter's and the
  // page's hashtags together.
  assert.deepEqual(parseFilter(`title:"Dune"`).query, { title: "Dune" })
  assert.deepEqual(parseFilter(`html_file:"false"`).query, { html_file: false })
  // `status` is a key Vowel reads, but it stores it prefixed.
  assert.deepEqual(parseFilter(`status:"evergreen"`).query, { fm_status: "evergreen" })
})

test("a value is read as frontmatter reads the same text", () => {
  // The same YAML parser, so the quotation marks are the filter's own
  // delimiters and not YAML's.
  assert.deepEqual(parseFilter(`priority:"5"`).query, { fm_priority: 5 })
  assert.deepEqual(parseFilter(`draft:"true"`).query, { fm_draft: true })
  assert.deepEqual(parseFilter(`price:"$"`).query, { fm_price: "$" })
  // Then the key's own shape, so a filter holds what the page stored:
  // `date` is normalized to ISO and a path is resolved and lowercased,
  // against the page's folder, the way a frontmatter path is.
  assert.deepEqual(parseFilter(`date:"2026-03-04"`).query, { date: "2026-03-04T00:00:00.000Z" })
  assert.deepEqual(parseFilter(`image:"./Pic.jpg"`, "blog").query, { image: "/blog/pic.jpg" })
  assert.deepEqual(parseFilter(`image:"~/pic.jpg"`, "blog").query, { image: "/pic.jpg" })
  // An empty value is YAML's null, which votive reads as "absent".
  assert.deepEqual(parseFilter(`color:""`).query, { fm_color: null })
})

test("an operator wraps conditions, not values", () => {
  assert.deepEqual(parseFilter(`not(color:"purple")`).query, { "!": { fm_color: "purple" } })
  assert.deepEqual(parseFilter(`or(a:"1";b:"2")`).query, { "|": [{ fm_a: 1 }, { fm_b: 2 }] })
  assert.deepEqual(parseFilter(`contains(tags:"design")`).query, { tags: { "~": ["design"] } })
  // Votive has no `and`: a plain object ANDs its keys.
  assert.deepEqual(parseFilter(`and(a:"1";b:"2")`).query, { fm_a: 1, fm_b: 2 })
  // Operators nest.
  assert.deepEqual(
    parseFilter(`not(or(color:"purple";color:"orange"))`).query,
    { "!": { "|": [{ fm_color: "purple" }, { fm_color: "orange" }] } }
  )
})

test("two conditions on one property are De Morgan's law", () => {
  // One object has one `tags` key, so `and` cannot merge them: `a AND b`
  // is `NOT(NOT a OR NOT b)`, which every leaf being an EXISTS makes
  // exact.
  assert.deepEqual(parseFilter(`and(contains(tags:"a");contains(tags:"b"))`).query, {
    "!": { "|": [{ "!": { tags: { "~": ["a"] } } }, { "!": { tags: { "~": ["b"] } } }] }
  })
  assert.deepEqual(allOf([{ a: 1 }, { b: 2 }]), { a: 1, b: 2 })
  assert.deepEqual(allOf([{ a: 1 }, { a: 2 }]), { "!": { "|": [{ "!": { a: 1 } }, { "!": { a: 2 } }] } })
})

test("`;` separates an operator's conditions, and `,` is accepted too", () => {
  const semicolons = parseFilter(`or(a:"1";b:"2";c:"3")`).query
  assert.deepEqual(parseFilter(`or(a:"1",b:"2",c:"3")`).query, semicolons)
  // A trailing separator is ignored.
  assert.deepEqual(parseFilter(`or(a:"1";)`).query, { "|": [{ fm_a: 1 }] })
  // A separator inside a value is part of it.
  assert.deepEqual(parseFilter(`list:"a;b"`).query, { fm_list: "a;b" })
  assert.deepEqual(parseFilter(`note:"one(two)"`).query, { fm_note: "one(two)" })
})

test("an operator's name only reads as one in front of its parenthesis", () => {
  // Votive dropped word operators because `in` collided with a label
  // spelled the same way. These cannot: a property is followed by `:`.
  assert.deepEqual(parseFilter(`or:"x"`).query, { fm_or: "x" })
  assert.deepEqual(parseFilter(`contains:"x"`).query, { fm_contains: "x" })
  assert.deepEqual(parseFilter(`not:"x"`).query, { fm_not: "x" })
})

test("a filter that isn't one says what is wrong with it", () => {
  const problem = (text) => parseFilter(text).problem
  assert.match(problem(`color:purple`), /needs quotation marks/)
  assert.match(problem(`color:"purple`), /no closing quotation mark/)
  assert.match(problem(`color "purple"`), /cannot have spaces/)
  assert.match(problem(`xor(color:"a")`), /is not an operator/)
  assert.match(problem(`not(a:"1";b:"2")`), /takes one condition/)
  assert.match(problem(`contains(or(a:"1";b:"2"))`), /takes a property and a value/)
  assert.match(problem(`or()`), /has no condition in it/)
  assert.match(problem(`or(`), /stops before its condition/)
  assert.match(problem(`color:"a")`), /left over at the end/)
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
    "held.md": "# Held\n\n/blog/*?filter=contains(tags:\"design\")&ordering=alphabetical",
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

test("`tag` and `filter` together are an `and`", async () => {
  await withSite({
    "blog/one.md": post("One", "category: posts") + "\n#design\n",
    "blog/two.md": post("Two", "category: notes") + "\n#design\n",
    "both.md": "# Both\n\n/blog/*?tag=design&filter=category:\"posts\"",
    "tagged.md": "# Tagged\n\n/blog/*?tag=design&ordering=alphabetical"
  }, async ({ titles }) => {
    assert.deepEqual(await titles("both.html"), ["One"])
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
