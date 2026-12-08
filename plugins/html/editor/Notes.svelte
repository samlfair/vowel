<script>
  import { app } from "./app.svelte.js"
  import { ICONS } from "./icons.js"
  import { noteParts, noteMarkdown } from "./notes.js"

  // The page's footnotes, and its link references (the definitions that
  // `[text][label]` links point to), after the content, as rows of the
  // form's grid (chrome.js): the label, then the text, which grows to
  // fit it. The page shows footnotes at its end and link references
  // nowhere, so they are edited here, in place in the file.
  const visible = $derived(app.notes.filter(note => !note.deleted).map(note => ({ note, parts: noteParts(note.markdown) })))
  const groups = $derived([
    { label: "Footnotes", icon: "definition", notes: visible.filter(item => item.parts.kind === "footnote") },
    { label: "Link references", icon: "link", notes: visible.filter(item => item.parts.kind === "link") }
  ].filter(group => group.notes.length))

  function grow(element) {
    const fit = () => {
      element.style.blockSize = "auto"
      element.style.blockSize = `${element.scrollHeight + 2}px`
    }
    requestAnimationFrame(fit)
    element.addEventListener("input", fit)
  }

  // A footnote just inserted (actions.js) is focused, to write its text.
  $effect(() => {
    const focus = (event) => requestAnimationFrame(() => document.querySelector(`.vowel-notes textarea[data-label="${CSS.escape(event.detail.label)}"]`)?.focus())
    window.addEventListener("vowel-open-notes", focus)
    return () => window.removeEventListener("vowel-open-notes", focus)
  })
</script>

{#each groups as group (group.label)}
  <section class="vowel-notes" data-vowel-client aria-label={group.label}>
    <h2 class="vowel-grey">{group.label}</h2>
    <div class="vowel-rows">
      {#each group.notes as { note, parts } (note.key ?? note.id)}
        <div class="vowel-row">
          <span class="vowel-row-icon vowel-grey">{@html ICONS[group.icon]}</span>
          <label class="vowel-row-name" for="vowel-note-{parts.label}">{parts.label}</label>
          <div class="vowel-row-value">
            <textarea id="vowel-note-{parts.label}" class="vowel-field" rows="1" data-label={parts.label} value={parts.body} spellcheck="true" {@attach grow} oninput={(event) => (note.markdown = noteMarkdown(parts, event.currentTarget.value))}></textarea>
          </div>
          <button type="button" class="vowel-button icon-only vowel-row-remove" aria-label="Remove {parts.label}" title="Remove" onclick={() => (note.deleted = true)}>{@html ICONS.close}</button>
        </div>
      {/each}
    </div>
  </section>
{/each}

<style>
  .vowel-notes {
    margin-block-start: 2rem;
    font: inherit;
  }

  h2 {
    margin: 0 0 0.5em;
    font: inherit;
    font-weight: bolder;
  }

  textarea {
    overflow: hidden;
    resize: none;
  }
</style>
