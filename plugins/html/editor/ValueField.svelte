<script>
  import { ICONS } from "./icons.js"
  import { inferScalar } from "./values.js"

  // One value, edited as what it is: a list of words as badges, and a
  // scalar as a field of its kind. Objects and lists of objects are rows
  // of their own (PropertyRow.svelte). `onchange` receives the whole new
  // value. With `infer`, text is read as YAML would when its field is
  // left: `3` is a number, `true` a boolean.
  let { value, shape, infer = false, options = [], placeholder = "Empty", onchange, readonly = false, label = "" } = $props()

  // A list may be written as one word (`styles: ./page.css`).
  const items = $derived(Array.isArray(value) ? value : value === null || value === undefined || value === "" ? [] : [value])

  function addWord(field) {
    const word = field.value.trim()
    if (!word) return
    onchange([...items, word])
    field.value = ""
  }
</script>

{#if shape === "boolean"}
  <input type="checkbox" checked={Boolean(value)} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.checked)} />
{:else if shape === "number"}
  <input class="vowel-field" type="number" value={value ?? ""} {placeholder} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value === "" ? null : Number(event.currentTarget.value))} />
{:else if shape === "date"}
  <input class="vowel-field" type="date" value={typeof value === "string" ? value.slice(0, 10) : ""} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value || null)} />
{:else if shape === "select"}
  <select class="vowel-field" value={value ?? ""} disabled={readonly} aria-label={label} onchange={(event) => onchange(event.currentTarget.value)}>
    {#each [...new Set([...options, ...(value ? [value] : [])])] as option}
      <option value={option}>{option}</option>
    {/each}
  </select>
{:else if shape === "list" || shape === "tags"}
  <div class="words">
    {#each items as word, index}
      <span class="vowel-badge">{word}{#if !readonly}<button type="button" aria-label="Remove {word}" onclick={() => onchange(items.filter((_, position) => position !== index))}>{@html ICONS.close}</button>{/if}</span>
    {/each}
    {#if !readonly}
      <input class="vowel-field" placeholder="Add…" aria-label="Add to {label}" onkeydown={(event) => { if ((event.key === "Enter" || event.key === ",") && !event.isComposing) { event.preventDefault(); addWord(event.currentTarget) } }} onblur={(event) => addWord(event.currentTarget)} />
    {/if}
  </div>
{:else if shape === "long"}
  <textarea class="vowel-field" rows="3" value={value ?? ""} {placeholder} disabled={readonly} aria-label={label} oninput={(event) => onchange(event.currentTarget.value)}></textarea>
{:else}
  <input class="vowel-field" type="text" value={value ?? ""} {placeholder} disabled={readonly} aria-label={label} oninput={(event) => onchange(event.currentTarget.value)} onchange={(event) => { if (infer) onchange(inferScalar(event.currentTarget.value)) }} />
{/if}

<style>
  .vowel-field {
    inline-size: 100%;
  }

  textarea {
    resize: vertical;
  }

  input[type="checkbox"] {
    justify-self: start;
    inline-size: 1em;
    block-size: 1em;
    margin: 0.55em 0;
    accent-color: var(--color-link-body, LinkText);
  }

  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em;
    align-items: center;

    & input {
      flex: 1;
      inline-size: auto;
      min-inline-size: 6em;
    }
  }
</style>
