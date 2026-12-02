import { hash as digest } from "node:crypto"
/** @import * as Votive from "votive" */

/** @type {Votive.ProcessorWrite} */
async function writeFile(target) {
  return {
    data: target.data
  }
}



/** @type {Votive.VotiveProcessor} */
const processor = {
  extensions: [".svg"],
  format: "text",
  router: ({ name, dir, ext }) => ({ name, dir, ext }),
  // `hash` names the SVG's PNG copies (plugins/images: its raster and
  // its square favicon), so they change exactly when it does. `sized`
  // says it has a size to draw them at, a `viewBox` or a `width`: an
  // `<svg/>` has none, and gets no copy.
  readFile: ({ text }) => {
    const monochrome = text.includes("currentColor") || Boolean(text.match(/#000\b/))
    const sized = /<svg\b[^>]*\s(viewBox|width)\s*=/i.test(text)
    return {
      data: text,
      metadata: { monochrome, hash: digest("sha1", text).slice(0, 8), sized }
    }
  },
  writeFile
}

/** @type {Votive.VotivePlugin} */
const plugin = {
  name: "vowel-vectors",
  processors: [processor]
}

export default plugin
