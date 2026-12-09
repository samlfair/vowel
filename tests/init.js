import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm, readdir } from "node:fs/promises"
import { readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { siteFiles, writeSite, initProblem, hasInitAnswers, defaultsNotes, nameFromFolder, stylesTemplate } from "../cli.js"
import { parseFrontmatter, coerce } from "../plugins/markdown/frontmatter.js"

/**
 * `vowel init` (bin.js, cli.js): the wizard's questions as flags, so an
 * agent can set up a site in one command, without a terminal.
 */

const run = promisify(execFile)
const bin = path.join(import.meta.dirname, "..", "bin.js")

async function withFolder(run) {
  const folder = await mkdtemp(path.join(tmpdir(), "vowel-init-"))
  try {
    await run(folder)
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
}

/** `vowel init` with these arguments in `folder`: its exit code and output. */
const init = (folder, args) => run(process.execPath, [bin, "init", ...args], { cwd: folder, timeout: 10000 })
  .then(({ stdout, stderr }) => ({ code: 0, stdout, stderr }), error => ({ code: error.code, stdout: error.stdout, stderr: error.stderr }))

test("siteFiles: the answers as settings.md and home.md, quoted where YAML needs it", () => {
  assert.deepEqual(siteFiles({ name: "Sam: notes", theme: "Blog", domain: "https://Example.com/", author: "Sam", slogan: "Notes on type" }), [
    { path: "settings.md", text: "---\nname: \"Sam: notes\"\ntheme: blog\ndomain: example.com\nauthor: Sam\nsocial_links:\n  - label: Bluesky\n    url: https://bsky.app/profile/vowel.cc\n    icon: icons/bluesky.svg\n  - label: GitHub\n    url: https://github.com/samlfair/vowel\n    icon: icons/github.svg\n---\n" },
    { path: "home.md", text: "---\nslogan: Notes on type\n---\n# Home\n\nWelcome home!\n" },
    { path: "about.md", text: "# About\n\nWhat this site is, and who makes it.\n" }
  ])
  assert.equal(siteFiles({ name: 2024, domain: "x.com", author: "A" })[0].text, "---\nname: \"2024\"\ntheme: blog\ndomain: x.com\nauthor: A\nsocial_links:\n  - label: Bluesky\n    url: https://bsky.app/profile/vowel.cc\n    icon: icons/bluesky.svg\n  - label: GitHub\n    url: https://github.com/samlfair/vowel\n    icon: icons/github.svg\n---\n", "a number from the command line stays text")
  assert.equal(siteFiles({ theme: false, domain: "x.com", author: "A" })[0].text, "---\nname: Site Name\ndomain: x.com\nauthor: A\nsocial_links:\n  - label: Bluesky\n    url: https://bsky.app/profile/vowel.cc\n    icon: icons/bluesky.svg\n  - label: GitHub\n    url: https://github.com/samlfair/vowel\n    icon: icons/github.svg\n---\n", "the wizard's None writes no theme")
})

test("siteFiles: what wasn't answered gets a default, and an empty key to fill in", () => {
  const settings = "---\nname: Site Name\ntheme: blog\ndomain: # like example.com, for the feed, the sitemap and llms.txt\nauthor: # your name, for the feed\nsocial_links:\n  - label: Bluesky\n    url: https://bsky.app/profile/vowel.cc\n    icon: icons/bluesky.svg\n  - label: GitHub\n    url: https://github.com/samlfair/vowel\n    icon: icons/github.svg\n---\n"
  assert.deepEqual(siteFiles({ home: false }), [{ path: "settings.md", text: settings }])
  assert.equal(siteFiles({ name: "  ", domain: "", author: "" })[0].text, settings, "an empty answer is no answer")

  // The empty keys are YAML's null: read without an error, and kept as null.
  const errors = []
  const tree = { children: [] }
  const node = { type: "yaml", value: settings.split("---\n")[1] }
  const read = parseFrontmatter(tree, node, "settings.md", message => errors.push(message))
  const values = coerce(read.values, "settings.md", "", message => errors.push(message))
  assert.deepEqual(values, { name: "Site Name", theme: "blog", domain: null, author: null, social_links: [{ label: "Bluesky", url: "https://bsky.app/profile/vowel.cc", icon: "/icons/bluesky.svg" }, { label: "GitHub", url: "https://github.com/samlfair/vowel", icon: "/icons/github.svg" }] })
  assert.deepEqual(errors, [])
})

test("defaultsNotes: the placeholder name and the empty domain, once settings.md is written", () => {
  assert.deepEqual(defaultsNotes({}, ["settings.md"]), [
    "Named the site \"Site Name\". Change `name:` in settings.md.",
    "Left `domain:` in settings.md empty. Set it to the site's domain for a feed and a sitemap, or remove it if the site has none.",
    "Linked Vowel's Bluesky and GitHub as placeholders. Put your own accounts in `social_links:` in settings.md."
  ])
  assert.deepEqual(defaultsNotes({ name: "Mine", domain: "https://x.com/", bluesky: "me.example", github: "me" }, ["settings.md"]), [])
  assert.deepEqual(defaultsNotes({}, ["home.md"]), [], "a settings.md that was kept got no defaults")
})

test("nameFromFolder: the wizard's suggestion, unless the folder's name is no site's", () => {
  const home = path.join(path.sep, "home", "sam")
  assert.equal(nameFromFolder(path.join(home, "my-blog"), home), "My Blog")
  assert.equal(nameFromFolder(path.join(home, "type_notes 2026"), home), "Type Notes 2026")
  assert.equal(nameFromFolder(home, home), "Site Name", "a user name is a person's")
  assert.equal(nameFromFolder(path.parse(process.cwd()).root, home), "Site Name", "the root has no name")
})

test("writeSite: writes what's missing, keeps what exists, and says which", async () => {
  await withFolder(async (folder) => {
    await writeFile(path.join(folder, "home.md"), "# Mine\n")
    const result = await writeSite(folder, { name: "Site", agents: true })
    assert.deepEqual(result, { written: ["settings.md", "about.md", "icons/bluesky.svg", "icons/github.svg", "AGENTS.md"], kept: ["home.md"] })
    assert.equal(await readFile(path.join(folder, "home.md"), "utf-8"), "# Mine\n")
    assert.deepEqual(await writeSite(folder, { agents: true }), { written: [], kept: ["settings.md", "home.md", "about.md", "AGENTS.md"] })
  })
})

test("stylesTemplate: every settable variable of the theme's sheets, commented out at its default", () => {
  const sheet = (name) => readFileSync(path.join(import.meta.dirname, "..", "stylesheets", name), "utf-8")
  // A sheet's first :root block is what an author may set; anything later is calculated.
  const settable = (css) => {
    const start = css.indexOf(":root {")
    return css.slice(start, css.indexOf("\n\t}", start)).replace(/\/\*[\s\S]*?\*\//g, "").match(/^\s*--[\w-]+/gm).map(name => name.trim())
  }
  const typography = settable(sheet("TypographyStyles.css"))
  const page = settable(sheet("page.css"))
  const theme = [...settable(sheet("roles.css")), ...settable(sheet("components.css")), ...page]
  const commented = (css) => [...css.matchAll(/\/\* (--[\w-]+):/g)].map(match => match[1])

  const defaults = stylesTemplate("blog")
  assert.deepEqual(commented(defaults), [...typography, ...theme])
  assert.ok(theme.includes("--color-text-body") && theme.includes("--gap-large"), "the color roles and the layout variables")
  assert.ok(!commented(defaults).some(name => /^--color-[a-z]+-\d\d$/.test(name)), "no ramp: colorhorse generates it")
  assert.ok(!commented(defaults).includes("--fontsize-h2") && !commented(defaults).includes("--fontsize-delta"), "nothing calculated")
  assert.doesNotMatch(defaults.replace(/\/\*[\s\S]*?\*\//g, ""), /--/, "every declaration is commented out")
  assert.ok(page.includes("--width-main"), "the layout's widths, which every theme's layout reads")
  assert.deepEqual(commented(stylesTemplate("typography")), typography, "no layout, so no layout variables")
  assert.ok(commented(stylesTemplate("docs")).includes("--width-global"), "the docs sidebar's width")
  assert.equal(stylesTemplate("reset"), undefined)
  assert.equal(siteFiles({ theme: "reset", styles: true }).some(file => file.path === "styles.css"), false)
  assert.equal(siteFiles({ styles: true }).find(file => file.path === "styles.css").text, defaults, "the blog's, when none is given")
})

test("initProblem: a misspelled option or an unknown theme is an error", () => {
  assert.match(initProblem({ _: ["init"], titel: "x" }), /unknown option --titel/)
  assert.match(initProblem({ _: ["init"], theme: "fancy" }), /--theme must be blog, docs, wiki, typography, reset/)
  assert.equal(initProblem({ _: ["init"], name: "X", theme: "Reset", agents: true, styles: true, logging: "verbose" }), undefined)
  assert.equal(hasInitAnswers({ _: ["init"], force: true }), false, "--force alone answers nothing")
  assert.equal(hasInitAnswers({ _: ["init"], home: false }), true)
})

test("vowel init sets up a site in one command and exits", async () => {
  await withFolder(async (folder) => {
    const result = await init(folder, ["--name", "My Site", "--domain", "example.com", "--bluesky", "me.example", "--github", "https://github.com/me", "--agents", "--skill", "--no-home"])
    assert.equal(result.code, 0, result.stderr)
    assert.match(result.stdout, /^Wrote settings\.md, icons\/bluesky\.svg, icons\/github\.svg, AGENTS\.md, \.claude\/skills\/vowel\/SKILL\.md\./)
    assert.doesNotMatch(result.stdout, /Named the site|domain:|placeholder/, "nothing was left to a default")
    assert.deepEqual((await readdir(folder)).sort(), [".claude", "AGENTS.md", "icons", "settings.md"])
    assert.equal(await readFile(path.join(folder, "settings.md"), "utf-8"), "---\nname: My Site\ntheme: blog\ndomain: example.com\nauthor: # your name, for the feed\nsocial_links:\n  - label: Bluesky\n    url: https://bsky.app/profile/me.example\n    icon: icons/bluesky.svg\n  - label: GitHub\n    url: https://github.com/me\n    icon: icons/github.svg\n---\n")
  })
})

test("vowel init with no options, and no terminal, writes the defaults and says so", async () => {
  await withFolder(async (folder) => {
    const result = await init(folder, [])
    assert.equal(result.code, 0, result.stderr)
    assert.match(result.stdout, /^Wrote settings\.md, home\.md, about\.md, icons\/bluesky\.svg, icons\/github\.svg\.\nNamed the site "Site Name"\..*\nLeft `domain:` in settings\.md empty\..*\nLinked Vowel's Bluesky and GitHub as placeholders/)
    assert.match(await readFile(path.join(folder, "settings.md"), "utf-8"), /^---\nname: Site Name\ntheme: blog\ndomain: #/)
  })
})

test("without a terminal, vowel init refuses a folder of other things unless --force", async () => {
  await withFolder(async (folder) => {
    await writeFile(path.join(folder, "photo.jpg"), "")
    const refused = await init(folder, ["--name", "X"])
    assert.equal(refused.code, 1)
    assert.match(refused.stderr, /has no markdown files, and 1 other thing in it\. .* Pass --force/)
    assert.deepEqual(await readdir(folder), ["photo.jpg"], "nothing written")

    const forced = await init(folder, ["--name", "X", "--force"])
    assert.equal(forced.code, 0, forced.stderr)
    assert.ok((await readdir(folder)).includes("settings.md"))
  })
})

test("vowel init with a misspelled option exits 1 and writes nothing", async () => {
  await withFolder(async (folder) => {
    const result = await init(folder, ["--titel", "X"])
    assert.equal(result.code, 1)
    assert.match(result.stderr, /unknown option --titel/)
    assert.deepEqual(await readdir(folder), [])
  })
})

test("init: preview images, a markdown mirror and an AT Protocol DID are written when asked for, and left out when not", () => {
  const asked = siteFiles({ previewImages: true, markdownMirror: true, atprotoDid: " did:plc:abc123 " })[0].text
  assert.match(asked, /\npreview_images: true\nmarkdown_mirror: true\natproto_did: did:plc:abc123\n---\n$/)
  const not = siteFiles({ previewImages: false, markdownMirror: false, atprotoDid: "" })[0].text
  assert.doesNotMatch(not, /preview_images|markdown_mirror|atproto_did/)
  assert.equal(initProblem({ _: [], "preview-images": true, "markdown-mirror": true, "atproto-did": "did:web:example.com" }), undefined, "the flags are known")
  assert.match(initProblem({ _: [], "atproto-did": "sam.bsky.social" }), /must be a DID.*looks like a handle/)
})
