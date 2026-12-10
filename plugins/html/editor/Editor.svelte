<script>
  import { setContext, untrack } from "svelte"
  import { Svedit, KeyMapper } from "svedit"
  import { app, uploadImages, save, dirtyState } from "./app.svelte.js"
  import { turnInto } from "./transforms.js"
  import { citationText } from "./model.js"
  import FormatBar from "./FormatBar.svelte"
  import BlockHandle from "./BlockHandle.svelte"
  import Notes from "./Notes.svelte"
  import LinkMenu from "./LinkMenu.svelte"
  import SelectionBar from "./SelectionBar.svelte"
  import { openInternal } from "./pages.js"
  import { ui } from "./store.svelte.js"
  import { typedAtCaret, typeBlock } from "./typed.js"

  // Mounted by main.js where section#content was, and with no element of
  // its own: the page's blocks are section#content's children again
  // (nodes/Page.svelte), inside Svedit's two root elements. Remounted whenever app.version changes (a rebuild of the
  // document from the file), so a session never outlives its document.
  const key_mapper = new KeyMapper()
  setContext("key_mapper", key_mapper)

  const session = $derived(app.session)

  // Reading (per Sam, Dec 9): the page as it is, with no editing but
  // strikethrough and highlight on a selection. Svedit stays editable
  // underneath, so a selection is the document's and those two marks
  // save as any edit does; everything that would change the text is
  // stopped before Svedit sees it.
  const reading = app.mode === "read"

  /** In reading, the keys that move, select and copy, and the two marks; no other. */
  function readOnlyKeys(event) {
    if (!reading || !event.target.closest?.(".svedit")) return
    const command = event.metaKey || event.ctrlKey
    const key = event.key.toLowerCase()
    const moves = /^(arrow|page|home|end|escape|tab|shift|meta|control|alt)/i.test(event.key)
    const copies = command && !event.shiftKey && (key === "c" || key === "a")
    const undoes = command && (key === "z" || key === "y")
    const marks = command && event.shiftKey && (key === "x" || key === "h")
    if (moves || copies || marks || undoes) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  // Nor typing that comes another way: an input method, autocorrect, a
  // paste, a cut or a drop.
  $effect(() => {
    if (!reading) return
    const stop = (event) => {
      if (!event.target.closest?.(".svedit")) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const types = ["beforeinput", "paste", "cut", "drop", "dragstart"]
    for (const type of types) document.addEventListener(type, stop, true)
    return () => {
      for (const type of types) document.removeEventListener(type, stop, true)
    }
  })

  // Markdown shortcuts at the start of a paragraph, as Notion takes them:
  // "# " is a heading, "- " a list, "[ ] " a to-do, "> " a quote,
  // "---" a divider. They only fire as the characters are typed, at the
  // caret. An alert and a code block wait for Enter (typed.js), so the
  // marker's line can hold an alert's title or a code block's language. Headings by
  // their markdown level: the page's title is its only h1, so "# " is a
  // level-2 heading too. Any other block is made by Enter (typed.js).
  const SHORTCUTS = [
    [/^#{1,2} $/, "heading2"],
    [/^### $/, "heading3"],
    [/^#### $/, "heading4"],
    [/^(#{5,6}) $/, "heading"],
    [/^\[([ xX]?)\] $/, "todo"],
    [/^[-*+] $/, "bulleted"],
    [/^(\d+)[.)] $/, "numbered"],
    [/^> $/, "quote"],
    [/^(---|\*\*\*|___)$/, "divider", true]
  ]

  /**
   * What a shortcut's match sets besides its kind: a heading's level, a
   * to-do's check, a list's first number.
   */
  function refine(place, kind, match) {
    const blockPath = [...place.arrayPath, place.index]
    const sets = {
      heading: () => [[["level"], match[1].length]],
      todo: () => (match[1].trim() ? [[["items", 0, "checked"], true]] : []),
      numbered: () => (Number(match[1]) !== 1 ? [[["start"], Number(match[1])]] : [])
    }[kind]?.() ?? []
    if (!sets.length) return
    const tr = session.tr
    for (const [key, value] of sets) tr.set([...blockPath, ...key], value)
    session.apply(tr)
  }

  /** The kind turnInto makes for a shortcut's kind. */
  const BUILDS = { heading: "heading4" }

  // Inline marks typed as markdown become marks when they close:
  // **bold**, *italic* or _italic_, `code`, ~~struck~~, ==highlighted==.
  const INLINE = [
    [/(\*\*|__)([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "strong"],
    [/(?<![*_\w])([*_])([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "emphasis"],
    [/(`)([^`]+)`$/, "inline_code"],
    [/(~~)([^~\s](?:[^~]*[^~\s])?)~~$/, "strikethrough"],
    [/(==)([^=\s](?:[^=]*[^=\s])?)==$/, "highlight"]
  ]

  /**
   * Marks a range of text that is typed out, replacing it with `shown`:
   * a closed `[[wikilink]]` becomes its label, a `#tag` stays itself.
   */
  function markTyped(selection, value, start, end, shown, mark, caretAfter) {
    if (value.marks.some(existing => existing.end_offset > start && existing.start_offset < end)) return false
    const shift = end - start - shown.length
    const content = value.content.slice(0, start) + shown + value.content.slice(end)
    const marks = value.marks.map(existing => existing.start_offset >= end ? { ...existing, start_offset: existing.start_offset - shift, end_offset: existing.end_offset - shift } : existing)
    const id = session.generate_id()
    const tr = session.tr
    tr.create({ id, ...mark })
    tr.set(selection.path, { ...value, content, marks: [...marks, { start_offset: start, end_offset: start + shown.length, node_id: id }].sort((a, b) => a.start_offset - b.start_offset) })
    const caret = caretAfter - shift
    tr.set_selection({ type: "text", path: selection.path, anchor_offset: caret, focus_offset: caret })
    session.apply(tr)
    return true
  }

  function inlineShortcut(selection) {
    const value = session.get(selection.path)
    const allowed = session.inspect(selection.path)?.mark_types ?? []
    const caret = selection.anchor_offset
    const before = value.content.slice(0, caret)

    // `[[Name]]` or `[[Name|words]]` closed: a wikilink showing its words.
    const wikilink = allowed.includes("wikilink") && before.match(/(?<!!)\[\[([^\[\]\n|]+)(?:\|([^\[\]\n]+))?\]\]$/)
    if (wikilink) {
      const start = caret - wikilink[0].length
      return markTyped(selection, value, start, caret, wikilink[2] ?? wikilink[1].trim(), { type: "wikilink", target: wikilink[1].trim() }, caret)
    }
    // `[^label]` closed: a footnote showing its label, or a citation,
    // `[^source|comment]`, showing its comment or its source's name.
    const footnote = allowed.includes("footnote") && before.match(/\[\^([^\[\]\s|]+)(?:\|([^\[\]]+))?\]$/)
    if (footnote) {
      const start = caret - footnote[0].length
      const cited = /^(https?:\/\/|~\/|\.\.?\/)/.test(footnote[1])
      const mark = cited ? { type: "footnote", source: footnote[1], comment: footnote[2]?.trim() ?? "" } : { type: "footnote" }
      const shown = cited ? citationText(footnote[1], footnote[2] ?? "") : footnote[1]
      return markTyped(selection, value, start, caret, shown, mark, caret)
    }
    // `#tag` ended by a space or punctuation, as the build reads one.
    const hashtag = allowed.includes("hashtag") && before.match(/(?:^|\s)(#[\w\-\/]*\w)[^\w\-\/]$/)
    if (hashtag) {
      const end = caret - 1
      const start = end - hashtag[1].length
      if (markTyped(selection, value, start, end, hashtag[1], { type: "hashtag" }, caret)) return true
    }
    for (const [pattern, type] of INLINE) {
      if (!allowed.includes(type)) continue
      const match = before.match(pattern)
      if (!match) continue
      const delimiter = match[1].length
      const start = caret - match[0].length
      const innerEnd = start + match[2].length
      if (value.marks.some(mark => mark.end_offset > start && mark.start_offset < caret)) continue
      const content = value.content.slice(0, start) + match[2] + value.content.slice(caret)
      const shift = delimiter * 2
      const marks = value.marks.map(mark => mark.start_offset >= caret ? { ...mark, start_offset: mark.start_offset - shift, end_offset: mark.end_offset - shift } : mark)
      const id = session.generate_id()
      const tr = session.tr
      tr.create({ id, type })
      tr.set(selection.path, { ...value, content, marks: [...marks, { start_offset: start, end_offset: innerEnd, node_id: id }].sort((a, b) => a.start_offset - b.start_offset) })
      tr.set_selection({ type: "text", path: selection.path, anchor_offset: innerEnd, focus_offset: innerEnd })
      session.apply(tr)
      return true
    }
    return false
  }

  // Shortcuts are for typing: a caret moved after "**bold**" or "#tag"
  // that was already there changes nothing.
  let typedIn = null

  $effect(() => {
    const doc = session?.doc
    const selection = session?.selection
    if (!doc || selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return
    const changed = typedIn !== null && typedIn !== doc
    typedIn = doc
    if (!changed) return
    untrack(() => {
      if (session.inspect(selection.path)?.mark_types?.length && inlineShortcut(selection)) return
      const ownerPath = selection.path.slice(0, -1)
      const owner = session.get(ownerPath)
      if (owner?.type === "list_item") return taskShortcut(ownerPath, owner, selection)
      if (owner?.type !== "paragraph") return
      const text = owner.content.content
      const prefix = text.slice(0, selection.anchor_offset)
      for (const [pattern, kind, whole] of SHORTCUTS) {
        const match = prefix.match(pattern)
        if (!match || (whole && text !== prefix)) continue
        const shift = prefix.length
        const tr = session.tr
        tr.set([...ownerPath, "content"], {
          ...owner.content,
          content: text.slice(shift),
          marks: owner.content.marks
            .map(mark => ({ ...mark, start_offset: mark.start_offset - shift, end_offset: mark.end_offset - shift }))
            .filter(mark => mark.start_offset >= 0)
        })
        tr.set_selection({ type: "text", path: selection.path, anchor_offset: 0, focus_offset: 0 })
        session.apply(tr)
        const place = { arrayPath: ownerPath.slice(0, -1), index: ownerPath.at(-1) }
        turnInto(session, place, BUILDS[kind] ?? kind)
        refine(place, kind, match)
        return
      }
    })
  })

  /** "[ ] " or "[x] " at the start of a list item makes it a to-do. */
  function taskShortcut(ownerPath, owner, selection) {
    const prefix = owner.content.content.slice(0, selection.anchor_offset)
    const match = !owner.task && prefix.match(/^\[([ xX]?)\] $/)
    if (!match) return
    const shift = prefix.length
    const tr = session.tr
    tr.set([...ownerPath, "content"], {
      ...owner.content,
      content: owner.content.content.slice(shift),
      marks: owner.content.marks
        .map(mark => ({ ...mark, start_offset: mark.start_offset - shift, end_offset: mark.end_offset - shift }))
        .filter(mark => mark.start_offset >= 0)
    })
    tr.set([...ownerPath, "task"], true)
    tr.set([...ownerPath, "checked"], Boolean(match[1].trim()))
    tr.set_selection({ type: "text", path: selection.path, anchor_offset: 0, focus_offset: 0 })
    session.apply(tr)
  }

  /** Enter at the end of a paragraph typed as a block makes the block. */
  function onEnter(event) {
    if (event.key !== "Enter" || event.isComposing || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return
    if (!event.target.closest?.(".svedit") || event.target.closest(".vowel-block-bar")) return
    const typed = typedAtCaret(session)
    if (!typed) return
    event.preventDefault()
    event.stopImmediatePropagation()
    typeBlock(session, typed)
  }

  // A click on a link follows it, as on the page, after saving: a
  // wikilink or hashtag to its page (or to making it), a link to this
  // site in place, and one to another site in a new tab. With ⌘ or Ctrl
  // any link opens in a new tab. A link's text and address are edited
  // with ⌘K or the format bar.
  function onclick(event) {
    // A footnote opens its link and label to edit.
    const note = event.target.closest?.(".vowel-footnote")
    if (note && !reading) {
      const path = note.closest("[data-path]")?.dataset.path.split("__").map(part => (/^\d+$/.test(part) ? Number(part) : part))
      window.dispatchEvent(new CustomEvent("vowel-edit-footnote", { detail: { id: note.dataset.nodeId, path } }))
      return
    }
    const internal = event.target.closest?.(".vowel-wikilink, .vowel-hashtag")
    if (internal) {
      event.preventDefault()
      openInternal(internal)
      return
    }
    const link = event.target.closest?.(".vowel-link, [data-vowel-raw] a[href]")
    if (!link) return
    const href = link.dataset.href ?? link.getAttribute("href")
    if (!href) return
    event.preventDefault()
    const url = new URL(href, location.href)
    if (event.metaKey || event.ctrlKey || url.origin !== location.origin || link.target === "_blank") {
      window.open(url.href, "_blank", "noopener")
      return
    }
    follow(url.href)
  }

  async function follow(href) {
    if (dirtyState()) await save()
    location.href = href
  }

  // Files dropped onto the page are uploaded beside it.
  function ondrop(event) {
    const files = [...(event.dataTransfer?.files ?? [])]
    if (!files.length) return
    event.preventDefault()
    event.stopPropagation()
    uploadImages(files)
  }

  function ondragover(event) {
    if (event.dataTransfer?.types?.includes("Files")) event.preventDefault()
  }

  // Whether focus is in the page's text, a block's bar included, for
  // the bars (BlockBar.svelte). A click on nothing focusable is a
  // focusout with no next element.
  $effect(() => {
    const track = (event) => {
      const next = event.type === "focusin" ? event.target : event.relatedTarget
      ui.typing = Boolean(next?.closest?.(".svedit-canvas"))
    }
    document.addEventListener("focusin", track)
    document.addEventListener("focusout", track)
    return () => {
      document.removeEventListener("focusin", track)
      document.removeEventListener("focusout", track)
    }
  })

  // The editor has no element of its own to listen on, so these listen
  // on the document, for events inside Svedit's root.
  $effect(() => {
    const inside = (handler) => (event) => { if (event.target.closest?.(".svedit")) handler(event) }
    const listeners = [["click", inside(onclick), false], ["drop", inside(ondrop), true], ["dragover", inside(ondragover), false]]
    for (const [type, listener, capture] of listeners) document.addEventListener(type, listener, capture)
    return () => {
      for (const [type, listener, capture] of listeners) document.removeEventListener(type, listener, capture)
    }
  })
</script>

<svelte:window onkeydowncapture={(event) => { readOnlyKeys(event); if (!event.defaultPrevented) onEnter(event) }} onkeydown={(event) => key_mapper.handle_keydown(event)} />

{#key app.version}
  <Svedit {session} editable={true} path={[session.doc.document_id]} />
{/key}
{#if reading}
  <SelectionBar {session} />
{:else}
  <Notes />
  <LinkMenu {session} />
  <FormatBar {session} />
  <BlockHandle {session} />
{/if}

<style>
  /* Svedit's root takes section#content's place in <main>, so it takes
     page.css's rule for it too. Svedit names every element of its own
     as an anchor, inline, so the caret's boundary is its root. */
  :global(main>.svedit) {
    min-inline-size: 0;
    anchor-name: --vowel-editor;
  }

  /* Svedit's accent, which it reads and never sets: without it a text
     selection had no color at all. The theme's link color, else the
     system's selection color. Svedit's dashed markers between blocks
     stay unpainted, as they were: the handle's "+" adds a block, and the
     page should look as it is published. */
  :global(.svedit) {
    --editing: var(--color-link-body, Highlight);
    --editing-muted: color-mix(in oklab, var(--editing) 28%, transparent);
    --editing-stroke: var(--editing);
    --node-caret-gap-color: transparent;
  }

  /* The blocks look as the page does: every rule here is about editing
     itself, never the page's typography. */
  :global(.svedit),
  :global(.svedit [contenteditable]) {
    outline: none;
  }

  :global(.svedit [data-type="node_array"]) {
    --node-caret-boundary-x: --vowel-editor;
  }

  /* The theme lays out a list's items, and a quote's and an alert's
     blocks, as a flex column with a gap. Svedit's node array stands
     between them and their blocks, so it takes the same layout, and
     the gap the theme (or the author) gave its parent. section#content
     is a node array itself, and needs nothing. */
  :global(.svedit :is(blockquote, aside, ul, ol) > [data-type="node_array"]) {
    display: flex;
    flex-direction: column;
    gap: inherit;
  }

  :global(.svedit [data-placeholder]:empty::before),
  :global(.svedit .placeholder) {
    color: color-mix(in oklab, currentColor 35%, transparent);
  }

  :global(.svedit li[data-type="node"]) {
    display: list-item;
  }

  :global(.svedit :is(.vowel-wikilink, .vowel-hashtag)) {
    color: var(--color-link-body, LinkText);
    text-decoration: underline;
    text-decoration-color: color-mix(in oklab, currentColor 35%, transparent);
    text-underline-offset: 0.2em;
    cursor: text;
  }

  /* A footnote shows its label, raised, as the page shows its number. */
  :global(.svedit sup.vowel-footnote) {
    color: var(--color-link-body, LinkText);
  }

  :global(.svedit .vowel-wikilink.unresolved) {
    text-decoration-style: dashed;
    opacity: 0.75;
  }

  :global(.svedit .vowel-link) {
    color: var(--color-link, LinkText);
    text-decoration: underline;
    text-underline-offset: 0.15em;
    cursor: text;
  }

  :global(.svedit .vowel-raw),
  :global(.svedit .vowel-image) {
    position: relative;
    margin: 0;
    border-radius: 4px;
    outline: 1px solid transparent;
    transition: outline-color 120ms, background 120ms;
  }

  :global(.svedit .vowel-raw:hover),
  :global(.svedit .vowel-image:hover) {
    outline-color: color-mix(in oklab, currentColor 15%, transparent);
    background: color-mix(in oklab, currentColor 3%, transparent);
  }

  :global(.svedit .vowel-raw-source) {
    margin: 0;
    padding: 0.75em 1em;
    font-size: 0.85em;
    white-space: pre-wrap;
    opacity: 0.75;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: 4px;
  }

  :global(.svedit .vowel-raw-edit) {
    position: absolute;
    inset-block-start: 6px;
    inset-inline-end: 6px;
    padding: 4px 10px;
    font: inherit;
    font-weight: 500;
    color: var(--color-text-body, CanvasText);
    background: var(--color-background-menu, Canvas);
    border: 1px solid color-mix(in oklab, currentColor 16%, transparent);
    border-radius: 4px;
    box-shadow: 0 1px 2px rgb(15 15 15 / 0.1);
    opacity: 0;
    cursor: pointer;
    transition: opacity 120ms;
  }

  /* Shown on hover where there is a pointer, and to the keyboard;
     always on a touch screen. */
  :global(.svedit .vowel-raw:hover .vowel-raw-edit),
  :global(.svedit .vowel-image:hover .vowel-raw-edit),
  :global(.svedit .vowel-raw-edit:focus-visible) {
    opacity: 1;
  }

  @media (hover: none) {
    :global(.svedit .vowel-raw-edit) {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.svedit .vowel-raw),
    :global(.svedit .vowel-image),
    :global(.svedit .vowel-raw-edit) {
      transition: none;
    }
  }

  :global(.svedit .vowel-image img) {
    max-inline-size: 100%;
    block-size: auto;
  }

  :global(.svedit .vowel-image-empty) {
    padding: 2em;
    text-align: center;
    font: inherit;
    opacity: 0.6;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: 4px;
  }

  /* A block's options (BlockBar.svelte): a bar anchored above the
     block, shown while the pointer, focus, the caret or the selection is
     in it. It is placed on the block's own anchor, which Svedit names
     after its path: Svedit keeps every node static, so no node can be
     the bar's containing block. Its surface is the menubar's
     (.vowel-surface, chrome.js). */
  :global(.svedit .vowel-block-bar) {
    position: absolute;
    z-index: 3;
    position-area: block-start span-inline-end;
    margin-block-end: 8px;
    display: flex;
    gap: 1ch;
    align-items: center;
    max-inline-size: anchor-size(inline);
    padding: 0.5em 1ch;
    font: 0.875rem/1.4 system-ui, sans-serif;
    font-style: normal;
    font-weight: normal;
    letter-spacing: normal;
    text-transform: none;
    white-space: nowrap;
    color: color-mix(in oklab, var(--color-text-body, CanvasText) 75%, transparent);
    /* Transparent, not hidden, so Tab and the block menu's Options can
       focus it, which shows it. Hidden after a pause, so a pointer that
       strays on its way to the bar doesn't lose it. */
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s 0.3s;

    /* This strip fills the gap to the block, so the pointer stays over
       the block on its way up. */
    &::after {
      content: "";
      position: absolute;
      inset-inline: 0;
      inset-block-start: 100%;
      block-size: 12px;
    }

    & label {
      display: flex;
      gap: 6px;
      align-items: center;
    }

    & input {
      font: inherit;
    }
  }

  :global(.svedit :is(:hover, :focus-within)>.vowel-block-bar),
  :global(.svedit .vowel-block-bar.active),
  :global(.svedit .vowel-block-bar:focus-within) {
    opacity: 1;
    pointer-events: auto;
    transition-delay: 0s;
  }

</style>
