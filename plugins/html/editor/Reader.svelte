<script>
  import { ICONS } from "./icons.js"
  import { app } from "./app.svelte.js"
  import { command } from "./socket.js"
  import { toast } from "./store.svelte.js"

  // Reading (per Sam, Dec 9 and 11): the page exactly as it is built,
  // with no editor in it. Over a selection in the page's content, a
  // small bar of the two marks a reader may make, strikethrough and
  // highlight; over one of those marks, a button to take it away. Each
  // is made in the file by the server (plugins/editor/marks.js), which
  // finds the selection's text in the markdown, and the page shows it
  // when it is rebuilt.

  const MARKS = [
    { type: "delete", icon: "strikethrough", name: "Strikethrough", title: "Strikethrough (⌘⇧X)", keys: "Meta+Shift+X", key: "x", elements: "del, s" },
    { type: "highlight", icon: "highlight", name: "Highlight", title: "Highlight (⌘⇧H)", keys: "Meta+Shift+H", key: "h", elements: "mark" }
  ]
  const MARKED = MARKS.map(mark => mark.elements).join(", ")

  const content = () => document.getElementById("content")

  /** The selection, if it is text in the page's content, outside code. */
  function selectedRange() {
    const selection = window.getSelection()
    if (!selection?.rangeCount || selection.isCollapsed) return null
    const range = selection.getRangeAt(0)
    const inContent = (node) => {
      const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement
      return Boolean(element?.closest("#content") && !element.closest("pre, [data-vowel-client]"))
    }
    if (!inContent(range.startContainer) || !inContent(range.endContainer) || !range.toString().trim()) return null
    return range
  }

  /** The mark element a node is in, of one of the reader's kinds. */
  const markAround = (node) => (node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement)?.closest(`#content :is(${MARKED})`)

  let range = $state.raw(null)
  let hovered = $state.raw(null)
  let busy = $state(false)

  // What each button would do: a mark the selection is in already is
  // taken away, as the server does. In it means a mark the selection
  // meets holds all of its text, wherever the range's ends are (a drag
  // can end at the edge of the node before).
  const pressed = $derived.by(() => {
    if (!range) return new Set()
    const text = range.toString().trim()
    const around = [...content().querySelectorAll(MARKED)].filter(element => range.intersectsNode(element) && element.textContent.includes(text))
    return new Set(MARKS.filter(mark => around.some(element => element.matches(mark.elements))).map(mark => mark.type))
  })

  $effect(() => {
    const changed = () => (range = selectedRange())
    const over = (event) => {
      if (event.target.closest?.(".vowel-reader-bar")) return
      hovered = markAround(event.target) ?? null
    }
    document.addEventListener("selectionchange", changed)
    document.addEventListener("pointerover", over)
    return () => {
      document.removeEventListener("selectionchange", changed)
      document.removeEventListener("pointerover", over)
    }
  })

  // Above the selection or the mark, in the page's coordinates, so it
  // scrolls with it. Recomputed when either changes.
  const position = $derived.by(() => {
    const rect = range ? range.getBoundingClientRect() : hovered?.getBoundingClientRect()
    if (!rect?.width) return null
    return { top: rect.top + window.scrollY, left: rect.left + rect.width / 2 + window.scrollX }
  })

  /**
   * The text a range holds, and some of what is before and after it in
   * the content, which tells the server which of several the same it is.
   * @param {Range} selected
   */
  function described(selected) {
    const all = content()
    const before = document.createRange()
    before.setStart(all, 0)
    before.setEnd(selected.startContainer, selected.startOffset)
    const after = document.createRange()
    after.setStart(selected.endContainer, selected.endOffset)
    after.setEnd(all, all.childNodes.length)
    return { selected: selected.toString(), before: before.toString().slice(-80), after: after.toString().slice(0, 80) }
  }

  async function apply(type, target, remove = false) {
    if (busy || !app.path) return
    busy = true
    app.status = "saving"
    const result = await command("editor-mark", { path: app.path, type, remove, ...described(target) })
      .catch(error => ({ error: "failed", message: error.message }))
    busy = false
    if (result.error) {
      app.status = "saved"
      toast(result.message, "warning")
      return
    }
    app.status = "saved"
    app.savedAt = Date.now()
    window.getSelection()?.removeAllRanges()
    range = null
    hovered = null
  }

  function removeMark(element) {
    const mark = MARKS.find(each => element.matches(each.elements))
    const whole = document.createRange()
    whole.selectNodeContents(element)
    apply(mark.type, whole, true)
  }

  function onkeydown(event) {
    if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || !range) return
    const mark = MARKS.find(each => each.key === event.key.toLowerCase())
    if (!mark) return
    event.preventDefault()
    apply(mark.type, range)
  }

  // A press keeps the selection; the buttons act on click.
  const keep = (event) => event.preventDefault()
</script>

<svelte:window {onkeydown} />

{#if !app.path}
  <!-- A generated page has no file to mark. -->
{:else if position && range}
  <div class="vowel-reader-bar vowel-surface" data-vowel-client role="toolbar" aria-label="Mark the selection" style="top: {position.top}px; left: {position.left}px">
    {#each MARKS as mark}
      <button type="button" class="vowel-button icon-only" title={mark.title} aria-label={mark.name} aria-keyshortcuts={mark.keys} aria-pressed={pressed.has(mark.type)} disabled={busy} onmousedown={keep} onclick={() => apply(mark.type, range)}>{@html ICONS[mark.icon]}</button>
    {/each}
  </div>
{:else if position && hovered}
  {@const name = hovered.matches("mark") ? "Remove highlight" : "Remove strikethrough"}
  <div class="vowel-reader-bar vowel-surface" data-vowel-client role="toolbar" aria-label="Mark" style="top: {position.top}px; left: {position.left}px">
    <button type="button" class="vowel-button icon-only" title={name} aria-label={name} disabled={busy} onmousedown={keep} onclick={() => removeMark(hovered)}>{@html ICONS.close}</button>
  </div>
{/if}

<style>
  .vowel-reader-bar {
    position: absolute;
    z-index: 1600;
    display: flex;
    gap: 1ch;
    padding: 0.5em 1ch;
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
