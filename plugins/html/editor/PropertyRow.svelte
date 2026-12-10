<script>
  import PropertyRow from "./PropertyRow.svelte"
  import ValueField from "./ValueField.svelte"
  import NewProperty from "./NewProperty.svelte"
  import ThemeRows from "./ThemeRows.svelte"
  import { ICONS } from "./icons.js"
  import { kindOf, iconFor } from "./values.js"
  import { labelFor } from "./properties.js"

  // One property as a row of the form's grid (chrome.js, .vowel-rows):
  // its kind's icon, its name, its value and, in the gutter, a trash can
  // that removes it, shown on hover. An object is its rows in a box,
  // under its name as the box's tab; a list of objects is one box, its
  // items apart by a hairline. Inside a box, which has no gutter, the
  // trash can ends its row's value; an item's is in the gutter beside it.
  //
  // `spec` is the property as properties.js describes it, if Vowel
  // reads it, with an object's own keys as its `properties`; `onremove`
  // is null where the row can't be removed. With `inherits`, an unset
  // value is the parent folder's, which the panel doesn't know, so the
  // theme shows no name rather than Vowel's.
  let { name, value, spec = null, nested = false, inherits = false, readonly = false, onchange, onremove = null } = $props()

  const fallback = $derived(spec?.fallback)
  const shape = $derived(spec?.kind ?? kindOf(value ?? fallback, name))
  const icon = $derived(iconFor(name, shape))
  const label = $derived(labelFor(name))
  // Vowel's own value stands in for an unset one where a field can show
  // it: a checkbox, a menu, a number.
  const shown = $derived(value === undefined && ["boolean", "select", "number"].includes(shape) ? fallback : value)

  const items = $derived(Array.isArray(value) ? value : [])
  const specs = $derived(spec?.properties ?? [])

  /** An object's value with one key changed, or removed (`undefined`). */
  function withEntry(object, key, next) {
    const { [key]: _, ...rest } = object ?? {}
    if (next === undefined) return Object.keys(rest).length ? rest : undefined
    return { ...rest, [key]: next }
  }

  /** An object's keys: those Vowel reads first, then its own. */
  function keysOf(object) {
    return [...specs.map(item => item.key), ...Object.keys(object ?? {})].filter((key, index, list) => list.indexOf(key) === index)
  }

  /** A new item of a list of objects has the first item's keys, empty. */
  function addItem() {
    const keys = specs.length ? specs.map(item => item.key) : Object.keys(items[0] ?? { label: "", url: "" })
    onchange([...items, Object.fromEntries(keys.map(key => [key, ""]))])
  }
</script>

{#snippet trash(text, onclick)}
  {#if onclick && !readonly}
    <button type="button" class="vowel-button icon-only vowel-row-remove danger" aria-label={text} title={text} {onclick}>{@html ICONS.trash}</button>
  {/if}
{/snippet}

{#snippet tab()}
  <div class="vowel-row vowel-row-tab">
    <span class="vowel-row-icon vowel-grey">{@html ICONS[icon]}</span>
    <span class="vowel-row-name" title={name}>{label}</span>
  </div>
{/snippet}

{#snippet rows(object, change)}
  {#each keysOf(object) as key (key)}
    <PropertyRow name={key} value={object?.[key]} spec={specs.find(item => item.key === key) ?? null} nested {readonly} onchange={(next) => change(withEntry(object, key, specs.some(item => item.key === key) && (next === "" || next === null) ? undefined : next))} onremove={object && key in object ? () => change(withEntry(object, key, undefined)) : null} />
  {/each}
  {#if !readonly}
    <NewProperty taken={keysOf(object)} onadd={(key) => change(withEntry(object, key, ""))} />
  {/if}
{/snippet}

{#if shape === "object"}
  {@render tab()}
  <div class="vowel-box">{@render rows(value, onchange)}</div>
  {#if !nested}{@render trash(`Remove ${label}`, onremove)}{/if}
{:else if shape === "theme"}
  {@render tab()}
  <div class="vowel-box"><ThemeRows {value} fallback={inherits ? undefined : fallback} {readonly} {onchange} /></div>
  {#if !nested}{@render trash(`Remove ${label}`, onremove)}{/if}
{:else if shape === "objects"}
  <!-- A list of objects is one box, as an object is: its items one
       after another, a hairline between them, and "New item" last. -->
  {@render tab()}
  <div class="vowel-box vowel-items">
    {#each items as item, index}
      <div class="vowel-item">
        {@render rows(item, (next) => onchange(items.map((current, position) => (position === index ? next ?? {} : current))))}
        {#if !readonly}
          <button type="button" class="vowel-button icon-only vowel-item-remove danger" aria-label="Remove {label} {index + 1}" title="Remove {label} {index + 1}" onclick={() => onchange(items.filter((_, position) => position !== index))}>{@html ICONS.trash}</button>
        {/if}
      </div>
    {/each}
    {#if !readonly}
      <button type="button" class="vowel-button vowel-grey vowel-row-new" onclick={addItem}>
        <span class="vowel-row-icon">{@html ICONS.plus}</span><span class="vowel-row-name">New item</span>
      </button>
    {/if}
  </div>
{:else}
  <div class="vowel-row">
    <span class="vowel-row-icon vowel-grey">{@html ICONS[icon]}</span>
    <span class="vowel-row-name" title={name}>{label}</span>
    <div class="vowel-row-value">
      <ValueField value={shown} {shape} infer={!spec} options={spec?.options ?? []} placeholder={fallback === undefined ? "Empty" : String(fallback)} {label} {readonly} {onchange} />
      {#if nested}{@render trash(`Remove ${label}`, onremove)}{/if}
    </div>
    {#if !nested}{@render trash(`Remove ${label}`, onremove)}{/if}
    {#if spec?.description}<p class="vowel-row-description vowel-grey">{spec.description}</p>{/if}
  </div>
{/if}
