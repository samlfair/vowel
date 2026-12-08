<script>
  import ValueField from "./ValueField.svelte"
  import { ICONS } from "./icons.js"
  import { kindOf, inferScalar } from "./values.js"

  // One value of a settings file, edited as what it is: an object as
  // nested fields, a list of objects (social_links) as a group per item,
  // a list of words as chips, and a scalar as a field of its kind.
  // `onchange` receives the whole new value. A value of no known kind is
  // read as YAML would when its field is left: `3` is a number, `true` a
  // boolean.
  let { value, kind = null, options = [], onchange, readonly = false, label = "" } = $props()
  const infer = $derived(kind === null || kind === "yaml")

  const shape = $derived(kind === "tags" ? "list" : kind === "yaml" ? kindOf(value) : kind ?? kindOf(value))

  // A list may be written as one word (`styles: ./page.css`).
  const items = $derived(Array.isArray(value) ? value : value === null || value === undefined || value === "" ? [] : [value])

  function addWord(event) {
    if (event.key !== "Enter" && event.key !== ",") return
    event.preventDefault()
    const word = event.currentTarget.value.trim()
    if (!word) return
    onchange([...items, word])
    event.currentTarget.value = ""
  }

  const entries = $derived(value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : [])

  function setEntry(key, next) {
    onchange({ ...value, [key]: next })
  }

  function removeEntry(key) {
    const { [key]: _, ...rest } = value
    onchange(rest)
  }

  function addEntry(event) {
    if (event.key !== "Enter") return
    event.preventDefault()
    const key = event.currentTarget.value.trim().replace(/\s+/g, "_")
    if (!key || key in (value ?? {})) return
    onchange({ ...(value ?? {}), [key]: "" })
    event.currentTarget.value = ""
  }

  /** A new item of a list of objects has the first item's keys, empty. */
  function addItem() {
    const template = Object.fromEntries(Object.keys(items[0] ?? { label: "", url: "" }).map(key => [key, ""]))
    onchange([...items, template])
  }
</script>

{#if shape === "boolean"}
  <input type="checkbox" checked={Boolean(value)} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.checked)} />
{:else if shape === "number"}
  <input class="vowel-field" type="number" value={value ?? ""} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value === "" ? null : Number(event.currentTarget.value))} />
{:else if shape === "date"}
  <input class="vowel-field" type="date" value={typeof value === "string" ? value.slice(0, 10) : ""} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value || null)} />
{:else if shape === "select"}
  <select class="vowel-field" value={value ?? ""} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value)}>
    {#each [...new Set([...options, ...(value ? [value] : [])])] as option}
      <option value={option}>{option}</option>
    {/each}
  </select>
{:else if shape === "list"}
  <div class="words">
    {#each items as word, index}
      <span class="word">{word}{#if !readonly}<button type="button" class="vowel-button icon-only" aria-label="Remove {word}" onclick={() => onchange(items.filter((_, position) => position !== index))}>{@html ICONS.close}</button>{/if}</span>
    {/each}
    {#if !readonly}<input class="vowel-field add-word" placeholder="Add…" aria-label="Add to {label}" onkeydown={addWord} onblur={(event) => { const word = event.currentTarget.value.trim(); if (word) { onchange([...items, word]); event.currentTarget.value = "" } }} />{/if}
  </div>
{:else if shape === "object"}
  <div class="nested">
    {#each entries as [key, nested] (key)}
      <div class="entry">
        <span class="key vowel-grey">{key}</span>
        <ValueField value={nested} label={key} {readonly} onchange={(next) => setEntry(key, next)} />
        {#if !readonly}<button type="button" class="vowel-button icon-only remove" aria-label="Remove {key}" onclick={() => removeEntry(key)}>{@html ICONS.close}</button>{/if}
      </div>
    {/each}
    {#if !readonly}<input class="vowel-field add-key" placeholder="New key…" aria-label="A new key in {label}" onkeydown={addEntry} />{/if}
  </div>
{:else if shape === "objects"}
  <div class="items">
    {#each items as item, index}
      <div class="item">
        <ValueField value={item} label="{label} {index + 1}" {readonly} onchange={(next) => onchange(items.map((current, position) => (position === index ? next : current)))} />
        {#if !readonly}<button type="button" class="vowel-button remove-item" onclick={() => onchange(items.filter((_, position) => position !== index))}>{@html ICONS.trash}Remove</button>{/if}
      </div>
    {/each}
    {#if !readonly}<button type="button" class="vowel-button vowel-grey" onclick={addItem}>{@html ICONS.plus}Add one</button>{/if}
  </div>
{:else if shape === "long"}
  <textarea class="vowel-field" rows="3" value={value ?? ""} placeholder="Empty" disabled={readonly} aria-label={label} oninput={(event) => onchange(event.currentTarget.value)}></textarea>
{:else}
  <input class="vowel-field" type="text" value={value ?? ""} placeholder="Empty" disabled={readonly} aria-label={label} oninput={(event) => onchange(event.currentTarget.value)} onchange={(event) => { if (infer) onchange(inferScalar(event.currentTarget.value)) }} />
{/if}

<style>
  input[type="text"],
  input[type="number"],
  input[type="date"],
  select,
  textarea {
    inline-size: 100%;
  }

  textarea {
    resize: vertical;
  }

  input[type="checkbox"] {
    justify-self: start;
    inline-size: 1em;
    block-size: 1em;
    margin: 0.4em 0;
    accent-color: var(--color-link-body, LinkText);
  }

  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em;
    align-items: center;
  }

  .word {
    display: inline-flex;
    align-items: center;
    padding-inline-start: 0.5em;
    background: color-mix(in oklab, currentColor 8%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  .word .vowel-button {
    padding: 0.25em;
  }

  .add-word {
    flex: 1;
    min-inline-size: 6em;
  }

  /* An object's keys, each beside its value, indented under its key. */
  .nested {
    display: grid;
    gap: 0.25em;
    padding-inline-start: 0.75em;
    border-inline-start: 1px solid color-mix(in oklab, currentColor 15%, transparent);
  }

  .entry {
    display: grid;
    grid-template-columns: minmax(4em, max-content) minmax(0, 1fr) auto;
    gap: 0.5em;
    align-items: start;
  }

  .key {
    padding-block: 0.3em;
    overflow-wrap: anywhere;
  }

  .remove {
    opacity: 0;
  }

  .entry:hover>.remove,
  .remove:focus-visible {
    opacity: 1;
  }

  .items {
    display: grid;
    gap: 0.5em;
  }

  .item {
    display: grid;
    gap: 0.25em;
    padding: 0.5em;
    border: 1px solid color-mix(in oklab, currentColor 12%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  .remove-item {
    justify-self: end;
  }
</style>
