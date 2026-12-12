<script>
  import { ICONS } from "./icons.js"

  // The editor's one picker: a menu of what the page may link to, with
  // the same data, ranking, keyboard handling and look wherever it is
  // asked for (tasks/3-in-review/link-picker.md) - after `[[`, on a
  // directive line, and in the link bar. The caller says what the
  // items are and what choosing one does; everything else is here.
  //
  // `anchor` is where it opens: "caret" follows the text caret, an
  // element opens above or below that element. `at` is any value that
  // moves it - the caret's offset, the query - so a caller doesn't
  // reach in to reposition it.
  let { items = [], label = "Link to a page", anchor = "caret", at = 0, onchoose, ondismiss } = $props()

  const ICON = { page: "page", generated: "listing", file: "file", create: "filePlus" }

  let active = $state(0)
  let position = $state({ top: 0, left: 0 })

  const WIDTH = 340
  const HEIGHT = 300

  // A new query starts at the first item, which is the best match.
  $effect(() => {
    items
    active = 0
  })

  /** Opens where there is room: below what it belongs to, else above. */
  $effect(() => {
    if (!items.length) return
    at
    requestAnimationFrame(() => {
      const rect = rectOf()
      if (!rect) return
      const below = rect.bottom + 6
      const top = below + HEIGHT > window.innerHeight ? Math.max(8, rect.top - HEIGHT - 6) : below
      position = { top, left: Math.min(rect.left, window.innerWidth - WIDTH - 8) }
    })
  })

  function rectOf() {
    if (anchor !== "caret") return anchor?.getBoundingClientRect?.()
    const selection = window.getSelection()
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null
    const rect = range?.getBoundingClientRect()
    // A collapsed range at the start of an empty node has no box.
    if (!rect || (!rect.width && !rect.height && !rect.top)) return null
    return rect
  }

  function choose(item) {
    onchoose?.(item)
  }

  function onkeydown(event) {
    // Enter and Tab also confirm a word an input method is composing.
    if (event.isComposing || !items.length) return
    const keys = {
      ArrowDown: () => (active = (active + 1) % items.length),
      ArrowUp: () => (active = (active - 1 + items.length) % items.length),
      Enter: () => choose(items[active]),
      Tab: () => choose(items[active]),
      Escape: () => ondismiss?.()
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    event.stopImmediatePropagation()
    action()
  }
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#if items.length}
  <div class="vowel-linkmenu vowel-menu" data-vowel-client style="top: {position.top}px; left: {position.left}px" role="listbox" tabindex="-1" aria-label={label}>
    <div class="heading">{label}</div>
    {#each items as item, index (item.id)}
      <button
        type="button"
        role="option"
        aria-selected={index === active}
        class:active={index === active}
        onmousedown={(event) => event.preventDefault()}
        onclick={() => choose(item)}
        onmouseenter={() => (active = index)}
      >
        <span class="icon" aria-hidden="true">{@html ICONS[ICON[item.kind]] ?? ""}</span>
        <span class="name">{item.name}</span>
        {#if item.where}<span class="where">{item.where}</span>{/if}
      </button>
    {/each}
  </div>
{/if}

<style>
  .vowel-linkmenu {
    position: fixed;
    z-index: 1000;
    inline-size: 340px;
    max-block-size: 300px;
    overflow: auto;
    padding: 0.5em;
  }

  .heading {
    padding: 8px 10px 6px;
    font-weight: 600;
    color: color-mix(in oklab, currentColor 50%, transparent);
  }

  button {
    display: grid;
    grid-template-columns: 1.5em 1fr;
    align-items: baseline;
    column-gap: 0.5em;
    inline-size: 100%;
    padding: 6px 10px;
    text-align: start;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    font: inherit;
  }

  button.active {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .icon {
    display: flex;
    justify-content: center;
    grid-row: span 2;
    opacity: 0.55;
  }

  .where {
    color: color-mix(in oklab, currentColor 55%, transparent);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
