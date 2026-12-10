<script>
  import { ICONS } from "./icons.js"
  import { alertLabel } from "./directives.js"
  import { BLOCK_KINDS, duplicateBlock, moveBlock, deleteBlock, insertParagraphAfter, topIndex } from "./transforms.js"
  import { chooseKind, editRaw } from "./actions.js"

  // The handle beside the block under the pointer, as Notion's: "+"
  // adds a block below it, of a kind chosen from a menu, and "⋮⋮" opens
  // the block's menu. The blocks are section#content's children.
  let { session } = $props()

  let hovered = $state(null)
  let menu = $state(null)
  let turnOpen = $state(false)
  let alertOpen = $state(false)

  function blocks() {
    const content = document.getElementById("content")
    return content ? [...content.querySelectorAll(":scope > [data-type=node]")] : []
  }

  // The block under the pointer, kept to place the handle again when
  // anything scrolls, so the handle stays beside its block.
  let hoveredElement = null

  function onpointermove(event) {
    const host = document.getElementById("content")
    if (menu || drag || !host) return
    const editorRect = host.getBoundingClientRect()
    if (event.clientX < editorRect.left - 90 || event.clientX > editorRect.right + 20) {
      hovered = null
      hoveredElement = null
      return
    }
    const elements = blocks()
    const index = elements.findIndex(element => {
      const rect = element.getBoundingClientRect()
      return event.clientY >= rect.top - 4 && event.clientY <= rect.bottom + 4
    })
    if (index === -1) return
    hoveredElement = elements[index]
    measure(index, hoveredElement)
  }

  /**
   * Places the handle on the block's first line of text, centered on
   * it whatever the line height (a theme may leave it `normal`), and on
   * the block's top where it has no text (an image, a divider).
   */
  function measure(index, element) {
    const host = document.getElementById("content")
    if (!host || !element.isConnected) {
      hovered = null
      return
    }
    const line = firstLine(element)
    const rect = element.getBoundingClientRect()
    const middle = line ? line.top + line.height / 2 : rect.top + Math.min(rect.height, 28) / 2
    // Inside the window where the content starts at its edge (no theme).
    hovered = { index, top: middle - 14, left: Math.max(4, host.getBoundingClientRect().left - 52) }
  }

  /** The box of a block's first line of text, but for its option bar's. */
  function firstLine(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => node.data.trim() && !node.parentElement?.closest(".vowel-block-bar") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    })
    const range = document.createRange()
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      range.selectNodeContents(text)
      const box = [...range.getClientRects()].find(rect => rect.height > 0)
      if (box) return box
    }
    return null
  }

  // Any scroll, of the page or of a layout's own scrolling box.
  $effect(() => {
    const follow = () => {
      if (hovered && hoveredElement) measure(hovered.index, hoveredElement)
    }
    window.addEventListener("scroll", follow, { capture: true, passive: true })
    return () => window.removeEventListener("scroll", follow, { capture: true })
  })

  const place = $derived(hovered && session ? { arrayPath: [session.doc.document_id, "body"], index: hovered.index } : null)

  // "+" opens the kinds; the chosen one is added below the block.
  function add(event) {
    event.preventDefault()
    if (!place) return
    const top = hovered.top
    menu = { ...place, top, left: hovered.left + 24, adding: true }
    turnOpen = false
  }

  // "+" adds the kind below the block; ⌘/ on an empty paragraph turns
  // the paragraph itself.
  async function addKind(kind, variant = null) {
    const at = { arrayPath: menu.arrayPath, index: menu.index }
    const replacing = menu.replacing
    close()
    if (!replacing) insertParagraphAfter(session, at)
    const target = replacing ? at : { arrayPath: at.arrayPath, index: at.index + 1 }
    if (kind !== "paragraph") await chooseKind(session, target, kind)
    if (variant) {
      const tr = session.tr
      tr.set([...target.arrayPath, target.index, "variant"], variant)
      session.apply(tr)
    }
    refocus()
  }

  /**
   * ⌘/ (Ctrl+/): the menu of the block with the caret, from the
   * keyboard, below the block. On an empty paragraph it is the kinds,
   * which the paragraph becomes; on any other block, its own menu.
   */
  function openByKey() {
    if (menu) {
      close()
      refocus()
      return true
    }
    const index = topIndex(session?.selection)
    const element = index === null ? null : blocks()[index]
    if (!element) return false
    const arrayPath = [session.doc.document_id, "body"]
    const node = session.get([...arrayPath, index])
    const empty = node?.type === "paragraph" && !node.content.content
    const rect = element.getBoundingClientRect()
    const host = document.getElementById("content").getBoundingClientRect()
    hovered = null
    turnOpen = false
    alertOpen = false
    menu = { arrayPath, index, top: rect.bottom + 4, above: rect.top, left: host.left, adding: empty, replacing: empty, keyboard: true }
    return true
  }

  /**
   * Gives the page's text its focus back, with its caret, after a menu
   * opened from the keyboard took it.
   */
  function refocus() {
    const canvas = document.querySelector("main .svedit-canvas")
    if (!canvas || canvas.contains(document.activeElement)) return
    canvas.focus()
    if (!session.selection) return
    const tr = session.tr
    tr.set_selection(session.selection)
    session.apply(tr)
  }

  /** A menu opened from the keyboard starts on its first item. */
  function focusFirst(element) {
    if (!menu?.keyboard) return
    requestAnimationFrame(() => element.querySelector("button")?.focus())
  }

  /**
   * The menu's keys: the arrows, Home and End move through it, a
   * letter to the next item it begins, → opens a submenu, and Escape
   * closes it. They stay in the menu, away from the page's text.
   */
  function onmenukey(event) {
    event.stopPropagation()
    if (event.key === "Escape") {
      event.preventDefault()
      close()
      refocus()
      return
    }
    if (event.target.matches("input")) return
    const items = [...event.currentTarget.querySelectorAll("button")]
    const at = items.indexOf(document.activeElement)
    const steps = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }
    if (event.key in steps) {
      event.preventDefault()
      items.at(steps[event.key] % items.length)?.focus()
      return
    }
    if (event.key === "ArrowRight" && document.activeElement?.getAttribute("aria-expanded") === "false") {
      event.preventDefault()
      document.activeElement.click()
      return
    }
    if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return
    const letter = event.key.toLowerCase()
    const ordered = [...items.slice(at + 1), ...items.slice(0, at + 1)]
    ordered.find(item => item.textContent.trim().toLowerCase().startsWith(letter))?.focus()
  }

  function onwindowkey(event) {
    if ((event.metaKey || event.ctrlKey) && event.key === "/" && !event.altKey) {
      if (!openByKey()) return
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    if (menu && event.key === "Escape") {
      close()
      refocus()
    }
  }

  function openMenu(event) {
    event.preventDefault()
    if (!place) return
    const tr = session.tr
    tr.set_selection({ type: "node", path: place.arrayPath, anchor_offset: place.index, focus_offset: place.index + 1 })
    session.apply(tr)
    menu = { ...place, top: hovered.top, left: hovered.left + 48 }
    turnOpen = false
  }

  function close() {
    menu = null
    turnOpen = false
    alertOpen = false
  }

  /**
   * Keeps a menu on the screen and above the menubar, however tall it
   * grows (a submenu opening): moved up, and scrolling if it must, and
   * moved in from the window's edge.
   */
  function fit(element) {
    const place = () => {
      const bar = document.querySelector(".vowel-dock")?.getBoundingClientRect()
      const bottom = (bar ? bar.top : window.innerHeight) - 8
      const room = bottom - 8
      element.style.maxBlockSize = `${room}px`
      const height = Math.min(element.scrollHeight, room)
      // Opened from the keyboard below a block, it goes above the block
      // where there is no room below, rather than over it.
      const flipped = menu?.above !== undefined && (menu.top + height > bottom) ? menu.above - 4 - height : null
      const top = Math.max(8, flipped !== null && flipped >= 8 ? flipped : Math.min(menu?.top ?? 8, bottom - height))
      element.style.top = `${top}px`
      const left = Math.max(8, Math.min(menu?.left ?? 8, window.innerWidth - element.offsetWidth - 8))
      element.style.left = `${left}px`
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(element.firstElementChild ?? element)
    return () => observer.disconnect()
  }

  // A block with options (BlockBar.svelte) lists them in its menu too,
  // which is how the keyboard reaches them: ⌘/, then Options.
  const optionsBar = $derived(menu && !menu.adding ? blocks()[menu.index]?.querySelector(".vowel-block-bar") : null)

  function openOptions() {
    const bar = optionsBar
    close()
    bar?.querySelector("input, select, button")?.focus()
  }

  async function act(action) {
    const at = { arrayPath: menu.arrayPath, index: menu.index }
    close()
    await action(at)
    refocus()
  }

  // Dragging the grip moves the block; a press without a drag opens the
  // menu. The line shows where it will land.
  let drag = $state(null)

  function ongrip(event) {
    event.preventDefault()
    if (!place) return
    const from = place.index
    const startY = event.clientY
    drag = { from, to: from, moved: false, line: null }
    const move = (moveEvent) => {
      if (Math.abs(moveEvent.clientY - startY) < 4 && !drag.moved) return
      const elements = blocks()
      const rects = elements.map(element => element.getBoundingClientRect())
      const before = rects.findIndex(rect => moveEvent.clientY < rect.top + rect.height / 2)
      const to = before === -1 ? elements.length : before
      const edge = to === elements.length ? rects.at(-1).bottom : rects[to].top
      const editor = document.getElementById("content").getBoundingClientRect()
      drag = { from, to, moved: true, line: { top: edge - 2, left: editor.left, width: editor.width } }
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      const finished = drag
      drag = null
      if (!finished.moved) {
        openMenu(event)
        return
      }
      const target = finished.to > finished.from ? finished.to - 1 : finished.to
      const steps = target - finished.from
      for (let step = 0; step < Math.abs(steps); step++) {
        moveBlock(session, { arrayPath: [session.doc.document_id, "body"], index: finished.from + Math.sign(steps) * step }, Math.sign(steps))
      }
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  const turnable = BLOCK_KINDS.filter(kind => !["divider", "listing", "image", "page", "card", "preview", "table"].includes(kind.id))

  // An alert's type: GFM's five, and the two more Vowel colors, or any
  // word ("Other").
  const ALERT_TYPES = ["note", "tip", "important", "warning", "caution", "success", "danger"]
  const menuNode = $derived(menu && !menu.adding ? session.get([...menu.arrayPath, menu.index]) : null)
  let otherType = $state("")

  /** An alert type typed under "Other": one word. */
  const alertWord = (text) => {
    const word = text.trim().toLowerCase()
    return /^[a-z][\w-]*$/.test(word) ? word : null
  }

  function setAlertType(variant) {
    const word = alertWord(variant)
    if (!word) return
    const at = [...menu.arrayPath, menu.index]
    close()
    const tr = session.tr
    tr.set([...at, "variant"], word)
    session.apply(tr)
  }
</script>

<svelte:window {onpointermove} onkeydowncapture={onwindowkey} />

{#if drag?.line}
  <div class="vowel-drop-line" data-vowel-client style="top: {drag.line.top}px; left: {drag.line.left}px; width: {drag.line.width}px"></div>
{/if}

{#if hovered && !menu}
  <div class="vowel-handle" data-vowel-client style="top: {hovered.top}px; left: {hovered.left}px">
    <button type="button" title="Add a block below" aria-label="Add a block" onmousedown={(event) => event.preventDefault()} onclick={add}>{@html ICONS.plus}</button>
    <button type="button" title="Drag to move, click for the menu" class="grip" aria-label="Block menu" onpointerdown={ongrip}>{@html ICONS.grip}</button>
  </div>
{/if}

{#snippet alertTypes(current, choose)}
  <div class="submenu">
    {#each ALERT_TYPES as type}
      <button type="button" onmousedown={(event) => event.preventDefault()} onclick={() => { choose(type) }}><span class="icon">{#if current === type}{@html ICONS.check}{/if}</span>{alertLabel(type)}</button>
    {/each}
    <form class="other" onsubmit={(event) => { event.preventDefault(); const word = alertWord(otherType); if (word) choose(word) }}>
      <span class="icon">{#if current && !ALERT_TYPES.includes(current)}{@html ICONS.check}{/if}</span>
      <input class="vowel-field" type="text" placeholder="Other" aria-label="Another alert type" value={current && !ALERT_TYPES.includes(current) ? current : ""} oninput={(event) => (otherType = event.currentTarget.value)} onmousedown={(event) => event.stopPropagation()} />
    </form>
  </div>
{/snippet}

{#if menu}
  <div class="vowel-backdrop" data-vowel-client role="presentation" onpointerdown={close}></div>
{/if}

{#if menu?.adding}
  <div class="vowel-block-menu vowel-add-menu vowel-menu" data-vowel-client style="top: {menu.top}px; left: {menu.left}px" role="menu" aria-label={menu.replacing ? "Turn into" : "Add a block"} tabindex="-1" {@attach fit} {@attach focusFirst} onkeydown={onmenukey}>
    <div class="scroll">
      {#each BLOCK_KINDS as kind}
        {#if kind.id === "note"}
          <button type="button" role="menuitem" aria-expanded={alertOpen} onmousedown={(event) => event.preventDefault()} onclick={() => { alertOpen = !alertOpen }}><span class="icon">{@html ICONS[kind.icon]}</span><span class="label">{kind.label}</span><span class="more">{alertOpen ? "⌄" : "›"}</span></button>
          {#if alertOpen}{@render alertTypes(null, (type) => addKind("note", type))}{/if}
        {:else}
          <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { addKind(kind.id) }}><span class="icon">{@html ICONS[kind.icon]}</span><span class="label">{kind.label}</span></button>
        {/if}
      {/each}
    </div>
  </div>
{:else if menu}
  <div class="vowel-block-menu vowel-menu" data-vowel-client style="top: {menu.top}px; left: {menu.left}px" role="menu" aria-label="Block" tabindex="-1" {@attach fit} {@attach focusFirst} onkeydown={onmenukey}>
    <div class="scroll">
      <button type="button" role="menuitem" aria-expanded={turnOpen} onmousedown={(event) => event.preventDefault()} onclick={() => { turnOpen = !turnOpen }}><span class="icon">↻</span>Turn into <span class="more">{turnOpen ? "⌄" : "›"}</span></button>
      {#if turnOpen}
        <div class="submenu">
          {#each turnable as kind}
            <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => chooseKind(session, at, kind.id)) }}><span class="icon">{@html ICONS[kind.icon]}</span>{kind.label}</button>
          {/each}
        </div>
      {/if}
      {#if menuNode?.type === "alert"}
        <button type="button" role="menuitem" aria-expanded={alertOpen} onmousedown={(event) => event.preventDefault()} onclick={() => { alertOpen = !alertOpen }}><span class="icon">{@html ICONS.alert}</span>Alert type <span class="more">{alertLabel(menuNode.variant || "note")} {alertOpen ? "⌄" : "›"}</span></button>
        {#if alertOpen}{@render alertTypes(menuNode.variant || "note", setAlertType)}{/if}
      {/if}
      {#if optionsBar}
        <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={openOptions}><span class="icon">{@html ICONS.select}</span>Options</button>
      {/if}
      <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => duplicateBlock(session, at)) }}><span class="icon">{@html ICONS.copy}</span>Duplicate</button>
      <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => moveBlock(session, at, -1)) }}><span class="icon">↑</span>Move up<kbd>⌥⇧↑</kbd></button>
      <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => moveBlock(session, at, 1)) }}><span class="icon">↓</span>Move down<kbd>⌥⇧↓</kbd></button>
      <button type="button" role="menuitem" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => editRaw(session, [...at.arrayPath, at.index])) }}><span class="icon">{@html ICONS.edit}</span>Edit as markdown</button>
      <div class="separator" role="separator"></div>
      <button type="button" role="menuitem" class="danger" onmousedown={(event) => event.preventDefault()} onclick={() => { act(at => deleteBlock(session, at)) }}><span class="icon">⌫</span>Delete</button>
    </div>
  </div>
{/if}

<style>
  .vowel-handle {
    position: fixed;
    z-index: 900;
    display: flex;
    gap: 1px;
  }

  .vowel-handle button {
    display: grid;
    place-items: center;
    inline-size: 28px;
    block-size: 28px;
    padding: 0;
    font: inherit;
    color: color-mix(in oklab, currentColor 40%, transparent);
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  .vowel-handle .grip {
    cursor: grab;
  }

  .vowel-handle button:hover {
    color: color-mix(in oklab, currentColor 70%, transparent);
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .vowel-drop-line {
    position: fixed;
    z-index: 950;
    block-size: 4px;
    background: rgb(35 131 226 / 0.5);
    border-radius: 2px;
    pointer-events: none;
  }

  .vowel-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1550;
  }

  /* The menu clips its scrolling list to its corners, so the scrollbar
     stays inside them, on the menu's own background. */
  .vowel-block-menu {
    position: fixed;
    z-index: 1600;
    display: flex;
    inline-size: 280px;
    padding: 0;
    overflow: hidden;
  }

  /* One column, the menu's width: the "Other" field would widen it. */
  .scroll {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    flex: 1;
    padding: 0.5em;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, currentColor 25%, transparent) transparent;
  }

  .vowel-block-menu button {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    font: inherit;
    text-align: start;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  .vowel-block-menu button:hover {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .icon {
    display: flex;
    justify-content: center;
    inline-size: 1.5em;
    opacity: 0.55;
  }

  .more,
  kbd {
    margin-inline-start: auto;
    font: inherit;
    opacity: 0.45;
  }

  .submenu {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 2px 0 4px 20px;
    padding-inline-start: 6px;
    border-inline-start: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  }

  .separator {
    block-size: 1px;
    margin: 4px 0;
    background: color-mix(in oklab, currentColor 9%, transparent);
  }

  .text {
    display: grid;
  }

  .other {
    display: flex;
    gap: 0.25em;
    align-items: center;
    padding: 0.15em 0.35em;

    & input {
      flex: 1;
      min-inline-size: 0;
    }
  }

  .hint {
    opacity: 0.55;
  }

  .danger:hover {
    color: var(--color-icon-alert-danger, #c4554d);
  }
</style>
