<script>
  import { untrack } from "svelte"

  // Text edited in place, in the element the page shows it in. Its text
  // is set once, when it is made (remount to show a new value), so the
  // caret is never moved by a re-render. Enter ends a one-line value.
  let { value = "", tag = "span", multiline = false, placeholder = "Empty", onchange, onblur = () => {}, label = "", class: className = "", ...rest } = $props()

  function text(element) {
    element.textContent = untrack(() => value ?? "")
  }

  function onkeydown(event) {
    if (event.key === "Enter" && !multiline && !event.isComposing) {
      event.preventDefault()
      event.currentTarget.blur()
    }
    if (event.key === "Escape") event.currentTarget.blur()
  }
</script>

<svelte:element
  this={tag}
  class="vowel-editable {className}"
  contenteditable="plaintext-only"
  role="textbox"
  tabindex="0"
  aria-label={label}
  aria-multiline={multiline}
  data-placeholder={placeholder}
  spellcheck="true"
  {...rest}
  {@attach text}
  oninput={(event) => onchange(event.currentTarget.textContent)}
  onblur={(event) => onblur(event.currentTarget.textContent)}
  {onkeydown}
></svelte:element>
