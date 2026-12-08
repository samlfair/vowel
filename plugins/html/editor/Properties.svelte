<script>
  import { app } from "./app.svelte.js"
  import PropertyTable from "./PropertyTable.svelte"
  import { PAGE_PROPERTIES } from "./suggestions.js"

  // Under the page's title: its frontmatter, and the metadata written in
  // its text (a date line, an image, a description ended by a rule),
  // which the page shows above the content and the editor here.
  const LABELS = { date: "Date", image: "Image", description: "Description" }
  const natural = $derived(app.natural.filter(entry => entry.natural !== "end" && !entry.deleted))
  let open = $state(true)
  const empty = $derived(!natural.length && !Object.keys(app.data).filter(key => key !== "title").length && !Object.keys(app.edits.set).length)

  function remove(entry) {
    entry.deleted = true
    if (entry.natural !== "description") return
    const index = app.natural.indexOf(entry)
    const end = app.natural.slice(index + 1).find(item => item.natural === "end")
    if (end) end.deleted = true
  }
</script>

<div class="vowel-properties" role="group" class:empty data-vowel-client aria-label="Page properties">
  {#if app.yamlError}
    <p class="warning">This page's frontmatter isn't valid YAML, so its properties can't be edited here: {app.yamlError}. Fix it in the page source (••• → Edit page source).</p>
  {/if}
  {#if !empty}
    <button type="button" class="toggle" onclick={() => (open = !open)} aria-expanded={open}>{open ? "▾" : "▸"} Properties</button>
  {/if}
  {#if open || empty}
    {#each natural as entry (entry.key)}
      <div class="natural">
        <div class="name" title="Written in the page's text, above the content"><span class="icon">✎</span>{LABELS[entry.natural] ?? entry.natural} <small>in text</small></div>
        {#if entry.natural === "description"}
          <textarea rows="2" bind:value={entry.markdown}></textarea>
        {:else}
          <input type="text" bind:value={entry.markdown} />
        {/if}
        <button type="button" class="remove" title="Remove" onclick={() => remove(entry)}>×</button>
      </div>
    {/each}
    <PropertyTable data={app.data} bind:edits={app.edits} hidden={["title"]} suggestions={PAGE_PROPERTIES} readonly={Boolean(app.yamlError)} />
  {/if}
</div>

<style>
  .vowel-properties {
    text-align: start;
    margin-block: 0;
    padding-block-end: 0.75rem;
    border-block-end: 1px solid rgb(55 53 47 / 0.09);
    font: 14px/1.4 system-ui, sans-serif;
    color: #37352f;
  }

  .vowel-properties.empty {
    padding: 0;
    border: 0;
  }

  .toggle {
    display: block;
    margin: 0 0 4px;
    padding: 2px 6px;
    font: 500 12px system-ui, sans-serif;
    color: rgb(55 53 47 / 0.5);
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  .toggle:hover {
    background: rgb(55 53 47 / 0.06);
  }

  .warning {
    padding: 8px 10px;
    color: #9f6b00;
    background: #fbf3db;
    border-radius: 4px;
  }

  .natural {
    display: grid;
    grid-template-columns: minmax(8rem, 11rem) 1fr 24px;
    gap: 6px;
    align-items: start;
  }

  .name {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 5px 6px;
    color: rgb(55 53 47 / 0.65);
  }

  .name small {
    font-size: 11px;
    opacity: 0.6;
  }

  .icon {
    inline-size: 18px;
    font-size: 11px;
    text-align: center;
    opacity: 0.7;
  }

  input,
  textarea {
    box-sizing: border-box;
    inline-size: 100%;
    padding: 5px 6px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
    resize: vertical;
  }

  input:hover,
  textarea:hover {
    background: rgb(55 53 47 / 0.05);
  }

  input:focus,
  textarea:focus {
    outline: none;
    background: #fff;
    border-color: rgb(35 131 226 / 0.55);
  }

  .remove {
    margin-block-start: 4px;
    inline-size: 24px;
    block-size: 24px;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    opacity: 0;
  }

  .natural:hover .remove {
    opacity: 0.45;
  }
</style>
