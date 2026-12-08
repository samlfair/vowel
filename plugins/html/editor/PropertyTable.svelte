<script>
  import { parse, stringify } from "yaml"

  // Frontmatter as Notion's property rows. `data` is the file's
  // frontmatter; `edits` collects what changed ({set, unset}), which a
  // save merges into the YAML key by key (plugins/editor/source.js), so
  // comments and key order survive. `hidden` keys have their own UI.
  let { data, edits = $bindable(), hidden = [], suggestions = [], readonly = false } = $props()

  const value = (key) => key in edits.set ? edits.set[key] : data[key]
  const keys = $derived([
    ...Object.keys(data).filter(key => !edits.unset.includes(key)),
    ...Object.keys(edits.set).filter(key => !(key in data))
  ].filter(key => !hidden.includes(key)))

  function set(key, next) {
    edits = { set: { ...edits.set, [key]: next }, unset: edits.unset.filter(item => item !== key) }
  }

  function unset(key) {
    const { [key]: _, ...rest } = edits.set
    edits = { set: rest, unset: key in data ? [...edits.unset, key] : edits.unset }
  }

  /** What a value looks like, and so how it is edited. */
  function kindOf(key, current) {
    const suggestion = suggestions.find(item => item.key === key)
    if (suggestion?.kind) return suggestion.kind
    if (typeof current === "boolean") return "boolean"
    if (typeof current === "number") return "number"
    if (Array.isArray(current) && current.every(item => item === null || typeof item !== "object")) return "tags"
    if (current && typeof current === "object") return "yaml"
    if (/date$|^date|_at$/.test(key) || (typeof current === "string" && /^\d{4}-\d{2}-\d{2}$/.test(current))) return "date"
    if (typeof current === "string" && (current.length > 60 || current.includes("\n"))) return "long"
    return "text"
  }

  const ICONS = { boolean: "☑", number: "#", tags: "≡", yaml: "{}", date: "◷", long: "¶", text: "Aa", select: "◉" }

  function addTag(key, event) {
    if (event.key !== "Enter" && event.key !== ",") return
    event.preventDefault()
    const text = event.currentTarget.value.trim()
    if (!text) return
    set(key, [...(value(key) ?? []), text])
    event.currentTarget.value = ""
  }

  function yamlText(current) {
    return stringify(current).trimEnd()
  }

  function setYAML(key, text, element) {
    try {
      set(key, parse(text))
      element.setCustomValidity("")
    } catch (error) {
      element.setCustomValidity(error.message)
      element.reportValidity()
    }
  }

  // Adding a property: a name, and its kind for the empty value.
  let adding = $state(false)
  let newKey = $state("")
  const available = $derived(suggestions.filter(item => !keys.includes(item.key) && !hidden.includes(item.key)))
  const EMPTY = { text: "", long: "", date: new Date().toISOString().slice(0, 10), boolean: true, number: 0, tags: [], yaml: {}, select: "" }

  function add(key, kind = "text") {
    const name = key.trim().replace(/\s+/g, "_").toLowerCase()
    if (!name) return
    if (keys.includes(name)) {
      adding = false
      return
    }
    const suggestion = suggestions.find(item => item.key === name)
    set(name, suggestion?.default ?? EMPTY[suggestion?.kind ?? kind])
    adding = false
    newKey = ""
  }
</script>

