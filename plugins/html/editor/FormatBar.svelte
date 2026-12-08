<script>
  import { ICONS } from "./icons.js"
  import { BLOCK_KINDS, blockAt, clearMarks } from "./transforms.js"
  import { chooseKind, editLink, insertFootnote } from "./actions.js"

  // At the bottom of the window while editing: the caret's block kind,
  // and the marks, which apply to selected text.
  let { session } = $props()

  const selection = $derived(session?.selection)
  const inText = $derived(selection?.type === "text")
  const ranged = $derived(inText && selection.anchor_offset !== selection.focus_offset)
  const owner = $derived(inText ? session.get(selection.path.slice(0, -1)) : null)
  const marks = $derived.by(() => {
    if (!ranged) return new Set()
    return new Set(session.selected_marks?.map(mark => mark.node?.type ?? session.get(mark.node_id)?.type) ?? [])
  })
  const allowed = $derived(inText ? session.inspect(selection.path)?.mark_types ?? [] : [])

  function toggle(type) {
    const tr = session.tr
    tr.toggle_mark(type)
    session.apply(tr)
  }

  const kindLabel = $derived.by(() => {
    if (!owner) return "Paragraph"
    if (owner.type === "heading") return `Heading ${Math.max(1, owner.level - 1)}`
    if (owner.type === "list_item") return "List"
    return "Paragraph"
  })

  let menuOpen = $state(false)
  const turnable = BLOCK_KINDS.filter(kind => !["divider", "listing", "image", "card", "preview", "table"].includes(kind.id))

  async function turn(kind) {
    menuOpen = false
    const place = blockAt(session.selection)
    if (!place) return
    await chooseKind(session, place, kind.id)
  }

  /** Into the dock beside the page menu (main.js), first. */
  function dock(element) {
    document.querySelector(".vowel-dock")?.prepend(element)
  }

  const MARKS = [
    { type: "strong", label: "B", title: "Bold (⌘B)", style: "font-weight: 700" },
    { type: "emphasis", label: "i", title: "Italic (⌘I)", style: "font-style: italic" },
    { type: "strikethrough", label: "S", title: "Strikethrough (⌘⇧X)", style: "text-decoration: line-through" },
    { type: "inline_code", icon: "inlineCode", title: "Code (⌘E)" },
    { type: "highlight", icon: "highlight", title: "Highlight (⌘⇧H)" }
  ]
</script>

<div class="vowel-format" data-vowel-client role="group" aria-label="Formatting" {@attach dock}>
  <div class="turn">
    <button type="button" class="kind" disabled={owner?.type !== "paragraph" && owner?.type !== "heading"} onmousedown={(event) => { event.preventDefault(); menuOpen = !menuOpen }}>{kindLabel} ▾</button>
    {#if menuOpen}
      <div class="vowel-menu dropdown">
        {#each turnable as kind}
          <button type="button" onmousedown={(event) => { event.preventDefault(); turn(kind) }}><span class="icon">{@html ICONS[kind.icon]}</span>{kind.label}</button>
        {/each}
      </div>
    {/if}
  </div>
  <span class="divider"></span>
  {#each MARKS as mark}
    <button type="button" class="mark" class:on={marks.has(mark.type)} title={mark.title} aria-label={mark.title} disabled={!ranged || !allowed.includes(mark.type)} onmousedown={(event) => { event.preventDefault(); toggle(mark.type) }}>{#if mark.icon}{@html ICONS[mark.icon]}{:else}<span style={mark.style}>{mark.label}</span>{/if}</button>
  {/each}
  <span class="divider"></span>
  <button type="button" class="mark link" class:on={marks.has("link")} title="Link (⌘K)" disabled={!ranged || !allowed.includes("link")} onmousedown={(event) => { event.preventDefault(); editLink(session) }}>{@html ICONS.link}</button>
  <button type="button" class="mark" title="Footnote" aria-label="Footnote" disabled={!inText || !allowed.includes("footnote")} onmousedown={(event) => { event.preventDefault(); insertFootnote(session) }}>{@html ICONS.footnote}</button>
  <button type="button" class="mark" title="Clear formatting" aria-label="Clear formatting" disabled={!ranged} onmousedown={(event) => { event.preventDefault(); clearMarks(session) }}>{@html ICONS.clear}</button>
</div>

<style>
  .vowel-format {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-inline-size: 28px;
    block-size: 32px;
    justify-content: center;
    padding: 0 9px;
    font: inherit;
    font-weight: 500;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  button:hover {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .mark.on {
    color: var(--color-link-body, LinkText);
  }

  .divider {
    inline-size: 1px;
    block-size: 20px;
    margin-inline: 3px;
    background: color-mix(in oklab, currentColor 16%, transparent);
  }

  .turn {
    position: relative;
  }

  /* The bar is at the bottom, so its menu opens upward. */
  .dropdown {
    position: absolute;
    inset-block-end: calc(100% + 0.5em);
    inset-inline-start: 0;
    display: grid;
    inline-size: 220px;
    padding: 4px;
  }

  button:disabled {
    opacity: 0.35;
    cursor: default;
  }

  .dropdown button {
    justify-content: flex-start;
    font-weight: 400;
  }

  .icon {
    display: flex;
    justify-content: center;
    inline-size: 1.5em;
    opacity: 0.55;
  }
</style>
