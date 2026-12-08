import path from "node:path"
import { resolveProjectFolder } from "votive"
import { systemDirectoryFor } from "./systemPaths.js"
import { secretRouter } from "./secretPaths.js"
import { VOWEL_VERSION } from "./version.js"
import vowelImagesPlugin from "./plugins/images/index.js"
import vowelPreviewImagesPlugin from "./plugins/preview-images/index.js"
import vowelStylesPlugin from "./plugins/styles/index.js"
import vowelReadMarkdownPlugin from "./plugins/markdown/index.js"
import vowelWriteRobotsPlugin from "./plugins/robots/index.js"
import vowelWriteXMLPlugin from "./plugins/xml/index.js"
import vowelVectorPlugin from "./plugins/vectors/index.js"
import vowelFontsPlugin from "./plugins/fonts/index.js"
import vowelAssetsPlugin from "./plugins/assets/index.js"
import vowelDeployCloudflarePlugin from "./plugins/deploy-cloudflare/index.js"
import vowelWriteHTMLPlugin from "./plugins/html/index.js"
import vowelAtprotoPlugin from "./plugins/atproto/index.js"
import vowelPublishPlugin from "./plugins/publish/index.js"
import vowelURLsPlugin from "./plugins/urls/index.js"
import vowelSecretPagesPlugin from "./plugins/secret-pages/index.js"
import vowelExportPlugin from "./plugins/export/index.js"
import vowelCheckPlugin from "./plugins/check/index.js"
import vowelEditorPlugin from "./plugins/editor/index.js"

/** @import {VotiveConfig} from "votive" */

/**
 * Vowel's routing cascade: secret segments hashed, then the whole path
 * lowercased. Votive stores a routed path verbatim, and only the
 * markdown router lowercases its own output - images, fonts, styles and
 * vectors pass their names through - so this is the one place that
 * makes every vowel url lowercase. After the hash, not before: the
 * hash input is the path as the author typed it (secretPaths.js pins
 * the values), and a hex digest is lowercase already.
 * @param {string} sourcePath
 */

function vowelRouter(sourcePath) {
  return secretRouter(sourcePath).toLowerCase()
}

const defaultPlugins = [
  vowelReadMarkdownPlugin,
  vowelImagesPlugin,
  vowelPreviewImagesPlugin,
  vowelStylesPlugin,
  vowelWriteRobotsPlugin,
  vowelWriteXMLPlugin,
  vowelVectorPlugin,
  vowelFontsPlugin,
  vowelAssetsPlugin,
  vowelDeployCloudflarePlugin,
  vowelExportPlugin,
  vowelCheckPlugin,
  vowelURLsPlugin,
  vowelAtprotoPlugin,
  vowelPublishPlugin,
  vowelSecretPagesPlugin,
  vowelWriteHTMLPlugin
]

/**
 * Builds a real config for a given project folder - a function, not a
 * module-level constant, because the folder isn't known until a caller
 * supplies one. The old shape (a static `export const config` built from
 * a hardcoded `sourceFolder = "."`) only worked for the CLI, where cwd
 * genuinely is the project folder; an embedder (vowel-desktop, a future
 * host) has its own folder that has nothing to do with cwd, and needs
 * its own targetFolder/databasePath/cacheDirectory to follow it - not a
 * value baked in at `import vowel from "vowel"` time. See
 * tasks/desktop-app-architecture.md.
 *
 * Vowel targets non-developer end users (via whatever app embeds it),
 * who could be confused by an `output`/.votive.db/.cache showing up in
 * their project folder - keep all three in an OS-appropriate system
 * directory instead, keyed per-project so multiple Vowel sites never
 * collide.
 *
 * `overrides.plugins`, if given, is *added* to vowel's default plugin
 * list rather than replacing it - an embedder registering its own
 * native-only commands (a folder picker, "reveal in Finder") shouldn't
 * have to reimplement markdown/html/images/etc. support just to add one
 * plugin. Override any of targetFolder/databasePath/cacheDirectory via
 * `overrides` directly if you want them back in the project directory
 * (or somewhere else entirely).
 * @param {string} [sourceFolder] - defaults to the current working
 *   directory, correct for the CLI. An embedder should always pass an
 *   explicit, real folder (e.g. from a native folder-picker) - cwd has
 *   no meaningful relationship to "the user's project" there.
 * @param {Partial<VotiveConfig> & { plugins?: VotiveConfig["plugins"] }} [overrides]
 * @returns {VotiveConfig}
 */
function createConfig(sourceFolder = ".", overrides = {}) {
  const resolvedSourceFolder = resolveProjectFolder(sourceFolder)
  const systemDirectory = systemDirectoryFor(resolvedSourceFolder)
  const { plugins: extraPlugins, ...rest } = overrides

  return {
    sourceFolder: resolvedSourceFolder,
    // Applied before every processor's own router, so a secret folder
    // hides its images and fonts too - not just its pages. See
    // secretPaths.js for why this cannot live in a processor.
    router: vowelRouter,
    // Fetched link previews live in the project, one YAML file per host,
    // so they survive a cache wipe, travel with the project, and reach
    // coworkers through the repo. Visible rather than votive's hidden
    // default, because the author is meant to find and edit them: the
    // file is what the site shows. `$` keeps it out of routing, and
    // votive keeps it out of the source scan.
    urlStore: path.join(resolvedSourceFolder, "$links"),
    targetFolder: path.join(systemDirectory, "output"),
    databasePath: path.join(systemDirectory, ".votive.db"),
    cacheDirectory: path.join(systemDirectory, ".cache"),
    // The in-page editor's commands, only under `vowel --editor`: they
    // write to the project, and are not part of 1.0.
    plugins: [...defaultPlugins, ...(rest.editor === true ? [vowelEditorPlugin] : []), ...(extraPlugins ?? [])],
    // Vowel's part of the cache key (votive's cacheKey.js): a warm start
    // reuses the build cache only if this same version of vowel made it,
    // so an upgrade that changes a bundled stylesheet or how pages
    // render is seen without a `--clear`.
    cacheKey: `vowel@${VOWEL_VERSION}`,
    ...rest
  }
}

export { createConfig }