<div class="vowel-properties-table">
  {#each keys as key (key)}
    {@const current = value(key)}
    {@const kind = kindOf(key, current)}
    {@const suggestion = suggestions.find(item => item.key === key)}
    <div class="row">
      <div class="name" title={suggestion?.hint ?? key}><span class="icon">{ICONS[kind]}</span>{suggestion?.label ?? key}</div>
      <div class="value">
        {#if kind === "boolean"}
          <input type="checkbox" checked={Boolean(current)} disabled={readonly} onchange={(event) => set(key, event.currentTarget.checked)} />
        {:else if kind === "number"}
          <input type="number" value={current ?? ""} disabled={readonly} onchange={(event) => set(key, event.currentTarget.value === "" ? null : Number(event.currentTarget.value))} />
        {:else if kind === "date"}
          <input type="date" value={typeof current === "string" ? current.slice(0, 10) : ""} disabled={readonly} onchange={(event) => set(key, event.currentTarget.value || null)} />
        {:else if kind === "select"}
          <select value={current ?? ""} disabled={readonly} onchange={(event) => set(key, event.currentTarget.value)}>
            {#each [...new Set([...(suggestion.options ?? []), ...(current ? [current] : [])])] as option}
              <option value={option}>{option}</option>
            {/each}
          </select>
        {:else if kind === "tags"}
          <div class="tags">
            {#each current ?? [] as tag, index}
              <span class="tag">{tag}<button type="button" aria-label="Remove {tag}" onclick={() => set(key, current.filter((_, position) => position !== index))}>×</button></span>
            {/each}
            <input class="tag-input" placeholder={current?.length ? "" : "Empty"} disabled={readonly} onkeydown={(event) => addTag(key, event)} onblur={(event) => { if (event.currentTarget.value.trim()) { set(key, [...(current ?? []), event.currentTarget.value.trim()]); event.currentTarget.value = "" } }} />
          </div>
        {:else if kind === "yaml"}
          <textarea class="code" rows={Math.min(8, yamlText(current).split("\n").length)} disabled={readonly} onchange={(event) => setYAML(key, event.currentTarget.value, event.currentTarget)}>{yamlText(current)}</textarea>
        {:else if kind === "long"}
          <textarea rows="2" value={current ?? ""} placeholder="Empty" disabled={readonly} oninput={(event) => set(key, event.currentTarget.value)}></textarea>
        {:else}
          <input type="text" value={current ?? ""} placeholder="Empty" disabled={readonly} oninput={(event) => set(key, event.currentTarget.value)} />
        {/if}
      </div>
      {#if !readonly}
        <button type="button" class="remove" title="Remove {key}" onclick={() => unset(key)}>×</button>
      {/if}
    </div>
  {/each}

  {#if !readonly}
    {#if adding}
      <div class="add-form">
        <input
          type="text"
          placeholder="Property name"
          bind:value={newKey}
          list="vowel-property-names"
          onkeydown={(event) => { if (event.key === "Enter") add(newKey); if (event.key === "Escape") adding = false }}
          {@attach (element) => element.focus()}
        />
        <datalist id="vowel-property-names">
          {#each available as item}<option value={item.key}>{item.label}</option>{/each}
        </datalist>
        <button type="button" onclick={() => add(newKey)}>Add</button>
        <button type="button" onclick={() => (adding = false)}>Cancel</button>
      </div>
      {#if available.length}
        <div class="chips">
          {#each available.slice(0, 12) as item}
            <button type="button" title={item.hint} onclick={() => add(item.key)}>{item.label}</button>
          {/each}
        </div>
      {/if}
    {:else}
      <button type="button" class="add" onclick={() => (adding = true)}>+ Add a property</button>
    {/if}
  {/if}
</div>

<style>
  .vowel-properties-table {
    display: grid;
    gap: 1px;
    font: 14px/1.4 system-ui, sans-serif;
    color: #37352f;
  }

  .row {
    display: grid;
    grid-template-columns: minmax(8rem, 11rem) 1fr 24px;
    align-items: start;
    gap: 6px;
    border-radius: 4px;
  }

  .row:hover {
    background: rgb(55 53 47 / 0.03);
  }

  .name {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 6px 8px;
    overflow: hidden;
    color: rgb(55 53 47 / 0.65);
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .icon {
    inline-size: 18px;
    font-size: 13px;
    text-align: center;
    opacity: 0.7;
  }

  .value {
    min-inline-size: 0;
  }

  input[type="text"],
  input[type="number"],
  input[type="date"],
  select,
  textarea,
  .tag-input {
    box-sizing: border-box;
    inline-size: 100%;
    padding: 6px 8px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 4px;
  }

  input:hover,
  select:hover,
  textarea:hover {
    background: rgb(55 53 47 / 0.05);
  }

  input:focus,
  select:focus,
  textarea:focus {
    outline: none;
    background: #fff;
    border-color: rgb(35 131 226 / 0.55);
    box-shadow: 0 0 0 3px rgb(35 131 226 / 0.15);
  }

  input[type="checkbox"] {
    margin: 8px 6px;
    accent-color: #2383e2;
  }

  textarea {
    resize: vertical;
  }

  .code {
    font: 13px/1.5 ui-monospace, monospace;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
    padding: 5px 6px;
  }

  .tag {
    display: inline-flex;
    gap: 2px;
    align-items: center;
    padding: 0 4px 0 8px;
    font-size: 14px;
    background: rgb(35 131 226 / 0.12);
    border-radius: 3px;
  }

  .tag button {
    padding: 0 6px;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
    opacity: 0.5;
  }

  .tag-input {
    flex: 1;
    min-inline-size: 6rem;
    inline-size: auto;
  }

  .remove {
    margin-block-start: 4px;
    inline-size: 28px;
    block-size: 28px;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    opacity: 0;
  }

  .row:hover .remove {
    opacity: 0.45;
  }

  .remove:hover {
    opacity: 1 !important;
    background: rgb(55 53 47 / 0.08);
  }

  .add {
    justify-self: start;
    padding: 6px 8px;
    font: inherit;
    color: rgb(55 53 47 / 0.5);
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  .add:hover {
    background: rgb(55 53 47 / 0.06);
  }

  .add-form {
    display: flex;
    gap: 6px;
    padding: 4px 0;
  }

  .add-form input {
    max-inline-size: 16rem;
    border-color: rgb(55 53 47 / 0.16);
  }

  .add-form button,
  .chips button {
    padding: 4px 10px;
    font: inherit;
    font-size: 14px;
    color: inherit;
    background: #fff;
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
    cursor: pointer;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding-block-end: 6px;
  }

  .chips button {
    font-size: 13px;
    color: rgb(55 53 47 / 0.75);
  }
</style>
