import { test } from "node:test"
import assert from "node:assert"
import { fromMarkdown } from "mdast-util-from-markdown"
import { frontmatter } from "micromark-extension-frontmatter"
import { frontmatterFromMarkdown } from "mdast-util-frontmatter"
import { toString as mdastToString } from "mdast-util-to-string"
import path from "node:path"

import getMetadata, { normalizeHeadingLevels, findTitleNode, imageFromPage } from "../plugins/markdown/metadata.js"

/** @param {string} source */
function parse(source) {
  return fromMarkdown(source, {
    extensions: [frontmatter()],
    mdastExtensions: [frontmatterFromMarkdown()]
  })
}

/**
 * Runs the markdown plugin's two tree passes in the order readFile does.
 * @param {string} source
 */
function read(source) {
  const tree = parse(source)
  normalizeHeadingLevels(tree)
  const metadata = getMetadata(tree, "post.md", "post.html")
  const blocks = tree.children.map(child => `${child.type}:${mdastToString(child).slice(0, 24)}`)
  return { metadata, blocks, tree }
}

test("a leading # is the title and is hoisted out of the content", () => {
  const { metadata, blocks } = read("# The Title\n\nBody text.\n")
  assert.equal(metadata.title, "The Title")
  assert.deepEqual(blocks, ["paragraph:Body text."])
})

test("a # that is not in first position is demoted to h2 and stays put", () => {
  const { metadata, tree } = read("Body text.\n\n# Not The Title\n")
  const headings = tree.children.filter(child => child.type === "heading")
  assert.equal(headings.length, 1)
  assert.equal(headings[0].depth, 2)
  // Falls back to the filename, not the heading.
  assert.equal(metadata.title, "Post")
})

test("demoting a # demotes every heading but the title, so the outline keeps its shape", () => {
  const depths = (markdown) => {
    const tree = parse(markdown)
    normalizeHeadingLevels(tree)
    const found = []
    const walk = (node) => node.type === "heading" ? found.push(node.depth) : node.children?.forEach(walk)
    walk(tree)
    return found
  }
  assert.deepEqual(depths("# Title\n\n# Section\n\n## Sub\n\n###### Six\n"), [1, 2, 3, 6], "the title stays, an h6 stays")
  assert.deepEqual(depths("Body.\n\n# Section\n\n## Sub\n\n### Deeper\n"), [2, 3, 4], "no title: every heading moves")
  assert.deepEqual(depths("# Title\n\n## Section\n\n### Sub\n"), [1, 2, 3], "no stray h1: nothing moves")
  assert.deepEqual(depths("# Title\n\n## Section\n\n> # Quoted\n\n- ## In a list\n"), [1, 3, 2, 3], "a # in a blockquote counts, and a list's heading moves with it")
})

test("frontmatter still counts as first position for the title", () => {
  const { metadata, blocks } = read("---\nlayout: page\n---\n\n# The Title\n\nBody.\n")
  assert.equal(metadata.title, "The Title")
  assert.equal(metadata.fm_layout, "page")
  assert.ok(!blocks.some(block => block.startsWith("heading")))
})

test("a leading date is recorded but left where the author put it", () => {
  const { metadata, tree } = read("2026-01-15\n\nBody text.\n")
  assert.equal(new Date(metadata.date).getUTCFullYear(), 2026)
  assert.equal(tree.children.length, 2)
  assert.equal(tree.children[0].type, "paragraph")
})

test("a recognized date is marked up as a time element", () => {
  const { tree } = read("2026-01-15\n\nBody text.\n")
  const [child] = tree.children[0].children
  assert.equal(child.type, "time")
  assert.equal(child.datetime, new Date("2026-01-15").toISOString())
  assert.equal(mdastToString(tree.children[0]), "2026-01-15")
})

test("a date after the title is still recorded", () => {
  // Regression: the old scan spliced the tree while looping over it, so a
  // date written below the heading was neither recorded nor left alone.
  const { metadata, tree } = read("# The Title\n\n2026-01-15\n\nBody text.\n")
  assert.equal(new Date(metadata.date).getUTCFullYear(), 2026)
  assert.equal(tree.children.length, 2)
})

test("hoisting the title takes nothing else with it", () => {
  // The old splice removed every node before the heading as collateral,
  // frontmatter included.
  const { metadata, blocks } = read("---\nlayout: page\n---\n\n# The Title\n\n2026-01-15\n\nBody.\n")
  assert.equal(metadata.title, "The Title")
  assert.deepEqual(blocks, ["yaml:layout: page", "paragraph:2026-01-15", "paragraph:Body."])
})

