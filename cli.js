import { copyFile, mkdir, writeFile, rm, stat, constants } from "node:fs/promises"
import { readFileSync } from "node:fs"
import { PLACEHOLDER_SOCIAL_URLS } from "./plugins/markdown/placeholders.js"
import path from "node:path"
import yaml from "yaml"

/**
 * Decisions the CLI makes from its arguments, kept out of bin.js so they
 * can be tested without launching a server.
 */

/**
 * Whether this launch starts cold. `--clear` and `--reset` are the same
 * flag; anything else is a warm start that reuses the database and the
 * output, so a second launch on an unchanged site has nothing to do.
 * The wipe on every launch was a development convenience.
 * @param {Record<string, unknown>} args - as @bomb.sh/args parses them
 */
export function shouldClear(args) {
  return Boolean(args?.clear || args?.reset)
}

/**
 * Removes the database and the files SQLite keeps beside it: in WAL
 * mode `-wal` and `-shm`, outside it `-journal`. Removing the database
 * alone left its write-ahead log for the next one, which SQLite can
 * read as its own and fail with "disk I/O error". Returns whether any
 * existed.
 * @param {string} databasePath
 */
export async function removeDatabaseFiles(databasePath) {
  const files = ["", "-wal", "-shm", "-journal"].map(suffix => databasePath + suffix)
  const existed = await Promise.all(files.map(file => stat(file).then(() => true, () => false)))
  await Promise.all(files.map(file => rm(file, { force: true })))
  return existed.some(Boolean)
}

/**
 * A domain as settings.md wants it: `https://Example.com/` → `example.com`.
 * What the wizard's prompt gets is whatever someone pasted from a browser.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeDomain(value) {
  if (typeof value !== "string") return ""
  return value.trim().replace(/^[a-z]+:\/\//i, "").replace(/\/+$/, "").toLowerCase()
}

/**
 * Whether this looks like the wrong folder to make a site in, and why,
 * as the question to ask - or undefined when it looks fine. Vowel makes
 * a site from everything in the folder it runs in, so starting it in a
 * home folder, or a folder of other things, sets up and scans all of
 * it. A new, empty folder is fine; so is one with markdown in it.
 * Only asked when there is no settings.md: a folder that has one is a
 * site already.
 * @param {string[]} entries - the folder's own entries, by name
 * @param {{ folder: string, home: boolean }} where
 * @returns {string | undefined}
 */
export function wrongFolderWarning(entries, { folder, home }) {
  const visible = entries.filter(name => !name.startsWith("."))
  const markdown = visible.filter(name => name.toLowerCase().endsWith(".md"))
  if (home) return `${folder} is your home folder. Vowel makes a website from everything in the folder it runs in. Set up a site here anyway?`
  if (markdown.length || !visible.length) return undefined
  const others = visible.length === 1 ? "1 other thing" : `${visible.length} other things`
  return `${folder} has no markdown files, and ${others} in it. Vowel makes a website from everything in the folder it runs in. Set up a site here anyway?`
}

/** What the wizard offers to write for AI agents, from vowel's own package. */
const AGENT_FILES = {
  agents: { from: path.join(import.meta.dirname, "templates", "AGENTS.md"), to: "AGENTS.md" },
  skill: { from: path.join(import.meta.dirname, "skills", "vowel", "SKILL.md"), to: path.join(".claude", "skills", "vowel", "SKILL.md") }
}

/**
 * Copies a file only where there is none: a file the author already has
 * is theirs, edited or not.
 * @param {string} from
 * @param {string} to
 * @returns {Promise<string | undefined>} `to` when it was written
 */
async function copyNew(from, to) {
  await mkdir(path.dirname(to), { recursive: true })
  try {
    await copyFile(from, to, constants.COPYFILE_EXCL)
    return to
  } catch (error) {
    if (error.code === "EEXIST") return undefined
    throw error
  }
}

/**
 * The files the wizard offers AI agents, each written only when asked
 * for and not already there: `AGENTS.md`, notes any agent working in the
 * folder reads (templates/AGENTS.md), and the Vowel skill in
 * `.claude/skills/vowel/`, the copy in this package (skills/vowel). Both
 * are copies, so they stay at the version that wrote them; the skill
 * installed as a plugin updates with the repo.
 * @param {string} folder - the project
 * @param {{ agents?: boolean, skill?: boolean }} wanted
 * @returns {Promise<string[]>} the files written, project-relative
 */
