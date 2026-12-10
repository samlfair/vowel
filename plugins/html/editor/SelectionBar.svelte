<script>
  import { ICONS } from "./icons.js"

  // Reading (per Sam, Dec 9): a small toolbar over the text. Over a
  // selection, the two marks a reader may make, strikethrough and
  // highlight; over one of those marks, with the caret in it or the
  // pointer on it, a button to take it away. Each edits the file as the
  // format bar's would. Nothing else in the page changes.
  let { session } = $props()

  const MARKS = [
    { type: "strikethrough", name: "Strikethrough", title: "Strikethrough (⌘⇧X)", keys: "Meta+Shift+X" },
    { type: "highlight", name: "Highlight", title: "Highlight (⌘⇧H)", keys: "Meta+Shift+H" }
  ]
  const READER_MARKS = new Set(MARKS.map(mark => mark.type))

  const selection = $derived(session?.selection)
  const inText = $derived(selection?.type === "text")
  const ranged = $derived(inText && selection.anchor_offset !== selection.focus_offset)
  const allowed = $derived(ranged ? session.inspect(selection.path)?.mark_types ?? [] : [])
  const marks = $derived.by(() => {
    if (!ranged) return new Set()
    return new Set(session.selected_marks?.map(mark => mark.node?.type ?? session.get(mark.node_id)?.type) ?? [])
  })
  const shown = $derived(MARKS.filter(mark => allowed.includes(mark.type)))

  // The mark the caret is in, else the one the pointer is on.
  const atCaret = $derived.by(() => {
    if (!inText || ranged) return null
    const mark = session.selected_marks?.find(each => READER_MARKS.has(each.node?.type))
    return mark ? { id: mark.node_id, type: mark.node.type } : null
  })
  let hovered = $state(null)
  const target = $derived(ranged ? null : atCaret ?? hovered)

  // The pointer on a mark shows its button; on anything else but the
  // bar, it goes. The bar reaches down to the mark (its ::after), so the
  // pointer can cross to it.
  $effect(() => {
    const over = (event) => {
      if (event.target.closest?.(".vowel-selection-bar")) return
      const element = event.target.closest?.(".svedit :is(mark, del)[data-node-id]")
      const type = element ? session.get(element.dataset.nodeId)?.type : null
      hovered = type && READER_MARKS.has(type) ? { id: element.dataset.nodeId, type } : null
    }
    document.addEventListener("pointerover", over)
    return () => document.removeEventListener("pointerover", over)
  })

  // Above the selection or the mark, in the page's coordinates, so it
  // scrolls with it.
  let position = $state(null)
  $effect(() => {
    const id = target?.id
    if (!ranged && !id) return (position = null)
    selection?.anchor_offset
    selection?.focus_offset
    requestAnimationFrame(() => {
      const range = window.getSelection()?.rangeCount ? window.getSelection().getRangeAt(0) : null
      const rect = id ? document.getElementById(id)?.getBoundingClientRect() : range?.getBoundingClientRect()
      if (!rect?.width) return (position = null)
      position = { top: rect.top + window.scrollY, left: rect.left + rect.width / 2 + window.scrollX }
    })
  })

  function toggle(type) {
    const tr = session.tr
    tr.toggle_mark(type)
    session.apply(tr)
  }

  /** The text property a mark is in, and where in it. */
  function markPlace(id) {
    for (const [nodeId, node] of Object.entries(session.doc.nodes)) {
      for (const [property, value] of Object.entries(node)) {
        const mark = Array.isArray(value?.marks) ? value.marks.find(each => each.node_id === id) : null
        if (mark) return { path: [nodeId, property], mark }
      }
    }
    return null
  }

  /** Takes a mark away: its range is selected, and the mark toggled off. */
  function remove({ id, type }) {
    const place = markPlace(id)
    if (!place) return
    const tr = session.tr
    tr.set_selection({ type: "text", path: place.path, anchor_offset: place.mark.start_offset, focus_offset: place.mark.end_offset })
    tr.toggle_mark(type)
    tr.set_selection({ type: "text", path: place.path, anchor_offset: place.mark.end_offset, focus_offset: place.mark.end_offset })
    session.apply(tr)
    hovered = null
  }

  // A press keeps the selection; the buttons act on click.
  const keep = (event) => event.preventDefault()
</script>

{#if position && ranged && shown.length}
  <div class="vowel-selection-bar vowel-surface" data-vowel-client role="toolbar" aria-label="Mark the selection" style="top: {position.top}px; left: {position.left}px">
    {#each shown as mark}
      <button type="button" class="vowel-button icon-only" title={mark.title} aria-label={mark.name} aria-keyshortcuts={mark.keys} aria-pressed={marks.has(mark.type)} onmousedown={keep} onclick={() => toggle(mark.type)}>{@html ICONS[mark.type]}</button>
    {/each}
  </div>
{:else if position && target}
  {@const name = target.type === "highlight" ? "Remove highlight" : "Remove strikethrough"}
  <div class="vowel-selection-bar vowel-surface" data-vowel-client role="toolbar" aria-label="Mark" style="top: {position.top}px; left: {position.left}px">
    <button type="button" class="vowel-button icon-only" title={name} aria-label={name} onmousedown={keep} onclick={() => remove(target)}>{@html ICONS.close}</button>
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

    /* Over the gap down to the text, and the line's spacing above the
       mark, so the pointer can cross to it. */
    &::after {
      content: "";
      position: absolute;
      inset-inline: 0;
      inset-block-start: 100%;
      block-size: 0.9em;
    }

    & .vowel-button {
      gap: 0.4em;
      border-radius: max(0px, calc(var(--borderradius-loose, 0.5em) - 0.25em));
    }

    & [aria-pressed=true] {
      background: color-mix(in oklab, currentColor 12%, transparent);
    }
  }
</style>
