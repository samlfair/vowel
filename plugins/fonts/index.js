/** @import * as Votive from "votive" */

/**
 * A font the project ships is copied straight through: its read returns
 * the file's bytes, and the write publishes what `target.buffer()`
 * gives back, which is only ever what a read returned (votive never
 * reads a source file for a write). The @font-face that uses it is the
 * author's, in their own stylesheet.
 *
 * Vowel bundles no fonts of its own any more - the families and their
 * stubs went with the typography ramps into TypographyStyles.css, which
 * names a brand family through --font-*-brand and falls back to the
 * system stack. Fonts by url: tasks/2-in-progress/load-fonts.md.
 * @type {Votive.ProcessorWrite}
 */
function writeFile(target) {
  return { data: target.buffer() }
}

/** @type {Votive.VotiveProcessor} */
const fontsReader = {
  format: "buffer",
  extensions: [".woff", ".woff2", ".ttf", ".otf"],
  router: ({ name, dir, ext }) => ({ name, dir, ext }),
  // A font carries no metadata worth inferring, only its bytes.
  readFile: (source) => ({ data: source.buffer(), metadata: {} }),
  writeFile
}

/** @type {Votive.VotivePlugin} */
const vowelFontsPlugin = {
  name: "vowel-fonts",
  processors: [fontsReader]
}

export default vowelFontsPlugin