export async function writeAgentFiles(folder, wanted) {
  const chosen = Object.entries(AGENT_FILES).filter(([key]) => wanted[key])
  const written = await Promise.all(chosen.map(([, { from, to }]) => copyNew(from, path.join(folder, to))))
  return written.filter(file => file).map(file => path.relative(folder, file))
}

/**
 * The social links' icons, copied from this package into the project's
 * `icons/` folder, each only where there is none.
 * @param {string} folder - the project
 * @returns {Promise<string[]>} the files written, project-relative
 */
async function writeIcons(folder) {
  const written = await Promise.all(SOCIAL_ACCOUNTS.map(({ icon }) => copyNew(path.join(import.meta.dirname, "templates", "icons", icon), path.join(folder, "icons", icon))))
  return written.filter(file => file).map(file => path.relative(folder, file))
}

/** The themes the wizard and `vowel init --theme` offer. */
export const THEMES = ["blog", "docs", "wiki", "typography", "reset"]

/** `vowel init`'s flags: one per wizard question, and `--force`. */
const INIT_FLAGS = ["name", "theme", "domain", "author", "bluesky", "github", "preview-images", "markdown-mirror", "atproto-did", "home", "slogan", "styles", "agents", "skill", "force"]

/** Each theme's sheets that declare variables an author may set. */
const THEME_VARIABLE_SHEETS = {
  blog: ["TypographyStyles.css", "roles.css", "components.css", "page.css"],
  docs: ["TypographyStyles.css", "roles.css", "components.css", "page.css", "navs/global-sidebar-static.css"],
  wiki: ["TypographyStyles.css", "roles.css", "roles-wiki.css", "components.css", "page.css", "navs/global-sidebar-toggles.css"],
  typography: ["TypographyStyles.css"]
}

/**
 * What is wrong with a DID as typed, or undefined: a DID is
 * `did:plc:…` or `did:web:…`. A handle is the common mistake.
 * @param {unknown} value
 * @returns {string | undefined}
 */
export function didMistake(value) {
  const typed = String(value ?? "").trim()
  if (!typed || /^did:(plc|web):\S+$/.test(typed)) return undefined
  return `must be a DID, like did:plc:abc123 or did:web:example.com; got ${JSON.stringify(typed)}.${typed.includes(".") && !typed.startsWith("did:") ? " That looks like a handle: your DID is on your account's settings page, or at https://<handle>/.well-known/atproto-did." : ""}`
}

/**
 * Whether a theme has variables to offer in a styles.css: `reset` and
 * no theme have none.
 * @param {unknown} theme
 */
export function themeHasVariables(theme) {
  return typeof theme === "string" && theme.toLowerCase() in THEME_VARIABLE_SHEETS
}

/**
 * A styles.css of the theme's settable variables, each commented out
 * at its default, so an author changes one by uncommenting it. Read
 * from the sheets themselves, whose first `:root` block is what an
 * author may set (the calculations are in a later one), so it cannot
 * drift from them. Undefined for a theme without variables.
 * @param {string} theme
 */
export function stylesTemplate(theme) {
  if (!themeHasVariables(theme)) return
  const sheets = THEME_VARIABLE_SHEETS[theme.toLowerCase()]
  const blocks = sheets.map(sheet => settableVariables(readFileSync(path.join(import.meta.dirname, "stylesheets", sheet), "utf-8")))
  const intro = "/*\n\tThis stylesheet is linked from every page. Below are the theme's\n\tvariables, each commented out at its default: uncomment one and\n\tchange its value to change it. Your rules win over the theme's, so\n\tanything else you write here applies too.\n*/\n\n"
  return `${intro}:root {\n${blocks.join("\n\n")}\n}\n`
}

/**
 * The body of a sheet's first `:root` block, one indent shallower, with
 * every declaration commented out and the sheet's comments kept.
 * @param {string} css
 */
function settableVariables(css) {
  const open = css.indexOf(":root {") + ":root {".length
  // The block's end is the first `}` outside a comment: a comment may
  // name a pattern like `--color-{element}-alert`.
  const tokens = /\/\*[\s\S]*?\*\/|\}/g
  const end = [...css.matchAll(tokens)].find(token => token.index >= open && token[0] === "}").index
  const body = css.slice(open, end).replace(/^\s*\n|\s+$/g, "")
  const commented = body.replace(/\/\*[\s\S]*?\*\/|(--[\w-]+\s*:[^;]*;)/g, (match, declaration) => declaration ? `/* ${declaration} */` : match)
  return commented.replace(/^\t/gm, "")
}

