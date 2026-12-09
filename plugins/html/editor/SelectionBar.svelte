<script>
  import { ICONS } from "./icons.js"

  // Reading (per Sam, Dec 9): over selected text, a small toolbar of the
  // two marks a reader may make, strikethrough and highlight, which edit
  // the file as the format bar's would. Nothing else in the page changes.
  let { session } = $props()

  const selection = $derived(session?.selection)
  const ranged = $derived(selection?.type === "text" && selection.anchor_offset !== selection.focus_offset)
  const allowed = $derived(ranged ? session.inspect(selection.path)?.mark_types ?? [] : [])
  const marks = $derived.by(() => {
    if (!ranged) return new Set()
    return new Set(session.selected_marks?.map(mark => mark.node?.type ?? session.get(mark.node_id)?.type) ?? [])
  })

  const MARKS = [
    { type: "strikethrough", name: "Strikethrough", title: "Strikethrough (⌘⇧X)", keys: "Meta+Shift+X" },
    { type: "highlight", name: "Highlight", title: "Highlight (⌘⇧H)", keys: "Meta+Shift+H" }
  ]
  const shown = $derived(MARKS.filter(mark => allowed.includes(mark.type)))

  // Above the selection, in the page's coordinates, so it scrolls with it.
  let position = $state(null)
  $effect(() => {
    if (!ranged) return (position = null)
    selection.anchor_offset
    selection.focus_offset
    requestAnimationFrame(() => {
      const range = window.getSelection()?.rangeCount ? window.getSelection().getRangeAt(0) : null
      const rect = range?.getBoundingClientRect()
      if (!rect?.width) return (position = null)
      position = { top: rect.top + window.scrollY, left: rect.left + rect.width / 2 + window.scrollX }
    })
  })

  function toggle(type) {
    const tr = session.tr
    tr.toggle_mark(type)
    session.apply(tr)
  }

  // A press keeps the selection; the buttons act on click.
  const keep = (event) => event.preventDefault()
</script>

{#if position && shown.length}
  <div class="vowel-selection-bar vowel-surface" data-vowel-client role="toolbar" aria-label="Mark the selection" style="top: {position.top}px; left: {position.left}px">
    {#each shown as mark}
      <button type="button" class="vowel-button icon-only" title={mark.title} aria-label={mark.name} aria-keyshortcuts={mark.keys} aria-pressed={marks.has(mark.type)} onmousedown={keep} onclick={() => toggle(mark.type)}>{@html ICONS[mark.type]}</button>
    {/each}
  </div>
{/if}

<style>
  .vowel-selection-bar {
    position: absolute;
    z-index: 1600;
    display: flex;
    gap: 0.125em;
    padding: 0.25em;
    translate: -50% calc(-100% - 0.5em);

    & .vowel-button {
      border-radius: max(0px, calc(var(--borderradius-loose, 0.5em) - 0.25em));
    }

    & [aria-pressed=true] {
      background: color-mix(in oklab, currentColor 12%, transparent);
    }
  }
</style>
