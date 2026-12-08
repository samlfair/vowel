<script>
  import { setContext, untrack } from "svelte"
  import { Svedit, KeyMapper } from "svedit"
  import { app, uploadImages } from "./app.svelte.js"
  import { turnInto } from "./transforms.js"
  import SlashMenu from "./SlashMenu.svelte"
  import FormatBar from "./FormatBar.svelte"
  import BlockHandle from "./BlockHandle.svelte"
  import Notes from "./Notes.svelte"

  // Mounted into section#content by main.js, after the rendered body is
  // taken out. Remounted whenever app.version changes (a rebuild of the
  // document from the file), so a session never outlives its document.
  const key_mapper = new KeyMapper()
  setContext("key_mapper", key_mapper)

  const session = $derived(app.session)
  let host = $state(null)

  // Markdown shortcuts at the start of a paragraph, as Notion takes them:
  // "# " is a heading, "- " a list, "> " a quote, "```" code, "---" a
  // divider. They only fire as the characters are typed, at the caret.
  // Headings by their markdown level: the page's title is its only h1,
  // so "# " is a level-2 heading too.
  const SHORTCUTS = [
    [/^#{1,2} $/, "heading2"],
    [/^### $/, "heading3"],
    [/^####+ $/, "heading4"],
    [/^[-*+] $/, "bulleted"],
    [/^1[.)] $/, "numbered"],
    [/^> $/, "quote"],
    [/^```$/, "code", true],
    [/^---$/, "divider", true],
    [/^\[!(note|tip|warning)\] $/i, null]
  ]

  // Inline marks typed as markdown become marks when they close:
  // **bold**, *italic* or _italic_, `code`, ~~struck~~, ==highlighted==.
  const INLINE = [
    [/(\*\*|__)([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "strong"],
    [/(?<![*_\w])([*_])([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "emphasis"],
    [/(`)([^`]+)`$/, "inline_code"],
    [/(~~)([^~\s](?:[^~]*[^~\s])?)~~$/, "strikethrough"],
    [/(==)([^=\s](?:[^=]*[^=\s])?)==$/, "highlight"]
  ]

  function inlineShortcut(selection) {
    const value = session.get(selection.path)
    const allowed = session.inspect(selection.path)?.mark_types ?? []
    const caret = selection.anchor_offset
    const before = value.content.slice(0, caret)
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

  $effect(() => {
    const doc = session?.doc
    const selection = session?.selection
    if (!doc || selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return
    untrack(() => {
      if (session.inspect(selection.path)?.mark_types?.length && inlineShortcut(selection)) return
      const ownerPath = selection.path.slice(0, -1)
      const owner = session.get(ownerPath)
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
        turnInto(session, { arrayPath: ownerPath.slice(0, -1), index: ownerPath.at(-1) }, kind ?? match[1].toLowerCase())
        return
      }
    })
  })

  // A link is a span while editing; clicking it edits it, and with ⌘ or
  // Ctrl it opens. A link inside a block shown as the page renders it
  // (a listing, a card) only opens with ⌘ or Ctrl.
  function onclick(event) {
    const link = event.target.closest?.(".vowel-link, [data-vowel-raw] a[href]")
    if (!link) return
    const href = link.dataset.href ?? link.getAttribute("href")
    if (event.metaKey || event.ctrlKey) {
      event.preventDefault()
      window.open(href, "_blank")
      return
    }
    if (link.classList.contains("vowel-link")) {
      window.dispatchEvent(new CustomEvent("vowel-edit-link"))
      return
    }
    event.preventDefault()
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
</script>

<svelte:window onkeydown={(event) => key_mapper.handle_keydown(event)} />

<div class="vowel-editor" bind:this={host} {onclick} ondropcapture={ondrop} {ondragover} role="presentation">
  {#key app.version}
    <Svedit {session} editable={true} path={[session.doc.document_id]} />
  {/key}
  <Notes />
</div>

<SlashMenu {session} />
<FormatBar {session} />
<BlockHandle {session} {host} />

<style>
  .vowel-editor {
    anchor-name: --vowel-editor;
    padding-inline-start: 0;
  }

  /* The blocks look as the page does: every rule here is about editing
     itself, never the page's typography. */
  .vowel-editor :global(.svedit),
  .vowel-editor :global([contenteditable]) {
    outline: none;
  }

  .vowel-editor :global([data-type="node_array"]) {
    --node-caret-boundary-x: --vowel-editor;
  }

  /* The theme spaces the content with gaps on flex columns (the
     typography sheet): section#content's blocks 2lh apart, a quote's
     and a callout's 1lh. Svedit's node arrays stand between them and
     their blocks, so they take the same layout. */
  .vowel-editor :global(.body-node-array) {
    display: flex;
    flex-direction: column;
    row-gap: 2lh;
  }

  .vowel-editor :global(:is(blockquote, aside) > [data-type="node_array"]) {
    display: flex;
    flex-direction: column;
    row-gap: 1lh;
  }

  .vowel-editor :global([data-placeholder]:empty::before),
  .vowel-editor :global(.placeholder) {
    color: color-mix(in oklab, currentColor 35%, transparent);
  }

  .vowel-editor :global(.vowel-list) {
    padding-inline-start: 1.5em;
  }

  .vowel-editor :global(li[data-type="node"]) {
    display: list-item;
  }

  .vowel-editor :global(.vowel-link) {
    color: var(--color-link, LinkText);
    text-decoration: underline;
    text-underline-offset: 0.15em;
    cursor: text;
  }

  .vowel-editor :global(.vowel-raw),
  .vowel-editor :global(.vowel-image) {
    position: relative;
    margin: 0;
    border-radius: 4px;
    outline: 1px solid transparent;
    transition: outline-color 120ms, background 120ms;
  }

  .vowel-editor :global(.vowel-raw:hover),
  .vowel-editor :global(.vowel-image:hover) {
    outline-color: color-mix(in oklab, currentColor 15%, transparent);
    background: color-mix(in oklab, currentColor 3%, transparent);
  }

  .vowel-editor :global(.vowel-raw-source) {
    margin: 0;
    padding: 0.75em 1em;
    font-size: 0.85em;
    white-space: pre-wrap;
    opacity: 0.75;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: 4px;
  }

  .vowel-editor :global(.vowel-raw-edit) {
    position: absolute;
    inset-block-start: 6px;
    inset-inline-end: 6px;
    padding: 2px 8px;
    font: 500 12px/1.6 system-ui, sans-serif;
    color: #37352f;
    background: #fff;
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
    box-shadow: 0 1px 2px rgb(15 15 15 / 0.1);
    opacity: 0;
    cursor: pointer;
    transition: opacity 120ms;
  }

  .vowel-editor :global(.vowel-raw:hover .vowel-raw-edit),
  .vowel-editor :global(.vowel-image:hover .vowel-raw-edit) {
    opacity: 1;
  }

  .vowel-editor :global(.vowel-image img) {
    max-inline-size: 100%;
    block-size: auto;
  }

  .vowel-editor :global(.vowel-image-empty) {
    padding: 2em;
    text-align: center;
    font: 14px system-ui, sans-serif;
    opacity: 0.6;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: 4px;
  }

  .vowel-editor :global(.vowel-code-bar) {
    display: flex;
    justify-content: flex-end;
    margin-block-end: -1.9em;
    padding: 4px 6px;
  }

  .vowel-editor :global(.vowel-code-bar button) {
    position: relative;
    z-index: 1;
    padding: 1px 6px;
    font: 12px system-ui, sans-serif;
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: 3px;
    opacity: 0.55;
    cursor: pointer;
  }

  .vowel-editor :global(.vowel-code-bar button:hover) {
    opacity: 1;
    background: color-mix(in oklab, currentColor 10%, transparent);
  }

  .vowel-editor :global(pre[data-type="property"]) {
    white-space: pre-wrap;
  }
</style>