/**
 * What a new site starts with: the wizard's answers, or `vowel init`'s
 * flags, which are the same questions.
 * @typedef {object} SiteAnswers
 * @property {string} [name] - the site's name
 * @property {string} [theme] - one of THEMES
 * @property {string} [domain] - as typed or pasted; normalized here
 * @property {string} [author] - the feed's author
 * @property {string} [bluesky] - a Bluesky handle or profile url
 * @property {string} [github] - a GitHub user name or url
 * @property {boolean} [previewImages] - `preview_images: true`
 * @property {boolean} [markdownMirror] - `markdown_mirror: true`
 * @property {string} [atprotoDid] - the site's AT Protocol account
 * @property {boolean} [home] - write a home.md; true unless false
 * @property {string} [slogan] - the homepage's
 * @property {boolean} [styles] - write a styles.css of the theme's variables
 * @property {boolean} [agents] - write AGENTS.md
 * @property {boolean} [skill] - copy the Vowel skill into .claude/skills
 */

/**
 * A frontmatter block from the values that are set. YAML-quoted where a
 * value needs it: a name with a colon in it used to break settings.md.
 * @param {Record<string, unknown>} values
 */
function frontmatterBlock(values) {
  const set = Object.entries(values).filter(([, value]) => value !== undefined && value !== null && value !== "")
  if (!set.length) return "---\n---\n"
  return `---\n${yaml.stringify(Object.fromEntries(set))}---\n`
}

/** A new site's name when it was given none. */
export const DEFAULT_NAME = "Site Name"

/**
 * What an empty key in a new settings.md is for, as a comment beside it.
 * An empty key is not set (frontmatter.js), so it shows the author the
 * setting without pretending to know its value.
 */
const EMPTY_KEY_HINTS = {
  domain: "like example.com, for the feed, the sitemap and llms.txt",
  author: "your name, for the feed"
}

/**
 * The social links a new site starts with (per Sam, Nov 20): Bluesky
 * and GitHub, each the account given, else Vowel's own as a placeholder
 * (`vowel check` lists it as a notice), with its icon, which writeSite
 * copies into the project's `icons/` folder. A handle or a user name
 * becomes the profile's url; a url is kept.
 */
const SOCIAL_ACCOUNTS = [
  { key: "bluesky", label: "Bluesky", icon: "bluesky.svg", placeholder: PLACEHOLDER_SOCIAL_URLS[0], profile: (name) => `https://bsky.app/profile/${name}` },
  { key: "github", label: "GitHub", icon: "github.svg", placeholder: PLACEHOLDER_SOCIAL_URLS[1], profile: (name) => `https://github.com/${name}` }
]

/**
 * One account's url from what was typed: a url as it is, a handle or a
 * user name (an `@` dropped) as its profile, nothing as undefined.
 * @param {unknown} answer
 * @param {(name: string) => string} profile
 */
function accountURL(answer, profile) {
  const typed = answer === undefined || answer === null || answer === false ? "" : String(answer).trim()
  if (!typed) return undefined
  if (/^https?:\/\//i.test(typed)) return typed
  return profile(typed.replace(/^@/, ""))
}

/**
 * The social links for the answers: given accounts and placeholders.
 * @param {SiteAnswers} answers
 */
function socialLinks(answers) {
  return SOCIAL_ACCOUNTS.map(({ key, label, icon, placeholder, profile }) => ({
    label,
    url: accountURL(answers[key], profile) ?? placeholder,
    icon: `icons/${icon}`
  }))
}

/**
 * settings.md's frontmatter: a value as YAML, an empty key (null) with
 * its hint, nothing for undefined.
 * @param {Record<string, unknown>} values
 */
function settingsBlock(values) {
  const lines = Object.entries(values)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => value === null ? `${key}: # ${EMPTY_KEY_HINTS[key]}\n` : yaml.stringify({ [key]: value }))
  return `---\n${lines.join("")}---\n`
}

/**
 * The text of a new site's own files: settings.md, and home.md unless
 * `home` is false. What wasn't answered gets a default: the name
 * DEFAULT_NAME, the default theme, and an empty `domain:` and `author:`
 * to fill in. The wizard's "None" theme (`theme: false`) writes no theme.
 * @param {SiteAnswers} answers
 * @returns {{ path: string, text: string }[]}
 */
