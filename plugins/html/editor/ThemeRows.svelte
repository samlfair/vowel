<script>
  import { ICONS } from "./icons.js"
  import { THEMES, labelFor } from "./properties.js"
  import { rampSettings } from "../../markdown/typography.js"
  import { fallbackColors, schemeSettings } from "../../markdown/brandColors.js"

  // A settings.md's `theme`, as rows in its box: its name, its two
  // colors, the scheme's four numbers and the headings' ramps. Written
  // as a name alone while that is all it sets, else as a mapping.
  // `fallback` is the name an unset theme has, the root's; a folder's is
  // its parent's, unknown here, so its menu starts empty.
  let { value, fallback, readonly = false, onchange } = $props()

  const theme = $derived(value && typeof value === "object" && !Array.isArray(value) ? value : typeof value === "string" ? { name: value } : {})
  const colors = $derived([0, 1].map(index => theme.colors?.[index] ?? fallbackColors[index]))

  const SLIDERS = [
    ...schemeSettings.map(setting => ({ key: setting.key, min: 0, max: 1, step: 0.01, unit: "", default: setting.default })),
    ...rampSettings
  ]

  function set(key, next) {
    const { [key]: _, ...rest } = theme
    const changed = next === undefined ? rest : { ...rest, [key]: next }
    const keys = Object.keys(changed)
    if (!keys.length) return onchange(undefined)
    onchange(keys.length === 1 && keys[0] === "name" ? changed.name : changed)
  }

  /** Both seeds are written together: colorhorse takes a pair. */
  function setColor(index, color) {
    set("colors", colors.map((current, position) => (position === index ? color : current)))
  }
</script>

<div class="vowel-row">
  <span class="vowel-row-icon vowel-grey">{@html ICONS.select}</span>
  <span class="vowel-row-name">Name</span>
  <div class="vowel-row-value">
    <select class="vowel-field" value={theme.name ?? fallback ?? ""} disabled={readonly} aria-label="Theme name" onchange={(event) => set("name", event.currentTarget.value)}>
      {#if !theme.name && !fallback}<option value="" disabled></option>{/if}
      {#each [...new Set([...THEMES, ...(theme.name ? [theme.name] : [])])] as name}<option value={name}>{name}</option>{/each}
    </select>
  </div>
</div>

<div class="vowel-row">
  <span class="vowel-row-icon vowel-grey">{@html ICONS.color}</span>
  <span class="vowel-row-name">Colors</span>
  <div class="vowel-row-value">
    {#each colors as color, index}
      <input type="color" value={color} disabled={readonly} aria-label="Color {index + 1}" oninput={(event) => setColor(index, event.currentTarget.value)} />
    {/each}
    <span class="spacer"></span>
    {#if theme.colors && !readonly}
      <button type="button" class="vowel-button icon-only vowel-row-remove danger" aria-label="Use Vowel's colors" title="Use Vowel's colors" onclick={() => set("colors", undefined)}>{@html ICONS.trash}</button>
    {/if}
  </div>
</div>

{#each SLIDERS as setting (setting.key)}
  {@const unset = theme[setting.key] === undefined}
  <div class="vowel-row">
    <span class="vowel-row-icon vowel-grey">{@html ICONS.slider}</span>
    <span class="vowel-row-name">{labelFor(setting.key)}</span>
    <div class="vowel-row-value">
      <input type="range" class:unset min={setting.min} max={setting.max} step={setting.step} value={unset ? 0 : Number(theme[setting.key])} disabled={readonly} aria-label={labelFor(setting.key)} oninput={(event) => set(setting.key, Number(event.currentTarget.value))} />
      <output>{unset ? "" : `${theme[setting.key]}${setting.unit}`}</output>
      {#if !unset && !readonly}
        <button type="button" class="vowel-button icon-only vowel-row-remove danger" aria-label="Reset {labelFor(setting.key)}" title="Reset" onclick={() => set(setting.key, undefined)}>{@html ICONS.trash}</button>
      {/if}
    </div>
  </div>
{/each}

<style>
  input[type="color"] {
    inline-size: 2.5em;
    block-size: 2em;
    padding: 0.15em;
    background: none;
    border: 1px solid color-mix(in oklab, currentColor 18%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;
  }

  input[type="range"] {
    flex: 1;
    min-inline-size: 0;
    accent-color: var(--color-link-body, LinkText);

    /* Unset: at 0, grey, with no value beside it. */
    &.unset {
      filter: grayscale(1);
      opacity: 0.45;
    }
  }

  .spacer {
    flex: 1;
  }

  output {
    min-inline-size: 4em;
    font-variant-numeric: tabular-nums;
    text-align: end;
  }

  /* The trash can keeps its place, so the sliders don't change width. */
  .vowel-row-value:not(:has(.vowel-row-remove))::after {
    content: "";
    flex: none;
    inline-size: 2em;
  }
</style>
