import { hash } from "node:crypto"
import { typographyCSS } from "../markdown/typography.js"

/**
 * The themes vowel ships. A `theme` naming anything else gets no
 * stylesheets at all, which is the behavior the folder pass had.
 * `blog`, `docs` and `wiki` are each a look and a layout (per Sam, Dec 9:
 * the two are inextricably linked); `reset` and `typography` are bare,
 * with no layout.
 */
const BUILT_IN_THEMES = ["blog", "docs", "wiki", "typography", "reset"]

/** The themes with a layout: where the navs go, and the page's frame. */
const LAYOUTS = ["blog", "docs", "wiki"]

/**
 * The old name of the blog theme, before layouts were themes (0.9.0-beta.7
 * and before): read as `blog`, with a warning (frontmatter.js).
 */
const DEPRECATED_THEMES = { default: "blog" }

/**
 * A `theme` setting is either a bare name ("default") or an object
 * carrying its own configuration ({name: "Default", colors: [...]}) -
 * which is what `theme.colors` means as a path. Compared
 * case-insensitively: settings.md is written by hand, and "Default" is
 * what a person would type.
 * @param {unknown} themeSetting
 */
function resolveTheme(themeSetting) {
  const isConfig = themeSetting && typeof themeSetting === "object" && !Array.isArray(themeSetting)
  const config = isConfig ? themeSetting : { name: themeSetting }
  const written = config.name ? String(config.name).toLowerCase() : "blog"
  const name = DEPRECATED_THEMES[written] ?? written
  return { config, name, known: BUILT_IN_THEMES.includes(name) }
}

/**
 * A short, stable identity for a theme configuration: its canonical
 * JSON (keys sorted at every depth), hashed. Two settings.md files that
 * spell the same theme get the same key, and the same generated sheets.
 * @param {unknown} themeSetting
 */
function themeKey(themeSetting) {
  const { config, name } = resolveTheme(themeSetting)
  return hash("MD5", canonical({ ...config, name })).slice(0, 8)
}

/** @param {unknown} value */
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`
  }
  return JSON.stringify(value)
}

/** The generated sheets, the ones a theme's configuration decides. */
const GENERATED = /^(colors|type)(-[0-9a-f]{8})?\.css$/

/**
 * The sheets a theme's layout is made of. Each theme's own sheet
 * (`themes/wiki.css`) is a list of `@import`s of these, served as they
 * are (bundling them is for later).
 */
const LAYOUT_PARTS = [
  "page.css",
  "page-full-width.css",
  "header-bar.css",
  "roles-wiki.css",
  "icon-above-title.css",
  "cards-as-titles.css",
  "navs/local-popover.css",
  "navs/local-hidden.css",
  "navs/local-inline.css",
  "navs/global-social-only.css",
  "navs/global-sidebar-toggles.css",
  "navs/global-sidebar-static.css",
  "navs/split-folders-pages.css"
]

/** Every layout's sheets, its theme's own and its parts: published on every site. */
const LAYOUT_SHEETS = [...LAYOUTS.map(layout => `themes/${layout}.css`), ...LAYOUT_PARTS]

/** The bundled sheets, part of the software rather than the project. */
const BUNDLED_SHEETS = ["reset.css", "typography.css", "roles.css", "components.css", "syntax-highlighting.css", ...LAYOUT_SHEETS]

/**
 * The theme's stylesheets, in cascade order.
 *
 * **The single source of truth for two questions that must agree**: which
 * sheets the styles processor declares as stubs, and which sheets a page
 * links. They used to be one list built in the folder pass and written to
 * a `stylesheets` setting that the html plugin read back; the list and the
 * targets were produced by the same block, so they could not disagree.
 * Now that the targets are stubs, this function is what keeps them in
 * step - a sheet that is declared is linked, and nothing links a sheet
 * that was never declared.
 *
 * A theme is a folder setting, so a folder can have its own - and the
 * generated sheets (`colors.css`, `type.css`) are what differ between
 * two themes; the bundled ones are shared. The root's theme keeps the
 * plain names; any other theme's generated sheets carry the theme's
 * key (`colors-3f9a2c1d.css`), so folders sharing a theme share a file
 * and nothing is written twice.
 *
 * `type.css` is emitted only when the theme actually drives dynamic
 * typography, and it comes before `colors.css`/`default.css` because a
 * later `@layer` statement appends unseen layers to the end of the order.
 *
 * Every built-in is named here, `blog` included: an undefined theme
 * *is* the blog, and a folder with none declared inherits whatever its
 * nearest ancestor declared - `reset` at the root means `reset` below
 * it, not `blog`. A theme with a layout links its own sheet last
 * (`themes/docs.css`), which places what the rest style.
 * @param {unknown} themeSetting - this folder's resolved theme
 * @param {unknown} [rootThemeSetting] - the root's; omitted means "this
 *   is the root's". A rest parameter rather than a default, because an
 *   undeclared root theme is a real `undefined` that must not collapse
 *   into "same as this one".
 * @returns {string[]}
 */
function themeStylesheets(themeSetting, ...root) {
  const rootThemeSetting = root.length ? root[0] : themeSetting
  const { config, name, known } = resolveTheme(themeSetting)
  if (!known) return []

  const key = themeKey(themeSetting)
  const suffix = key === themeKey(rootThemeSetting) ? "" : `-${key}`
  const generated = (sheet) => `${sheet}${suffix}.css`

  switch (name) {
    case "reset":
      return ["reset.css"]
    case "typography":
      return ["reset.css", "typography.css", ...(typographyCSS(config) ? [generated("type")] : [])]
    case "blog":
    case "docs":
    case "wiki":
      return ["reset.css", "typography.css", ...(typographyCSS(config) ? [generated("type")] : []), generated("colors"), "roles.css", "components.css", `themes/${name}.css`]
    default:
      return []
  }
}

/**
 * Whether a stylesheet path is vowel's - bundled, or generated from a
 * theme - as opposed to the project's own. Every one of them is a stub
 * with a source path like any other source, so this is the test that
 * separates them.
 */
function isVowelStylesheet(sheetPath) {
  return BUNDLED_SHEETS.includes(sheetPath) || GENERATED.test(sheetPath)
}

export { resolveTheme, themeStylesheets, themeKey, isVowelStylesheet, BUNDLED_SHEETS, BUILT_IN_THEMES, DEPRECATED_THEMES, LAYOUTS, LAYOUT_SHEETS }