export function siteFiles(answers) {
  const text = (value) => value === undefined || value === null || value === false ? undefined : String(value).trim()
  const theme = answers.theme === false ? undefined : text(answers.theme)?.toLowerCase() || "blog"
  const settings = settingsBlock({
    name: text(answers.name) || DEFAULT_NAME,
    theme,
    domain: normalizeDomain(text(answers.domain)) || null,
    author: text(answers.author) || null,
    social_links: socialLinks(answers),
    // Off unless asked for, and then written, so they're seen (per Sam,
    // Dec 3): each is easy to miss in the docs.
    preview_images: answers.previewImages ? true : undefined,
    markdown_mirror: answers.markdownMirror ? true : undefined,
    atproto_did: text(answers.atprotoDid) || undefined
  })
  const slogan = text(answers.slogan)
  const home = `${slogan ? frontmatterBlock({ slogan }) : ""}# Home\n\nWelcome home!\n`
  // A second page, so the menu has something in it from the start.
  const about = "# About\n\nWhat this site is, and who makes it.\n"
  const styles = answers.styles ? stylesTemplate(theme) : undefined
  return [
    { path: "settings.md", text: settings },
    ...(answers.home === false ? [] : [{ path: "home.md", text: home }, { path: "about.md", text: about }]),
    ...(styles ? [{ path: "styles.css", text: styles }] : [])
  ]
}

/**
 * What to tell the person about the defaults a new settings.md got,
 * once it has been written: the placeholder name, and the domain left
 * to fill in, which `vowel check` warns about until it is.
 * @param {SiteAnswers} answers
 * @param {string[]} written - what writeSite() wrote
 * @returns {string[]}
 */
export function defaultsNotes(answers, written) {
  if (!written.includes("settings.md")) return []
  const named = String(answers.name ?? "").trim()
  const domain = normalizeDomain(String(answers.domain ?? "").trim())
  return [
    ...(named ? [] : [`Named the site "${DEFAULT_NAME}". Change \`name:\` in settings.md.`]),
    ...(domain ? [] : ["Left `domain:` in settings.md empty. Set it to the site's domain for a feed and a sitemap, or remove it if the site has none."]),
    ...placeholderNote(answers)
  ]
}

/**
 * Which social links are Vowel's placeholders, as a note to the person.
 * @param {SiteAnswers} answers
 * @returns {string[]}
 */
function placeholderNote(answers) {
  const placeholders = SOCIAL_ACCOUNTS.filter(({ key, profile }) => !accountURL(answers[key], profile)).map(({ label }) => label)
  if (!placeholders.length) return []
  return [`Linked Vowel's ${placeholders.join(" and ")} as placeholders. Put your own accounts in \`social_links:\` in settings.md.`]
}

/**
 * The name the wizard suggests: the folder's, in title case
 * (`my-blog` is "My Blog"), or DEFAULT_NAME for a folder with no name
 * of its own to give, the file system's root or the home folder, whose
 * name is a person's user name. The wizard shows it before writing it,
 * so a folder's private name is never published unseen; `vowel init`
 * without `--name` uses DEFAULT_NAME (per Sam, Nov 6).
 * @param {string} folder - absolute
 * @param {string} home - the home folder
 */
export function nameFromFolder(folder, home) {
  if (path.resolve(folder) === path.resolve(home)) return DEFAULT_NAME
  const words = path.basename(path.resolve(folder)).split(/[-_\s]+/).filter(Boolean)
  if (!words.length) return DEFAULT_NAME
  return words.map(word => word[0].toUpperCase() + word.slice(1)).join(" ")
}

/**
 * Writes a file only where there is none.
 * @param {string} file
 * @param {string} text
 * @returns {Promise<boolean>} whether it was written
 */
async function writeNew(file, text) {
  try {
    await writeFile(file, text, { encoding: "utf-8", flag: "wx" })
    return true
  } catch (error) {
    if (error.code === "EEXIST") return false
    throw error
  }
}

/**
 * Sets up a site in `folder`, for the wizard and for `vowel init`: its
 * own files, then the agent files asked for. Nothing that exists is
 * replaced, so it is safe in a folder that is a site already: `vowel
 * init --agents` there adds AGENTS.md and nothing else.
 * @param {string} folder
 * @param {SiteAnswers} answers
 * @returns {Promise<{ written: string[], kept: string[] }>} project-relative
 */
export async function writeSite(folder, answers) {
  const files = siteFiles(answers)
  const wroteFiles = await Promise.all(files.map(file => writeNew(path.join(folder, file.path), file.text)))
  // The social links' icons, beside the settings.md that names them.
  const wroteSettings = wroteFiles[files.findIndex(file => file.path === "settings.md")]
  const icons = wroteSettings ? await writeIcons(folder) : []
  const agents = await writeAgentFiles(folder, answers)
  const askedAgents = Object.entries(AGENT_FILES).filter(([key]) => answers[key]).map(([, { to }]) => to)
  return {
    written: [...files.filter((_, index) => wroteFiles[index]).map(file => file.path), ...icons, ...agents],
    kept: [...files.filter((_, index) => !wroteFiles[index]).map(file => file.path), ...askedAgents.filter(file => !agents.includes(file))]
  }
}

