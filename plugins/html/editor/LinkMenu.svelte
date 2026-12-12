<script>
  import Picker from "./Picker.svelte"
  import { command, onSiteChange } from "./socket.js"
  import { app } from "./app.svelte.js"
  import { toast } from "./store.svelte.js"
  import { DIRECTIVE_PATH } from "./model.js"
  import { linkList, rankLinks, linkItem, headingList, sectionOf, headingItems } from "./links.js"

  // The picker's two triggers in the page itself: `[[`, which inserts a
  // wikilink, and a line that is a path (`./`, `../`, `~/` or `/`),
  // which inserts what a card or a listing names
  // (tasks/3-in-review/link-picker.md). The link bar is the third,
  // in Dialogs.svelte; all three share Picker.svelte and links.js.
  let { session } = $props()

  let dismissedAt = $state(null)
  let entries = $state([])
  let headings = $state([])
  // A build is the one thing that changes what the picker may offer,
  // so the asks run again after one (links.js caches them otherwise).
  let built = $state(0)

  $effect(() => onSiteChange(() => (built += 1)))

  /** The caret, when it is in a collapsed text selection. */
  const caret = $derived.by(() => {
    const selection = session?.selection
    if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null
    return { path: selection.path, offset: selection.anchor_offset, value: session.get(selection.path) }
  })

  /** `[[`, and what has been typed after it. */
  const wikilink = $derived.by(() => {
    if (!caret || !session.inspect(caret.path)?.mark_types?.includes("wikilink")) return null
    const before = caret.value.content.slice(0, caret.offset)
    const match = before.match(/(?<!!)\[\[([^\[\]\n|]*)$/)
    if (!match) return null
    const start = caret.offset - match[0].length
    return { trigger: "wikilink", query: match[1], start, key: `[[ ${caret.path.join(".")}:${start}` }
  })

  /**
   * A paragraph that is one path, with the caret at its end: a card, or
   * a listing once globs are picked too. A `/` path names what the
   * build publishes, so it is completed with urls; `./`, `../` and
   * `~/` name source files (writeRules.js, DIRECTIVE_PATH).
   */
  const directive = $derived.by(() => {
    if (!caret || caret.offset !== caret.value.content.length) return null
    const owner = session.get(caret.path.slice(0, -1))
    if (owner?.type !== "paragraph" || caret.value.marks?.length) return null
    const text = caret.value.content
    if (!DIRECTIVE_PATH.test(text)) return null
    const prefix = text.match(/^(\/|\.\.?\/|~\/)/)[1]
    return {
      trigger: prefix === "/" ? "url" : "path",
      prefix,
      query: text.slice(prefix.length),
      start: 0,
      key: `path ${caret.path.join(".")}`
    }
  })

  const open = $derived.by(() => {
    const state = wikilink ?? directive
    if (!state || dismissedAt === state.key) return null
    return state
  })

  // A page made since the last opening is in the list: the list is
  // dropped whenever a build happens (links.js).
  $effect(() => {
    const trigger = open?.trigger
    if (!trigger) return
    built
    linkList(trigger, app.path).then(result => (entries = result))
  })

  /** `[[Guide#` asks for that page's headings, so the first list stays small. */
  const section = $derived(open?.trigger === "wikilink" ? sectionOf(entries, open.query) : null)

  $effect(() => {
    const page = section?.page
    if (!page) return
    built
    headingList(page).then(result => (headings = result))
  })

  const items = $derived.by(() => {
    if (!open) return []
    if (section) return headingItems(headings, section.query)
    const ranked = rankLinks(entries, open.query).map(linkItem)
    if (open.trigger !== "wikilink") return ranked
    const typed = open.query.trim()
    const exact = entries.some(entry => entry.name.toLowerCase() === typed.toLowerCase())
    return typed && !exact ? [...ranked, { id: `create ${typed}`, kind: "create", name: `New page “${typed}”`, where: "" }] : ranked
  })

  const label = $derived(section ? "Link to a heading" : open?.trigger === "wikilink" ? "Link to a page" : "A page to show")

  /** The page's folder, which a `./` path is written from. */
  function folderOf(file) {
    return file?.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ""
  }

  /**
   * One page's file as a path from another's folder: `./post.md` in the
   * same folder, `../about.md` above it. The way an author writes one,
   * so what the picker inserts is what they would have typed.
   */
  function relativeTo(file, folder) {
    const to = file.split("/")
    const from = folder ? folder.split("/") : []
    const shared = from.findIndex((segment, index) => segment !== to[index])
    const common = shared === -1 ? from.length : shared
    const rest = to.slice(common).join("/")
    const up = from.length - common
    return up ? "../".repeat(up) + rest : `./${rest}`
  }

  /** What a directive line becomes when an entry is chosen. */
  function pathFor(entry, prefix) {
    if (prefix === "/") return entry.url
    if (prefix === "~/") return `~/${entry.file}`
    return relativeTo(entry.file, folderOf(app.path))
  }

  /** Replaces the typed `[[query` with a wikilink to the name. */
  function insertWikilink(name) {
    const { path, value } = caret
    const start = open.start
    const shift = caret.offset - start - name.length
    const id = session.generate_id()
    const marks = value.marks
      .filter(mark => mark.end_offset <= start || mark.start_offset >= caret.offset)
      .map(mark => mark.start_offset >= caret.offset ? { ...mark, start_offset: mark.start_offset - shift, end_offset: mark.end_offset - shift } : mark)
    const tr = session.tr
    tr.create({ id, type: "wikilink", target: name })
    tr.set(path, {
      ...value,
      content: value.content.slice(0, start) + name + value.content.slice(caret.offset),
      marks: [...marks, { start_offset: start, end_offset: start + name.length, node_id: id }].sort((a, b) => a.start_offset - b.start_offset)
    })
    const after = start + name.length
    tr.set_selection({ type: "text", path, anchor_offset: after, focus_offset: after })
    session.apply(tr)
  }

  /** Replaces the typed path with the one chosen: the line is the path. */
  function insertPath(text) {
    const { path, value } = caret
    const tr = session.tr
    tr.set(path, { ...value, content: text, marks: [] })
    tr.set_selection({ type: "text", path, anchor_offset: text.length, focus_offset: text.length })
    session.apply(tr)
  }

  async function choose(item) {
    if (item.heading) {
      const [name] = open.query.split("#")
      insertWikilink(`${name.trim()}#${item.heading.text}`)
      return
    }
    if (open.trigger !== "wikilink") {
      const text = pathFor(item.entry, open.prefix)
      if (text) insertPath(text)
      return
    }
    if (item.kind !== "create") {
      insertWikilink(item.entry.name)
      return
    }
    const typed = open.query.trim()
    insertWikilink(typed)
    const result = await command("editor-create", { folder: folderOf(app.path), title: typed }).catch(error => ({ error: "failed", message: error.message }))
    if (result.error) toast(result.message, "error")
    else toast(`Created ${result.path}.`)
  }
</script>

{#if open}
  <Picker {items} {label} at={open.query} onchoose={choose} ondismiss={() => (dismissedAt = open.key)} />
{/if}
