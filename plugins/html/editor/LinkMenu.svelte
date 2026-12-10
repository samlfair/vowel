<script>
  import { command } from "./socket.js"
  import { app } from "./app.svelte.js"
  import { toast } from "./store.svelte.js"

  // "[[" in text opens a menu of the site's pages, filtered by what
  // follows it; Enter or a click makes the link, as Obsidian completes
  // one. The last choice makes a page by that name beside this one.
  let { session } = $props()

  let active = $state(0)
  let dismissedAt = $state(null)
  let pages = $state([])
  let loadedFor = null

  const state = $derived.by(() => {
    const selection = session?.selection
    if (selection?.type !== "text" || selection.anchor_offset !== selection.focus_offset) return null
    if (!session.inspect(selection.path)?.mark_types?.includes("wikilink")) return null
    const value = session.get(selection.path)
    const before = value.content.slice(0, selection.anchor_offset)
    const match = before.match(/(?<!!)\[\[([^\[\]\n|]*)$/)
    if (!match) return null
    const start = selection.anchor_offset - match[0].length
    const key = `${selection.path.join(".")}:${start}`
    if (dismissedAt === key) return null
    return { path: selection.path, value, query: match[1], start, caret: selection.anchor_offset, key }
  })

  // The pages are asked for once per "[[", so a page made since is there.
  $effect(() => {
    const key = state?.key
    if (!key || loadedFor === key) return
    loadedFor = key
    command("editor-pages", {}).then(result => (pages = result.pages)).catch(() => {})
  })

  const items = $derived.by(() => {
    if (!state) return []
    const query = state.query.trim().toLowerCase()
    const own = app.path
    const matching = pages
      .filter(page => page.path !== own && (!query || page.name.toLowerCase().includes(query) || page.path.toLowerCase().includes(query)))
      .sort((a, b) => Number(!a.name.toLowerCase().startsWith(query)) - Number(!b.name.toLowerCase().startsWith(query)) || a.name.length - b.name.length)
      .slice(0, 8)
      .map(page => ({ kind: "page", name: page.name, path: page.path }))
    const exact = pages.some(page => page.name.toLowerCase() === query)
    return query && !exact ? [...matching, { kind: "create", name: state.query.trim() }] : matching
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
      const height = 300
      const top = below + height > window.innerHeight ? Math.max(8, rect.top - height - 6) : below
      position = { top, left: Math.min(rect.left, window.innerWidth - 320) }
    })
  })

  /** Replaces the typed "[[query" with a wikilink to the name. */
  function link(name) {
    const current = state
    if (!current) return
    const { value, start, caret, path } = current
    const shift = caret - start - name.length
    const id = session.generate_id()
    const marks = value.marks
      .filter(mark => mark.end_offset <= start || mark.start_offset >= caret)
      .map(mark => mark.start_offset >= caret ? { ...mark, start_offset: mark.start_offset - shift, end_offset: mark.end_offset - shift } : mark)
    const tr = session.tr
    tr.create({ id, type: "wikilink", target: name })
    tr.set(path, {
      ...value,
      content: value.content.slice(0, start) + name + value.content.slice(caret),
      marks: [...marks, { start_offset: start, end_offset: start + name.length, node_id: id }].sort((a, b) => a.start_offset - b.start_offset)
    })
    const after = start + name.length
    tr.set_selection({ type: "text", path, anchor_offset: after, focus_offset: after })
    session.apply(tr)
  }

  async function choose(item) {
    link(item.name)
    if (item.kind !== "create") return
    const folder = app.path?.includes("/") ? app.path.slice(0, app.path.lastIndexOf("/")) : ""
    const result = await command("editor-create", { folder, title: item.name }).catch(error => ({ error: "failed", message: error.message }))
    if (result.error) toast(result.message, "error")
    else toast(`Created ${result.path}.`)
  }

  function onkeydown(event) {
    // Enter and Tab also confirm a word an input method is composing.
    if (event.isComposing) return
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
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#if state && items.length}
  <div class="vowel-linkmenu vowel-menu" data-vowel-client style="top: {position.top}px; left: {position.left}px" role="listbox" tabindex="-1" aria-label="Link to a page">
    <div class="heading">Link to a page</div>
    {#each items as item, index}
      <button
        type="button"
        role="option"
        aria-selected={index === active}
        class:active={index === active}
        onmousedown={(event) => event.preventDefault()}
        onclick={() => choose(item)}
        onmouseenter={() => (active = index)}
      >
        {#if item.kind === "create"}
          <span class="name">＋ New page “{item.name}”</span>
        {:else}
          <span class="name">{item.name}</span>
          <span class="where">{item.path}</span>
        {/if}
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

  .name {
  }

  .where {
    color: color-mix(in oklab, currentColor 55%, transparent);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
