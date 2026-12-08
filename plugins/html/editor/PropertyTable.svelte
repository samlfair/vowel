<script>
  import ValueField from "./ValueField.svelte"
  import { ICONS } from "./icons.js"
  import { kindOf, EMPTY } from "./values.js"

  // A frontmatter's keys as rows, for the settings: `data` is the file's
  // frontmatter, `edits` collects what changed ({set, unset}), which a
  // save merges into the YAML key by key (plugins/editor/source.js), so
  // comments and key order survive. `include` says which keys are this
  // table's; `suggestions` are the keys Vowel reads, offered by name.
  let { data, edits = $bindable(), include = () => true, suggestions = [], readonly = false } = $props()

  const value = (key) => key in edits.set ? edits.set[key] : data[key]
  const keys = $derived([
    ...Object.keys(data).filter(key => !edits.unset.includes(key)),
    ...Object.keys(edits.set).filter(key => !(key in data))
  ].filter(key => include(key)))

  function set(key, next) {
    edits = { set: { ...edits.set, [key]: next }, unset: edits.unset.filter(item => item !== key) }
  }

  function unset(key) {
    const { [key]: _, ...rest } = edits.set
    edits = { set: rest, unset: key in data ? [...edits.unset, key] : edits.unset }
  }

  const suggestionFor = (key) => suggestions.find(item => item.key === key)

  /** How a key's value is edited: as Vowel reads it, else as it is. */
  function kindFor(key, current) {
    const suggested = suggestionFor(key)?.kind
    if (suggested && suggested !== "yaml") return suggested
    return kindOf(current, key)
  }

  /** The kind a field is told: none for a key Vowel doesn't read, so it infers one. */
  const declaredKind = (key, current) => {
    const suggested = suggestionFor(key)?.kind
    if (suggested && suggested !== "yaml") return suggested
    const kind = kindOf(current, key)
    return kind === "text" ? null : kind
  }

  const ICON_FOR = { boolean: "boolean", number: "number", list: "list", tags: "list", object: "object", objects: "object", yaml: "object", date: "date", long: "long", select: "select", text: "text" }

  let adding = $state(false)
  let newKey = $state("")
  const available = $derived(suggestions.filter(item => !keys.includes(item.key) && include(item.key)))

  function add(key) {
    const name = key.trim().replace(/\s+/g, "_").toLowerCase()
    if (!name) return
    adding = false
    newKey = ""
    if (keys.includes(name)) return
    const suggestion = suggestionFor(name)
    set(name, suggestion?.default ?? EMPTY[suggestion?.kind ?? "text"]?.() ?? "")
  }
</script>

<div class="vowel-property-table">
  {#each keys as key (key)}
    {@const current = value(key)}
    {@const kind = kindFor(key, current)}
    {@const suggestion = suggestionFor(key)}
    <div class="row" class:wide={kind === "object" || kind === "objects"}>
      <div class="name" title={suggestion?.hint ?? key}>
        <span class="vowel-grey">{@html ICONS[ICON_FOR[kind] ?? "text"]}</span>
        <span>{suggestion?.label ?? key}</span>
      </div>
      <div class="value">
        <ValueField value={current} kind={declaredKind(key, current)} options={suggestion?.options ?? []} label={suggestion?.label ?? key} {readonly} onchange={(next) => set(key, next)} />
        {#if suggestion?.hint}<p class="hint vowel-grey">{suggestion.hint}</p>{/if}
      </div>
      {#if !readonly}
        <button type="button" class="vowel-button icon-only remove" aria-label="Remove {key}" title="Remove {key}" onclick={() => unset(key)}>{@html ICONS.close}</button>
      {/if}
    </div>
  {/each}

  {#if !readonly}
    {#if adding}
      <div class="add-form">
        <input
          class="vowel-field"
          type="text"
          placeholder="Property name"
          bind:value={newKey}
          list="vowel-property-names"
          onkeydown={(event) => { if (event.key === "Enter") add(newKey); if (event.key === "Escape") adding = false }}
          {@attach (element) => element.focus()}
        />
        <datalist id="vowel-property-names">
          {#each available as item}<option value={item.key}></option>{/each}
        </datalist>
        <button type="button" class="vowel-button" onclick={() => add(newKey)}>Add</button>
        <button type="button" class="vowel-button vowel-grey" onclick={() => (adding = false)}>Cancel</button>
      </div>
      {#if available.length}
        <div class="chips">
          {#each available.slice(0, 16) as item}
            <button type="button" class="vowel-button vowel-grey" title={item.hint} onclick={() => add(item.key)}>{item.label}</button>
          {/each}
        </div>
      {/if}
    {:else}
      <button type="button" class="vowel-button vowel-grey add" onclick={() => (adding = true)}>{@html ICONS.plus}New property</button>
    {/if}
  {/if}
</div>

<style>
  .vowel-property-table {
    display: grid;
    gap: 0.5em;
  }

  .row {
    display: grid;
    grid-template-columns: minmax(7em, 11em) minmax(0, 1fr) auto;
    gap: 0.75em;
    align-items: start;
  }

  .name {
    display: flex;
    gap: 0.5em;
    align-items: center;
    padding-block: 0.3em;
    overflow-wrap: anywhere;
  }

  .name>.vowel-grey {
    display: flex;
  }

  .value {
    display: grid;
    gap: 0.25em;
    min-inline-size: 0;
  }

  .hint {
    margin: 0;
  }

  /* An object takes the row's width, under its name. */
  .row.wide .value {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .row .remove {
    grid-column: 3;
    grid-row: 1;
    opacity: 0;
  }

  .row:hover>.remove,
  .remove:focus-visible {
    opacity: 1;
  }

  .add {
    justify-self: start;
  }

  .add-form {
    display: flex;
    gap: 0.5em;
  }

  .add-form input {
    flex: 1;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em;
  }
</style>
