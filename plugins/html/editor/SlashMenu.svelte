<script>
  import { BLOCK_KINDS, turnInto, insertParagraphAfter, blockAt } from "./transforms.js"
  import { chooseKind } from "./actions.js"

  // "/" in a paragraph opens a menu of blocks, filtered by what follows
  // it; Enter or a click turns the paragraph into the block.
  let { session } = $props()

  let active = $state(0)
  let dismissedAt = $state(null)

  const state = $derived.by(() => {
    const selection = session?.selection
    if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null
    const owner = session.get(selection.path.slice(0, -1))
    if (owner?.type !== "paragraph") return null
    const before = owner.content.content.slice(0, selection.anchor_offset)
    const match = before.match(/(?:^|\s)\/([^\s/]*)$/)
    if (!match) return null
    const slash = selection.anchor_offset - match[1].length - 1
    const key = `${owner.id}:${slash}`
    if (dismissedAt === key) return null
    return { owner, path: selection.path, query: match[1].toLowerCase(), slash, caret: selection.anchor_offset, key }
  })

  const items = $derived.by(() => {
    if (!state) return []
    const query = state.query
    if (!query) return BLOCK_KINDS
    // A kind with a word that starts with the query comes first, so "al"
    // is Alert before the "al" inside a keyword like "small".
    const words = (kind) => [...kind.label.toLowerCase().split(" "), ...kind.keywords.split(" ")]
    const matching = BLOCK_KINDS.filter(kind => kind.label.toLowerCase().includes(query) || kind.keywords.includes(query))
    const starting = matching.filter(kind => words(kind).some(word => word.startsWith(query)))
    const inside = matching.filter(kind => !starting.includes(kind))
    return [...starting, ...inside]
  })

  let position = $state({ top: 0, left: 0 })

  $effect(() => {
    if (!state) return
    active = 0
    state.caret
    requestAnimationFrame(() => {
      const range = window.getSelection()?.rangeCount ? window.getSelection().getRangeAt(0) : null
      const rect = range?.getBoundingClientRect()
      if (!rect || (!rect.width && !rect.height && !rect.top)) return
      const below = rect.bottom + 6
      const height = 320
      const top = below + height > window.innerHeight ? Math.max(8, rect.top - height - 6) : below
      position = { top, left: Math.min(rect.left, window.innerWidth - 300) }
    })
  })

  async function choose(kind) {
    const current = state
    if (!current) return
    // The "/query" goes; the paragraph becomes the block when that left
    // it empty, else the block goes after it.
    const text = current.owner.content.content
    const remaining = text.slice(0, current.slash) + text.slice(current.caret)
    const tr = session.tr
    tr.set(current.path, {
      ...current.owner.content,
      content: remaining,
      marks: current.owner.content.marks.filter(mark => mark.end_offset <= current.slash)
    })
    tr.set_selection({ type: "text", path: current.path, anchor_offset: current.slash, focus_offset: current.slash })
    session.apply(tr)
    const place = blockAt(session.selection)
    if (remaining.trim()) {
      insertParagraphAfter(session, place)
      await chooseKind(session, blockAt(session.selection), kind.id)
      return
    }
    await chooseKind(session, place, kind.id)
  }

  function onkeydown(event) {
    if (!state || !items.length) {
      if (state && event.key === "Escape") dismissedAt = state.key
      return
    }
    const keys = {
      ArrowDown: () => (active = (active + 1) % items.length),
      ArrowUp: () => (active = (active - 1 + items.length) % items.length),
      Enter: () => choose(items[active]),
      Tab: () => choose(items[active]),
      Escape: () => (dismissedAt = state.key)
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    event.stopImmediatePropagation()
    action()
  }

  $effect(() => {
    document.querySelector(`.vowel-slash [data-index="${active}"]`)?.scrollIntoView({ block: "nearest" })
  })
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#if state && items.length}
  <div class="vowel-slash vowel-menu" data-vowel-client style="top: {position.top}px; left: {position.left}px" role="listbox" tabindex="-1">
    <div class="heading">{state.query ? "Blocks" : "Basic blocks"}</div>
    {#each items as kind, index}
      <button
        type="button"
        role="option"
        aria-selected={index === active}
        data-index={index}
        class:active={index === active}
        onmousedown={(event) => { event.preventDefault(); choose(kind) }}
        onmouseenter={() => (active = index)}
      >
        <span class="icon">{kind.icon}</span>
        <span class="text"><span class="label">{kind.label}</span><span class="hint">{kind.hint}</span></span>
      </button>
    {/each}
  </div>
{/if}

<style>
  .vowel-slash {
    position: fixed;
    z-index: 1000;
    inline-size: 320px;
    max-block-size: 320px;
    overflow: auto;
    padding: 6px;
  }

  .heading {
    padding: 8px 10px 6px;
    font-size: 13px;
    font-weight: 600;
    color: rgb(55 53 47 / 0.5);
  }

  button {
    display: flex;
    gap: 10px;
    align-items: center;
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
    background: rgb(55 53 47 / 0.08);
  }

  .icon {
    display: grid;
    place-items: center;
    flex: none;
    inline-size: 40px;
    block-size: 40px;
    font-size: 15px;
    font-weight: 600;
    background: #fff;
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
  }

  .text {
    display: grid;
  }

  .label {
    font-size: 14px;
  }

  .hint {
    font-size: 13px;
    color: rgb(55 53 47 / 0.55);
  }
</style>