test("a heading below recognized data is not the title", () => {
  // "First element" is read literally: only frontmatter may precede the
  // title. A date above it means the heading is an ordinary h2.
  const { metadata, tree } = read("2026-01-15\n\n# Not The Title\n\nBody.\n")
  const [heading] = tree.children.filter(child => child.type === "heading")
  assert.equal(heading.depth, 2)
  assert.equal(metadata.title, "Post")
})

test("the scan stops at the first block that is not recognizable data", () => {
  const { metadata } = read("Body text first.\n\n2026-01-15\n")
  assert.equal(metadata.date, undefined)
  assert.equal(metadata.description, "Body text first.")
})

test("frontmatter keys are recorded so derived values are not mistaken for declared ones", () => {
  const { metadata } = read("---\ntitle: FM\n---\n\nBody.\n")
  // selectMetadata sets breadcrumb from the file's name, not the title;
  // it was never declared.
  assert.deepEqual(metadata.frontmatter_keys, ["title"])
  assert.equal(metadata.breadcrumb, "Post")
})

test("findTitleNode ignores a heading that is not first", () => {
  assert.equal(findTitleNode(parse("Body.\n\n# Later\n")), null)
  assert.ok(findTitleNode(parse("# First\n\nBody.\n")))
})

test("a page's date is declared as a date: the value is unchanged and target.types says so", async () => {
  const { mkdtemp, writeFile, rm } = await import("node:fs/promises")
  const { tmpdir } = await import("node:os")
  const path = await import("node:path")
  const { default: votive } = await import("votive")
  const { createConfig } = await import("../config.js")
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-types-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-types-sys-"))
  let site
  try {
    await writeFile(path.join(sourceFolder, "post.md"), "---\ndate: March 4, 2026\n---\n# Post\n")
    site = await votive(createConfig(sourceFolder, {
      targetFolder: path.join(systemFolder, "output"),
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    const target = site.database.target.get("post.html")
    assert.equal(target.metadata.date, "2026-03-04T00:00:00.000Z")
    assert.equal(target.types.date, "date")
    assert.equal(target.types.fm_date, "date")
    assert.equal(target.types.title, "text")
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
})

test("a page with no other date takes the one its path spells", () => {
  const tree = parse("Wednesday\n")
  const metadata = getMetadata(tree, path.join("journal", "2024", "april", "1.md"), path.join("journal", "2024", "april", "1.html"))
  assert.equal(metadata.inferred_date, "2024-04-01T00:00:00.000Z")
  assert.equal(metadata.date, "2024-04-01T00:00:00.000Z")
})

test("a date in the frontmatter or the body wins over the path's", () => {
  const sourcePath = path.join("journal", "2024", "april", "1.md")
  const targetPath = path.join("journal", "2024", "april", "1.html")
  const fromFrontmatter = getMetadata(parse("---\ndate: 2020-05-06\n---\n\nText.\n"), sourcePath, targetPath)
  assert.equal(fromFrontmatter.date, "2020-05-06T00:00:00.000Z")
  assert.equal(fromFrontmatter.inferred_date, undefined)
  const fromBody = getMetadata(parse("2021-07-08\n\nText.\n"), sourcePath, targetPath)
  assert.equal(fromBody.date, "2021-07-08T00:00:00.000Z")
})

test("a secret folder's salt is not read as part of a path date", () => {
  const tree = parse("Text.\n")
  const metadata = getMetadata(tree, path.join("journal", "2024##0412", "04", "12.md"), null)
  assert.equal(metadata.inferred_date, "2024-04-12T00:00:00.000Z")
})

test("one paragraph and then a rule: the paragraph is the description, marked where it is", () => {
  const { metadata, tree } = read("# Title\n\nMay 28, 2026\n\nThe description.\n\n---\n\nThe body begins.\n")
  assert.equal(metadata.description, "The description.")
  assert.equal(metadata.inferred_description, undefined)
  const paragraph = tree.children.find(child => child.type === "paragraph" && mdastToString(child) === "The description.")
  assert.equal(paragraph.data.hProperties.itemprop, "description")
  assert.ok(tree.children.some(child => child.type === "thematicBreak"), "the rule stays")
})

test("without a rule, the first paragraph is the description, as before", () => {
  const { metadata, tree } = read("# Title\n\nThe first paragraph.\n\nThe second.\n")
  assert.equal(metadata.description, "The first paragraph.")
  assert.equal(tree.children.find(child => child.type === "paragraph").data?.hProperties?.itemprop, undefined)
})

test("two paragraphs before the rule: the first is the description, inferred as before, and unmarked", () => {
  const { metadata, tree } = read("# Title\n\nOne.\n\nTwo.\n\n---\n")
  assert.equal(metadata.description, "One.")
  assert.equal(metadata.declared_description, undefined)
  assert.ok(tree.children.every(child => child.data?.hProperties?.itemprop === undefined))
})

test("a paragraph above a rule outranks a slogan; frontmatter's description outranks both, and the paragraph isn't marked", () => {
  const slogan = read("---\nslogan: A slogan\n---\n# Title\n\nThe description.\n\n---\n")
  assert.equal(slogan.metadata.description, "The description.")
  const declared = read("---\ndescription: From frontmatter\n---\n# Title\n\nA paragraph.\n\n---\n")
  assert.equal(declared.metadata.description, "From frontmatter")
  const paragraph = declared.tree.children.find(child => child.type === "paragraph")
  assert.equal(paragraph.data?.hProperties?.itemprop, undefined)
})

test("data may stand between a description and its rule: a paragraph, an image and a rule is the image, a paragraph and a rule", () => {
  const marks = (tree) => tree.children.filter(child => child.data?.hProperties?.dataMetadata).map(child => child.data.hProperties.dataMetadata)
  const before = read("# Title\n\nThe description.\n\n![Alt](/pic.jpg)\n\n---\n\nBody.\n")
  assert.equal(before.metadata.declared_description, "The description.")
  assert.equal(before.metadata.image, "/pic.jpg")
  assert.deepEqual(marks(before.tree), ["description", "image", "end"])
  const dated = read("# Title\n\nThe description.\n\nMay 28, 2026\n\n![Alt](/pic.jpg)\n\n---\n")
  assert.equal(dated.metadata.date, "2026-05-28T00:00:00.000Z")
  assert.deepEqual(marks(dated.tree), ["description", "date", "image", "end"])
  const unended = read("# Title\n\nA paragraph.\n\n![Alt](/pic.jpg)\n\nBody.\n")
  assert.equal(unended.metadata.image, undefined, "without the rule, the paragraph begins the content")
  assert.deepEqual(marks(unended.tree), [])
  const second = read("# Title\n\nA paragraph.\n\n![A](/a.jpg)\n\n![B](/b.jpg)\n\n---\n")
  assert.equal(second.metadata.declared_description, undefined, "a second image is content, so it isn't only data before the rule")
})

test("text then --- on the next line is a heading, not a description and a rule", () => {
  const { metadata, tree } = read("# Title\n\nNot a description\n---\n\nBody.\n")
  assert.equal(metadata.declared_description, undefined)
  assert.ok(tree.children.some(child => child.type === "heading" && child.depth === 2))
})

test("a property the frontmatter declares is filled: its line in the text is content, and the scan stops there", () => {
  const dated = read("---\ndate: 2020-01-01\n---\n# Title\n\nMay 28, 2026\n\nA paragraph.\n\n---\n")
  assert.equal(dated.metadata.date, "2020-01-01T00:00:00.000Z")
  assert.equal(dated.metadata.inferred_date, undefined)
  assert.equal(dated.metadata.declared_description, undefined, "the scan stopped at the date line")
  assert.ok(dated.tree.children.every(child => !child.data?.hProperties?.dataMetadata), "nothing is natural metadata")

  const pictured = read("---\nimage: /cover.jpg\n---\n# Title\n\n![Alt](other.jpg)\n\nMay 28, 2026\n")
  assert.equal(pictured.metadata.inferred_image, undefined)
  assert.equal(pictured.metadata.inferred_date, undefined, "the scan stopped at the image")
})

test("a second date line is content: the property is already filled", () => {
  const { metadata, tree } = read("# Title\n\nMay 28, 2026\n\nJune 1, 2026\n")
  assert.equal(metadata.date, "2026-05-28T00:00:00.000Z")
  const marked = tree.children.filter(child => child.data?.hProperties?.dataMetadata).map(child => child.data.hProperties.dataMetadata)
  assert.deepEqual(marked, ["date"])
})

test("natural metadata is marked for the html plugin to lift out: date, image, description, and the rule that ended it", () => {
  const { tree } = read("# Title\n\nMay 28, 2026\n\n![Alt](pic.jpg)\n\nThe description.\n\n---\n\nBody.\n")
  const marked = tree.children.filter(child => child.data?.hProperties?.dataMetadata).map(child => child.data.hProperties.dataMetadata)
  assert.deepEqual(marked, ["date", "image", "description", "end"])
})

test("an HTML comment is never metadata: it is skipped, stays in the page, and its text is left out", () => {
  const leading = read("<!-- a note to self -->\n\n# Title\n\n<!-- another -->\n\nMay 28, 2026\n\nThe first paragraph.\n")
  assert.equal(leading.metadata.title, "Title", "a comment above the # doesn't stop it being the title")
  assert.equal(leading.metadata.date, "2026-05-28T00:00:00.000Z", "nor the date line after it")
  assert.equal(leading.metadata.description, "The first paragraph.")
  assert.deepEqual(leading.tree.children.filter(child => child.type === "html").map(child => child.value), ["<!-- a note to self -->", "<!-- another -->"], "both comments stay in the page")

  const inline = read("# Title <!-- draft -->\n\nA sentence <!-- todo: cite --> that goes on.\n")
  assert.equal(inline.metadata.title, "Title")
  assert.equal(inline.metadata.description, "A sentence that goes on.")

  const declared = read("# Title\n\nThe description.\n\n<!-- end of the summary -->\n\n---\n\nBody.\n")
  assert.equal(declared.metadata.declared_description, "The description.", "a comment between the paragraph and its rule doesn't break the pair")
})

test("an image in the text is stored from the root, as the browser resolves it from the page", () => {
  const image = (url, targetPath) => getMetadata(parse(`# Post\n\n![A](${url})\n\nBody.\n`), "x.md", targetPath).image
  assert.equal(image("pic.jpg", "blog/post.html"), "/blog/pic.jpg")
  assert.equal(image("./pic.jpg", "blog/post.html"), "/blog/pic.jpg")
  assert.equal(image("../pic.jpg", "blog/post.html"), "/pic.jpg")
  assert.equal(image("/pic.jpg", "blog/post.html"), "/pic.jpg")
  assert.equal(image("pic.jpg", "post.html"), "/pic.jpg")
  assert.equal(image("https://example.com/pic.jpg", "blog/post.html"), "https://example.com/pic.jpg")
})

test("imageFromPage decodes, drops a query, and keeps a secret segment's ##", () => {
  assert.equal(imageFromPage("my%20pic.jpg?v=2", path.join("blog", "travel")), "/blog/travel/my pic.jpg")
  assert.equal(imageFromPage("./a##b/pic.jpg", "blog"), "/blog/a##b/pic.jpg")
  assert.equal(imageFromPage("//cdn.example.com/pic.jpg", "blog"), "//cdn.example.com/pic.jpg")
})

test("an image with its caption after it on the line is the page's image, and the scan goes on past it", () => {
  const { metadata, tree } = read("# Title\n\n![Alt](pic.jpg) The *caption*.\n\nMay 28, 2026\n\nThe description.\n")
  assert.equal(metadata.inferred_image, "/pic.jpg")
  assert.equal(metadata.inferred_alt_text, "Alt")
  assert.equal(metadata.inferred_date, "2026-05-28T00:00:00.000Z", "the date after it is still metadata")
  assert.equal(metadata.inferred_description, "The description.", "the caption is not the description")
  const marked = tree.children.find(child => child.type === "paragraph" && child.children[0].type === "image")
  assert.equal(marked.data?.hProperties?.dataMetadata, "image")
})

test("only a paragraph is the inferred description: the content's first one, past any other block", () => {
  const openings = {
    code: "```js\nconst a = 1\n```",
    list: "- one\n- two",
    quote: "> quoted",
    alert: "> [!NOTE]\n> Careful.",
    heading: "## Section",
    html: "<div>raw</div>",
    comment: "<!-- a note -->",
    listing: "/blog/*"
  }
  for (const [name, opening] of Object.entries(openings)) {
    const { metadata } = read(`# Title\n\n${opening}\n\nThe real text.\n`)
    assert.equal(metadata.inferred_description, "The real text.", name)
  }
  assert.equal(read("# Title\n\n```\nx\n```\n").metadata.inferred_description, undefined, "a page with no paragraph has none")
})
