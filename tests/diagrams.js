import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import votive from "votive"
import { createConfig } from "../config.js"

/**
 * A `mermaid` fence is a diagram, drawn by pele at build time
 * (plugins/html/diagrams.js) as `figure.diagram` holding its SVG, the
 * text kept as the SVG's `<desc>`, so the markdown mirror writes the
 * fence back. Text pele can't read stays a code block, with a warning.
 */

async function build(files) {
  const sourceFolder = await mkdtemp(path.join(tmpdir(), "vowel-diagrams-"))
  const systemFolder = await mkdtemp(path.join(tmpdir(), "vowel-diagrams-sys-"))
  const targetFolder = path.join(systemFolder, "output")
  const warnings = []
  try {
    for (const [rel, body] of Object.entries(files)) await writeFile(path.join(sourceFolder, rel), body)
    const site = await votive(createConfig(sourceFolder, {
      targetFolder,
      databasePath: path.join(systemFolder, ".votive.db"),
      cacheDirectory: path.join(systemFolder, ".cache"),
      log: (level, message) => { if (level === "warn") warnings.push(message) }
    }))
    await (await site.build()).deferred
    await site.close()
    const html = await readFile(path.join(targetFolder, "flow.html"), "utf-8")
    const markdown = await readFile(path.join(targetFolder, "flow.md"), "utf-8").catch(() => null)
    return { html, markdown, warnings }
  } finally {
    await rm(sourceFolder, { recursive: true, force: true })
    await rm(systemFolder, { recursive: true, force: true })
  }
}

const flow = "graph LR\n  accTitle: Publishing\n  A[Write] --> B[Publish]"
const sequence = "sequenceDiagram\n  accTitle: Greeting\n  Alice->>Bob: Hello"

test("a mermaid fence is a diagram, and the mirror writes the fence back", async () => {
  const page = `# Flow\n\n\`\`\`mermaid\n${flow}\n\`\`\`\n\n\`\`\`mermaid "Greeting"\n${sequence}\n\`\`\`\n`
  const { html, markdown, warnings } = await build({ "settings.md": "---\nmarkdown_mirror: true\n---\n", "flow.md": page })
  assert.equal(html.match(/<figure class=diagram>/g)?.length, 2)
  assert.match(html, /<svg[^>]*class="pele pele-flowchart"/)
  assert.match(html, /<figcaption>Greeting<\/figcaption><svg/, "a titled fence keeps its caption")
  assert.doesNotMatch(html, /language-mermaid/)
  assert.match(html, /<title id=diagram-1-[^>]*>Publishing<\/title><desc>/)
  assert.match(html, /<title id=diagram-2-[^>]*>Greeting<\/title><desc>/, "two diagrams' ids differ")
  assert.ok(markdown.includes(`\`\`\`mermaid\n${flow}\n\`\`\``), markdown)
  assert.ok(markdown.includes(`\`\`\`mermaid title="Greeting"\n${sequence}\n\`\`\``), markdown)
  assert.deepEqual(warnings, [])
})

test("a diagram pele can't read stays code, with a warning at its place", async () => {
  const { html, warnings } = await build({ "flow.md": "# Flow\n\n```mermaid\ngraph TD\n  A -->\n```\n" })
  assert.match(html, /<pre class=language-mermaid>|<code class=language-mermaid>/)
  assert.doesNotMatch(html, /figure class=diagram/)
  assert.ok(warnings.some(warning => /^flow\.md:3:1: the diagram could not be drawn: Parse error on line 2: Expecting/.test(warning)), warnings.join("\n"))
})
