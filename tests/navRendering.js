import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, mkdir } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A nav renders only when it has more than one link (per Sam): the
 * header nav, the aside, the breadcrumb trail and the table of contents.
 * One that would have fewer is left out of the page, not hidden with CSS.
 * Social links are exempt.
 */

async function withSite(files, run) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-navs-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-navs-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  let site
  try {
    for (const [rel, body] of Object.entries(files)) {
      const full = path.join(sourceFolder, rel)
      await mkdir(path.dirname(full), { recursive: true })
      await writeFile(full, body)
    }
    site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      logging: "silent"
    }))
    await (await site.build()).deferred
    await run((file) => readFile(path.join(targetFolder, ...file.split("/")), "utf-8"))
  } finally {
    if (site) await site.close()
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const header = (html) => html.match(/<header>[\s\S]*?<\/header>/)[0]

test("the breadcrumb trail renders from two crumbs: not on the homepage, which has only its own", async () => {
  await withSite({ "home.md": "# Home\n", "about.md": "# About\n" }, async (page) => {
    assert.doesNotMatch(await page("index.html"), /aria-label=Breadcrumbs/)
    assert.match(await page("about.html"), /<nav aria-label=Breadcrumbs><a href=\/>Home<\/a><a href=\/about aria-current=page>About<\/a><\/nav>/)
  })
})

test("the table of contents renders from two entries, at any depth", async () => {
  await withSite({
    "home.md": "# Home\n",
    "none.md": "# None\n\nJust text.\n",
    "one.md": "# One\n\n## Only\n\nText.\n",
    "two.md": "# Two\n\n## First\n\n## Second\n",
    "nested.md": "# Nested\n\n## Parent\n\n### Child\n"
  }, async (page) => {
    assert.doesNotMatch(await page("none.html"), /aria-label=Contents/)
    assert.doesNotMatch(await page("one.html"), /aria-label=Contents/)
    assert.match(await page("two.html"), /<nav aria-label=Contents>/)
    assert.match(await page("nested.html"), /<nav aria-label=Contents>/, "one heading with a subheading is two entries")
  })
})

test("the header nav starts with the home page, and renders from two entries like the aside", async () => {
  await withSite({ "home.md": "# Home\n", "about.md": "# About\n" }, async (page) => {
    const home = await page("index.html")
    assert.match(header(home), /<nav aria-label=Local id=nav-local popover><button type=button popovertarget=nav-local popovertargetaction=hide>Close local navigation<\/button><ul><li class=page_home><a href=\/ aria-current=page>Home<\/a><li class=page_about><a href=\/about>About<\/a><\/ul><\/nav>/, "a site's second page makes a menu of two")
    assert.match(header(await page("about.html")), /<li class=page_home><a href=\/>Home<\/a><li class=page_about><a href=\/about aria-current=page>About<\/a>/, "home is not marked as an ancestor")
    assert.match(home, /<aside><nav aria-label=Global id=nav-global popover>/, "the aside lists Home and About")
  })
  await withSite({ "home.md": "# Home\n" }, async (page) => {
    const home = await page("index.html")
    assert.doesNotMatch(home, /<aside>/, "an aside of the homepage alone is no aside")
    assert.doesNotMatch(header(home), /aria-label=Local/, "nor is a menu of the homepage alone")
  })
  await withSite({ "home.md": "---\nlocal_nav_item: false\n---\n# Home\n", "about.md": "# About\n", "contact.md": "# Contact\n" }, async (page) => {
    assert.match(header(await page("index.html")), /<nav aria-label=Local id=nav-local popover><button type=button popovertarget=nav-local popovertargetaction=hide>Close local navigation<\/button><ul><li class=page_about><a href=\/about>About<\/a><li class=page_contact><a href=\/contact>Contact<\/a><\/ul><\/nav>/, "local_nav_item: false takes the home page out")
  })
})

test("social links render with a single link: one is still a rel=me verification", async () => {
  await withSite({
    "settings.md": "---\nsocial_links:\n  - label: Mastodon\n    url: https://example.social/@me\n---\n",
    "home.md": "# Home\n"
  }, async (page) => {
    assert.match(header(await page("index.html")), /<nav aria-label=Local id=nav-local popover><button[^>]*>Close local navigation<\/button><ul aria-label="Social links">/, "the local nav is there for the social links alone")
  })
})

test("local_nav_item: false leaves a page out of the header nav; global_nav_item: false out of the aside", async () => {
  await withSite({
    "home.md": "# Home\n",
    "about.md": "# About\n",
    "contact.md": "# Contact\n",
    "colophon.md": "---\nlocal_nav_item: false\n---\n# Colophon\n",
    "legal.md": "---\nglobal_nav_item: false\n---\n# Legal\n"
  }, async (page) => {
    const home = await page("index.html")
    assert.doesNotMatch(header(home), /Colophon/, "local_nav_item: false")
    assert.match(header(home), /href=\/legal>Legal/, "only the aside drops legal")
    const aside = home.match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.doesNotMatch(aside, /Legal/, "global_nav_item: false")
    assert.match(aside, /Colophon/, "only the header nav drops colophon")
  })
})

test("both navs mark the current page aria-current=page and the folders above it aria-current=true, never the home page", async () => {
  await withSite({
    "home.md": "# Home\n",
    "about.md": "# About\n",
    "blog.md": "# Blog\n",
    "blog/guide.md": "# Guide\n",
    "blog/tips.md": "# Tips\n"
  }, async (page) => {
    const guide = await page("blog/guide.html")
    const aside = guide.match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.match(aside, /<a href=\/blog\/guide\.html aria-current=page>Guide<\/a>/, "the aside, which links files")
    assert.match(aside, /<a href=\/blog\.html aria-current=true>Blog<\/a>/)
    assert.match(aside, /<a href=\/blog\/tips\.html>Tips<\/a>/, "a sibling is not current")
    assert.match(aside, /<a href=\/>Home<\/a>/, "every page is below the home page, so it isn't marked")
    assert.match(header(guide), /<a href=\/blog aria-current=true>Blog<\/a>/, "the header nav, which links pretty urls")
    assert.match(header(guide), /<a href=\/blog\/guide aria-current=page>Guide<\/a>/)
    assert.match(await page("index.html"), /<a href=\/ aria-current=page>Home<\/a>/, "the home page is current on itself")
  })
})

test("a nav's <li> carries its page's page class and a <ul> its folder's class, in both navs; the top list has none", async () => {
  await withSite({
    "home.md": "# Home\n",
    "about.md": "# About\n",
    "blog.md": "# Blog\n",
    "blog/guide.md": "# Guide\n",
    "blog/tips.md": "# Tips\n"
  }, async (page) => {
    const guide = await page("blog/guide.html")
    const aside = guide.match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.match(aside, /<nav aria-label=Global id=nav-global popover><button type=button popovertarget=nav-global popovertargetaction=hide>Close global navigation<\/button><ul><li class=page_home>/, "the top list has no class")
    assert.match(aside, /<li class=page_blog><a href=\/blog\.html aria-current=true>Blog<\/a><details open><summary aria-label=Blog><\/summary><ul class=folder_blog><li class=page_blog_guide>/)
    assert.match(header(guide), /<ul class=folder_blog><li class=page_blog_guide><a href=\/blog\/guide aria-current=page>Guide<\/a>/)
  })
})

test("a folder of hidden pages still gets the header nav and the project's stylesheet", async () => {
  await withSite({
    "home.md": "# Home\n",
    "about.md": "# About\n",
    "styles.css": "body { color: red }\n",
    "notes.md": "---\nstatus: hidden\n---\n# Notes\n",
    "notes/first.md": "---\nstatus: hidden\n---\n# First\n"
  }, async (page) => {
    const index = await page("notes.html")
    const child = await page("notes/first.html")
    assert.match(header(index), /<a href=\/about>About<\/a>/)
    assert.match(header(child), /<a href=\/about>About<\/a>/, "the child of a hidden folder has the root's nav")
    assert.match(child, /href=\/styles\.css/, "and the project's stylesheet")
    assert.doesNotMatch(header(child), /First|Notes/, "hidden pages are still listed nowhere")
  })
})

test("the footer's shoutout: on by default; shoutout: false in a settings.md for its folder, in a page for that page, and a page's true wins", async () => {
  await withSite({
    "home.md": "# Home\n",
    "plain.md": "# Plain\n",
    "quiet.md": "---\nshoutout: false\n---\n# Quiet\n",
    "docs/settings.md": "---\nshoutout: false\n---\n",
    "docs/guide.md": "# Guide\n",
    "docs/loud.md": "---\nshoutout: true\n---\n# Loud\n"
  }, async (page) => {
    const footer = async (file) => (await page(file)).match(/<footer>[\s\S]*?<\/footer>/)[0]
    assert.match(await footer("plain.html"), /<section id=shoutout>Made with /)
    assert.doesNotMatch(await footer("quiet.html"), /shoutout/, "a page's own")
    assert.match(await footer("quiet.html"), /<section id=copyright>/, "the rest of the footer stays")
    assert.doesNotMatch(await footer("docs/guide.html"), /shoutout/, "a folder's settings.md")
    assert.match(await footer("docs/loud.html"), /<section id=shoutout>/, "a page's true over its folder's false")
    assert.doesNotMatch(await page("quiet.html"), /<dl class=fm_shoutout>/, "an instruction, not a property shown on the page")
  })
})

test("the local nav is a popover, opened by a Local navigation button just before it, and neither is there without the nav", async () => {
  await withSite({ "home.md": "# Home\n", "about.md": "# About\n" }, async (page) => {
    assert.match(header(await page("index.html")), /<button type=button popovertarget=nav-local>Local navigation<\/button><nav aria-label=Local id=nav-local popover>/)
  })
  await withSite({ "home.md": "# Home\n" }, async (page) => {
    assert.doesNotMatch(header(await page("index.html")), /<button|popovertarget/, "no nav, no button")
  })
})

test("the aside's nav is a popover with its own close button; the folders above the page are open and the others closed", async () => {
  await withSite({
    "home.md": "# Home\n",
    "blog.md": "# Blog\n",
    "blog/travel.md": "# Travel\n",
    "blog/travel/hello.md": "# Hello\n",
    "blog/travel/bye.md": "# Bye\n",
    "shop.md": "# Shop\n",
    "shop/hats.md": "# Hats\n"
  }, async (page) => {
    const aside = (await page("blog/travel/hello.html")).match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.match(aside, /<nav aria-label=Global id=nav-global popover><button type=button popovertarget=nav-global popovertargetaction=hide>Close global navigation<\/button>/, "a popover, closed until its button opens it")
    assert.match(aside, /aria-current=true>Blog<\/a><details open><summary aria-label=Blog><\/summary>/)
    assert.match(aside, /aria-current=true>Travel<\/a><details open><summary aria-label=Travel><\/summary>/)
    assert.match(aside, />Shop<\/a><details><summary aria-label=Shop><\/summary>/, "another section stays closed")

    const blog = (await page("blog.html")).match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.match(blog, /aria-current=page>Blog<\/a><details open>/, "a folder's own page opens its pages")
    assert.match(blog, />Travel<\/a><details><summary/, "but not the folders below it")

    const home = (await page("index.html")).match(/<aside>[\s\S]*?<\/aside>/)[0]
    assert.doesNotMatch(home, /<details open>/, "the home page opens nothing")
  })
})
