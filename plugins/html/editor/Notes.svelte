<script>
  import { app } from "./app.svelte.js"

  // Footnote and link definitions: the page shows footnotes below its
  // content, and a link definition nowhere, so they are edited here, as
  // markdown, in place in the file.
  const visible = $derived(app.notes.filter(note => !note.deleted))
  let open = $state(false)

  function grow(element) {
    const fit = () => {
      element.style.blockSize = "auto"
      element.style.blockSize = `${element.scrollHeight + 2}px`
    }
    fit()
    element.addEventListener("input", fit)
  }
</script>

{#if visible.length}
  <details class="vowel-notes" data-vowel-client bind:open>
    <summary>Footnotes and link definitions <span>{visible.length}</span></summary>
    {#each app.notes as note (note.key)}
      {#if !note.deleted}
        <div class="note">
          <textarea use:grow bind:value={note.markdown} spellcheck="true" aria-label="Footnote or link definition, as markdown"></textarea>
          <button type="button" title="Remove" onclick={() => (note.deleted = true)}>×</button>
        </div>
      {/if}
    {/each}
  </details>
{/if}

<style>
  .vowel-notes {
    margin-block-start: 2rem;
    font: inherit;
    color: color-mix(in oklab, currentColor 80%, transparent);
  }

  summary {
    cursor: pointer;
    color: color-mix(in oklab, currentColor 55%, transparent);
  }

  summary span {
    padding: 0 8px;
    background: color-mix(in oklab, currentColor 8%, transparent);
    border-radius: 8px;
  }

  .note {
    display: flex;
    gap: 6px;
    margin-block-start: 6px;
  }

  textarea {
    flex: 1;
    min-block-size: 2.2em;
    padding: 7px 10px;
    font: inherit;
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    color: inherit;
    background: color-mix(in oklab, currentColor 4%, transparent);
    border: 1px solid transparent;
    border-radius: 4px;
    resize: none;
  }

  textarea:focus {
    outline: none;
    border-color: rgb(35 131 226 / 0.5);
    background: var(--color-background-menu, Canvas);
  }

  button {
    align-self: start;
    inline-size: 28px;
    block-size: 28px;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    opacity: 0.5;
  }

  button:hover {
    opacity: 1;
    background: color-mix(in oklab, currentColor 8%, transparent);
  }
</style>
