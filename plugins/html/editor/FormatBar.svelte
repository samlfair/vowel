<script>
  import { ICONS } from "./icons.js"
  import { BLOCK_KINDS, blockAt, clearMarks } from "./transforms.js"
  import { chooseKind, editLink, footnote } from "./actions.js"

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

  let kinds = $state(null)
  let kindsOpen = $state(false)
  const kindsDisabled = $derived(owner?.type !== "paragraph" && owner?.type !== "heading")

  const turnable = BLOCK_KINDS.filter(kind => !["divider", "listing", "image", "card", "preview", "table"].includes(kind.id))

  async function turn(kind) {
    kinds?.hidePopover()
    const place = blockAt(session.selection)
    if (!place) return
    await chooseKind(session, place, kind.id)
  }

  /** Into the dock, after the mode switch (main.js) and before the page menu. */
  function dock(element) {
    const bar = document.querySelector(".vowel-dock")
    const toggle = bar?.querySelector(":scope > .vowel-mode")
    if (toggle) toggle.after(element)
    else bar?.prepend(element)
  }

  // A press keeps the caret in the page: the buttons act on click, so
  // the keyboard can use them too.
  const keep = (event) => event.preventDefault()

  /** A button that does nothing now is still in the toolbar's order. */
  const idle = (event) => event.currentTarget.ariaDisabled === "true"

  /**
   * The kinds menu: opened from the keyboard, it takes focus, and the
   * arrows move through it; Escape closes it, back to its button.
   */
  function ontoggle(event) {
    kindsOpen = event.newState === "open"
    if (event.newState !== "open" || document.activeElement?.id !== "vowel-kind") return
    kinds.querySelector("button")?.focus()
  }

  function onkindskey(event) {
    const items = [...kinds.querySelectorAll("button")]
    const at = items.indexOf(document.activeElement)
    const steps = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }
    if (!(event.key in steps)) return
    event.preventDefault()
    items.at(steps[event.key] % items.length)?.focus()
  }

  // Each mark's name, its tooltip with its shortcut, and the shortcut
  // as aria-keyshortcuts spells it.
  const MARKS = [
    { type: "strong", label: "B", name: "Bold", title: "Bold (⌘B)", keys: "Meta+B", style: "font-weight: 700" },
    { type: "emphasis", label: "i", name: "Italic", title: "Italic (⌘I)", keys: "Meta+I", style: "font-style: italic" },
    { type: "strikethrough", label: "S", name: "Strikethrough", title: "Strikethrough (⌘⇧X)", keys: "Meta+Shift+X", style: "text-decoration: line-through" },
    { type: "inline_code", icon: "inlineCode", name: "Code", title: "Code (⌘E)", keys: "Meta+E" },
    { type: "highlight", icon: "highlight", name: "Highlight", title: "Highlight (⌘⇧H)", keys: "Meta+Shift+H" }
  ]
</script>

<div class="vowel-format" data-vowel-client role="group" aria-label="Formatting" {@attach dock}>
  <div class="turn vowel-group">
    <button type="button" id="vowel-kind" class="kind" aria-haspopup="menu" aria-expanded={kindsOpen} aria-disabled={kindsDisabled} commandfor={kindsDisabled ? null : "vowel-kinds"} command="toggle-popover" onmousedown={keep}>{kindLabel} <span aria-hidden="true">▾</span></button>
    <div id="vowel-kinds" class="vowel-menu dropdown" popover="auto" role="menu" tabindex="-1" aria-labelledby="vowel-kind" bind:this={kinds} {ontoggle} onkeydown={onkindskey}>
      {#each turnable as kind}
        <button type="button" role="menuitem" onmousedown={keep} onclick={() => turn(kind)}><span class="icon">{@html ICONS[kind.icon]}</span>{kind.label}</button>
      {/each}
    </div>
  </div>
  <div class="vowel-group">
    {#each MARKS as mark}
      <button type="button" class="mark" title={mark.title} aria-label={mark.name} aria-keyshortcuts={mark.keys} aria-pressed={marks.has(mark.type)} aria-disabled={!ranged || !allowed.includes(mark.type)} onmousedown={keep} onclick={(event) => { if (!idle(event)) toggle(mark.type) }}>{#if mark.icon}{@html ICONS[mark.icon]}{:else}<span style={mark.style} aria-hidden="true">{mark.label}</span>{/if}</button>
    {/each}
  </div>
  <div class="vowel-group">
    <button type="button" class="mark" title="Link (⌘K)" aria-label="Link" aria-keyshortcuts="Meta+K" aria-pressed={marks.has("link")} aria-disabled={!ranged || !allowed.includes("link")} onmousedown={keep} onclick={(event) => { if (!idle(event)) editLink(session) }}>{@html ICONS.link}</button>
    <button type="button" class="mark" title="Footnote" aria-label="Footnote" aria-disabled={!inText || !allowed.includes("footnote")} onmousedown={keep} onclick={(event) => { if (!idle(event)) footnote(session) }}>{@html ICONS.footnote}</button>
    <button type="button" class="mark" title="Clear formatting" aria-label="Clear formatting" aria-disabled={!ranged} onmousedown={keep} onclick={(event) => { if (!idle(event)) clearMarks(session) }}>{@html ICONS.clear}</button>
  </div>
</div>

<style>
  button {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    min-inline-size: 1.75em;
    min-block-size: 2em;
    justify-content: center;
    padding: 0 0.55em;
    font: inherit;
    font-weight: 500;
    color: inherit;
    background: none;
    border: 0;
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--editing, Highlight);
      outline-offset: -2px;
    }
  }

  @media (hover: hover) {
    button:hover:not([aria-disabled=true]) {
      background: color-mix(in oklab, currentColor 8%, transparent);
    }
  }

  /* A mark that is on: the link color, and a fill, since color alone
     doesn't say so. */
  .mark[aria-pressed=true] {
    color: var(--color-link-body, LinkText);
    background: color-mix(in oklab, currentColor 12%, transparent);
  }

  button[aria-disabled=true] {
    opacity: 0.35;
    cursor: default;
  }

  /* The bar is at the bottom, so its menu opens above its button. */
  .kind {
    anchor-name: --vowel-kind;
  }

  .dropdown {
    position-anchor: --vowel-kind;
    position-area: block-start span-inline-end;
    position-try-fallbacks: flip-inline;
    inset: auto;
    margin: 0 0 0.5em;
    inline-size: 14em;

    /* .vowel-menu's grid would show it closed. */
    &:not(:popover-open) {
      display: none;
    }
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