/**
 * Whether `vowel init` was given answers, rather than asked to run the
 * wizard: any flag but `--force`.
 * @param {Record<string, unknown>} args - as @bomb.sh/args parses them
 */
export function hasInitAnswers(args) {
  return INIT_FLAGS.some(flag => flag !== "force" && args[flag] !== undefined)
}

/**
 * What is wrong with `vowel init`'s flags, as the message to print, or
 * undefined. A misspelled flag is an error rather than ignored: an
 * agent's typo would otherwise make a site without what it asked for.
 * @param {Record<string, unknown>} args
 * @param {string[]} [globalFlags] - flags every launch accepts
 * @returns {string | undefined}
 */
export function initProblem(args, globalFlags = ["logging"]) {
  const known = [...INIT_FLAGS, ...globalFlags, "_"]
  const unknown = Object.keys(args).filter(key => !known.includes(key))
  if (unknown.length) return `vowel init: unknown option ${unknown.map(key => `--${key}`).join(", ")}. The options are ${INIT_FLAGS.map(flag => `--${flag}`).join(", ")}.`
  if (args.theme !== undefined && !THEMES.includes(String(args.theme).toLowerCase())) {
    return `vowel init: --theme must be ${THEMES.join(", ")}; got ${JSON.stringify(args.theme)}.`
  }
  const didProblem = args["atproto-did"] === undefined ? undefined : didMistake(args["atproto-did"])
  if (didProblem) return `vowel init: --atproto-did ${didProblem}`
  return undefined
}

/** The words the CLI itself owns, which no plugin's command may take. */
export const BUILT_IN_WORDS = ["init"]

/** Flags any launch takes, which are the CLI's and never a payload's. */
const GLOBAL_FLAGS = ["reset", "clear", "logging", "skip", "editor"]

/**
 * The one positional argument a command takes, by name: the rest of a
 * payload is flags. Until commands declare their arguments
 * (`tasks/2-in-progress/command-help.md`), this is that declaration.
 */
const POSITIONAL = { export: "path", "preview-image": "page" }

/**
 * Every command the site's plugins register, as `vowel <word>` runs it,
 * in order of registration.
 * @param {{ plugins?: Array<{ commands?: Record<string, unknown> }> }} config
 * @returns {string[]}
 */
export function commandNames(config) {
  return (config.plugins ?? []).flatMap(plugin => Object.keys(plugin.commands ?? {}))
}

/**
 * A command's payload from the command line: its positional argument
 * by the name the command reads, and each flag, kebab-case to camelCase
 * (`--dry-run` is `dryRun`). A flag that is a whole number is a number
 * (`--port 4401`). The global flags are left out.
 * @param {string} name
 * @param {Record<string, unknown> & { _?: unknown[] }} args - as @bomb.sh/args parses them
 * @returns {Record<string, unknown>}
 */
export function commandPayload(name, args) {
  const positional = POSITIONAL[name]
  const value = args._?.[1]
  const flags = Object.entries(args)
    .filter(([key]) => key !== "_" && !GLOBAL_FLAGS.includes(key))
    .map(([key, flag]) => [key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), typeof flag === "string" && /^\d+$/.test(flag) ? Number(flag) : flag])
  const fromPosition = positional && value !== undefined ? [[positional, String(value)]] : []
  return Object.fromEntries([...fromPosition, ...flags])
}

/**
 * What is wrong with how the command line names a command, as the
 * message to print, or undefined. `--command` was removed for words.
 * @param {Record<string, unknown> & { _?: unknown[] }} args
 * @param {string[]} names - commandNames(config)
 * @returns {string | undefined}
 */
export function commandProblem(args, names) {
  const taken = names.filter(name => BUILT_IN_WORDS.includes(name))
  if (taken.length) return `vowel: a plugin registers the command ${taken.map(name => `"${name}"`).join(", ")}, which is Vowel's own word. Rename the plugin's command.`
  if (args.command !== undefined) return `vowel: --command was removed. Run \`vowel ${args.command === true ? "<command>" : args.command}\`, with the payload as flags.`
  const word = args._?.[0]
  if (word === undefined || BUILT_IN_WORDS.includes(String(word)) || names.includes(String(word))) return undefined
  const words = [...BUILT_IN_WORDS, ...names].map(name => `\`vowel ${name}\``).join(", ")
  return `vowel: unknown command "${word}". The commands are ${words}.`
}
