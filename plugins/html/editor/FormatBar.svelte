<script>
  import { ICONS } from "./icons.js"
  import { BLOCK_KINDS, blockAt } from "./transforms.js"
  import { chooseKind, editLink } from "./actions.js"

  // Over a text selection: turn the block into another kind, and the
  // inline marks. Hidden while the pointer is still selecting.
  let { session } = $props()

  let dragging = $state(false)
  let position = $state(null)

  const selection = $derived(session?.selection)
  const visible = $derived(selection?.type === "text" && selection.anchor_offset !== selection.focus_offset && !dragging)
  const owner = $derived(visible ? session.get(selection.path.slice(0, -1)) : null)
  const marks = $derived.by(() => {
    if (!visible) return new Set()
    return new Set(session.selected_marks?.map(mark => mark.node?.type ?? session.get(mark.node_id)?.type) ?? [])
  })
  const allowed = $derived(visible ? session.inspect(selection.path)?.mark_types ?? [] : [])

  $effect(() => {
    if (!visible) {
      position = null
      return
    }
    selection.focus_offset
    requestAnimationFrame(() => {
      const range = window.getSelection()?.rangeCount ? window.getSelection().getRangeAt(0) : null
      const rect = range?.getBoundingClientRect()
      if (!rect || !rect.width) return
      position = { top: Math.max(8, rect.top - 46), left: Math.max(8, Math.min(rect.left, window.innerWidth - 420)) }
    })
  })

  function toggle(type) {
    const tr = session.tr
    tr.toggle_mark(type)
    session.apply(tr)
  }

  const kindLabel = $derived.by(() => {
    if (!owner) return "Text"
    if (owner.type === "heading") return `Heading ${Math.max(1, owner.level - 1)}`
    if (owner.type === "list_item") return "List"
    return "Text"
  })

  let menuOpen = $state(false)
  const turnable = BLOCK_KINDS.filter(kind => !["image", "listing", "divider", "page"].includes(kind.id))

  async function turn(kind) {
    menuOpen = false
    const place = blockAt(session.selection)
    if (!place) return
    await chooseKind(session, place, kind.id)
  }

  const MARKS = [
    { type: "strong", label: "B", title: "Bold (⌘B)", style: "font-weight: 700" },
    { type: "emphasis", label: "i", title: "Italic (⌘I)", style: "font-style: italic; font-family: Georgia, serif" },
    { type: "strikethrough", label: "S", title: "Strikethrough (⌘⇧X)", style: "text-decoration: line-through" },
    { type: "inline_code", label: "</>", title: "Code (⌘E)", style: "font-family: ui-monospace, monospace; font-size: 12px" },
    { type: "highlight", label: "A", title: "Highlight (⌘⇧H)", style: "background: #fbf3a5; padding: 0 3px; border-radius: 2px" }
  ]
</script>

<svelte:window onpointerdown={(event) => { if (!event.target.closest?.(".vowel-format")) dragging = true }} onpointerup={() => (dragging = false)} />

{#if visible && position}
  <div class="vowel-format vowel-menu" data-vowel-client style="top: {position.top}px; left: {position.left}px">
    {#if owner?.type === "paragraph" || owner?.type === "heading"}
      <div class="turn">
        <button type="button" class="kind" onmousedown={(event) => { event.preventDefault(); menuOpen = !menuOpen }}>{kindLabel} ▾</button>
        {#if menuOpen}
          <div class="vowel-menu dropdown">
            {#each turnable as kind}
              <button type="button" onmousedown={(event) => { event.preventDefault(); turn(kind) }}><span class="icon">{@html ICONS[kind.icon]}</span>{kind.label}</button>
            {/each}
          </div>
        {/if}
      </div>
      <span class="divider"></span>
    {/if}
    {#each MARKS.filter(mark => allowed.includes(mark.type)) as mark}
      <button type="button" class="mark" class:on={marks.has(mark.type)} title={mark.title} onmousedown={(event) => { event.preventDefault(); toggle(mark.type) }}><span style={mark.style}>{mark.label}</span></button>
    {/each}
    {#if allowed.includes("link")}
      <span class="divider"></span>
      <button type="button" class="mark link" class:on={marks.has("link")} title="Link (⌘K)" onmousedown={(event) => { event.preventDefault(); editLink(session) }}>Link</button>
    {/if}
  </div>
{/if}

<style>
  .vowel-format {
    position: fixed;
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 1px;
    padding: 4px;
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

  .dropdown {
    position: absolute;
    inset-block-start: 34px;
    inset-inline-start: 0;
    display: grid;
    inline-size: 220px;
    padding: 4px;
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
