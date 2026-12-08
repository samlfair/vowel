<script>
  import PropertyRow from "./PropertyRow.svelte"
  import ValueField from "./ValueField.svelte"
  import NewProperty from "./NewProperty.svelte"
  import ThemeRows from "./ThemeRows.svelte"
  import { ICONS } from "./icons.js"
  import { kindOf, KIND_ICONS } from "./values.js"
  import { labelFor } from "./properties.js"

  // One property as a row of the form's grid (chrome.js, .vowel-rows):
  // its kind's icon, its name, its value and, in the gutter, a button
  // that removes it. An object is its rows in a box under its name, and
  // a list of objects a box per item; their rows line up with the
  // rest, and their trash is in the gutter beside the box. Inside a
  // box, which has no gutter, a remove button ends its row's value.
  //
  // `spec` is the property as properties.js describes it, if Vowel
  // reads it; `onremove` is null where the row can't be removed.
  let { name, value, spec = null, nested = false, readonly = false, onchange, onremove = null } = $props()

  const fallback = $derived(spec?.fallback)
  const shape = $derived(spec?.kind ?? kindOf(value ?? fallback, name))
  const icon = $derived(["tag", "tags"].includes(name) ? "tag" : KIND_ICONS[shape] ?? "text")
  const label = $derived(labelFor(name))
  // Vowel's own value stands in for an unset one where a field can show
  // it: a checkbox, a menu, a number.
  const shown = $derived(value === undefined && ["boolean", "select", "number"].includes(shape) ? fallback : value)

  const items = $derived(Array.isArray(value) ? value : [])

  /** An object's value with one key changed, or removed (`undefined`). */
  function withEntry(object, key, next) {
    const { [key]: _, ...rest } = object ?? {}
    return next === undefined ? rest : { ...rest, [key]: next }
  }

  /** A new item of a list of objects has the first item's keys, empty. */
  function addItem() {
    const template = Object.fromEntries(Object.keys(items[0] ?? { label: "", url: "" }).map(key => [key, ""]))
    onchange([...items, template])
  }
</script>

{#snippet remove(kind, text, onclick)}
  {#if onclick && !readonly}
    <button type="button" class="vowel-button icon-only vowel-row-remove" class:danger={kind === "trash"} aria-label={text} title={text} {onclick}>{@html ICONS[kind]}</button>
  {/if}
{/snippet}

{#snippet head(withRemove)}
  <div class="vowel-row">
    <span class="vowel-row-icon vowel-grey">{@html ICONS[icon]}</span>
    <span class="vowel-row-name" title={name}>{label}</span>
    <div class="vowel-row-value">
      {#if withRemove}{@render remove("trash", `Remove ${label}`, onremove)}{/if}
    </div>
  </div>
{/snippet}

{#snippet box(object, change, removeBox, removeText)}
  <div class="vowel-box">
    {#each Object.entries(object ?? {}) as [key, entry] (key)}
      <PropertyRow name={key} value={entry} nested {readonly} onchange={(next) => change(withEntry(object, key, next))} onremove={() => change(withEntry(object, key, undefined))} />
    {/each}
    {#if !readonly}
      <NewProperty taken={Object.keys(object ?? {})} onadd={(key) => change(withEntry(object, key, ""))} />
    {/if}
  </div>
  {@render remove("trash", removeText, removeBox)}
{/snippet}

{#if shape === "object"}
  {@render head(nested)}
  {@render box(value, onchange, nested ? null : onremove, `Remove ${label}`)}
{:else if shape === "theme"}
  {@render head(nested)}
  <div class="vowel-box"><ThemeRows {value} {readonly} {onchange} /></div>
  {@render remove("trash", `Remove ${label}`, nested ? null : onremove)}
{:else if shape === "objects"}
  {@render head(false)}
  {#each items as item, index}
    {@render box(item, (next) => onchange(items.map((current, position) => (position === index ? next : current))), () => onchange(items.filter((_, position) => position !== index)), `Remove ${label} ${index + 1}`)}
  {/each}
  {#if !readonly}
    <button type="button" class="vowel-button vowel-grey vowel-row-new" onclick={addItem}>
      <span class="vowel-row-icon">{@html ICONS.plus}</span><span class="vowel-row-name">New item</span>
    </button>
  {/if}
{:else}
  <div class="vowel-row">
    <span class="vowel-row-icon vowel-grey">{@html ICONS[icon]}</span>
    <span class="vowel-row-name" title={name}>{label}</span>
    <div class="vowel-row-value">
      <ValueField value={shown} {shape} infer={!spec} options={spec?.options ?? []} placeholder={fallback === undefined ? "Empty" : String(fallback)} {label} {readonly} {onchange} />
      {#if nested}{@render remove("close", `Remove ${label}`, onremove)}{/if}
    </div>
    {#if !nested}{@render remove("close", `Remove ${label}`, onremove)}{/if}
    {#if spec?.description}<p class="vowel-row-description vowel-grey">{spec.description}</p>{/if}
  </div>
{/if}
