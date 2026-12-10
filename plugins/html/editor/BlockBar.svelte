<script>
  import { getContext } from "svelte"
  import { ui } from "./store.svelte.js"

  // A block's options, in a bar anchored above it: an alert's type and
  // title, a link card's url, a code block's language, a listing's view.
  // It shows while the pointer is over the block, while focus is in it,
  // and while the caret or the selection is in it, so it can be reached
  // from the keyboard as well. A click outside the text closes it: the
  // selection stays in the block, but focus has gone. Its fields keep their keys to themselves:
  // the canvas never sees typing meant for an option.
  const svedit = getContext("svedit")
  let { path, label, children } = $props()

  const active = $derived.by(() => {
    const selection = svedit.session.selection
    if (!ui.typing || !selection?.path) return false
    const inside = path.every((step, index) => selection.path[index] === step)
    if (inside && selection.path.length > path.length) return true
    // A node selection of this block, from its array.
    const array = path.slice(0, -1)
    const own = selection.type === "node" && array.every((step, index) => selection.path[index] === step) && selection.path.length === array.length
    return own && Math.min(selection.anchor_offset, selection.focus_offset) <= path.at(-1) && Math.max(selection.anchor_offset, selection.focus_offset) > path.at(-1)
  })

  /** @param {Event} event */
  const contain = (event) => event.stopPropagation()

  // What a field held when focus came to it, so Escape can put it back.
  const before = new WeakMap()

  /** @param {FocusEvent} event */
  function onfocusin(event) {
    if ("value" in event.target) before.set(event.target, event.target.value)
  }

  /**
   * Escape from an option undoes what was typed in it and goes back to
   * the text, where the caret was.
   */
  function onkeydown(event) {
    event.stopPropagation()
    if (event.key !== "Escape") return
    event.preventDefault()
    if (before.has(event.target)) event.target.value = before.get(event.target)
    event.currentTarget.closest(".svedit-canvas")?.focus()
    const session = svedit.session
    if (!session.selection) return
    const tr = session.tr
    tr.set_selection(session.selection)
    session.apply(tr)
  }
</script>

<div class="vowel-block-bar vowel-surface" class:active style="position-anchor: --{path.join('__')}" role="toolbar" tabindex="-1" aria-label={label} contenteditable="false" {onkeydown} {onfocusin} onkeyup={contain} onbeforeinput={contain} oninput={contain} onpaste={contain} onmousedown={contain}>
  {@render children()}
</div>
