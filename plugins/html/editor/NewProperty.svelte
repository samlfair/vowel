<script>
  import { ICONS } from "./icons.js"
  import { iconFor } from "./values.js"
  import { labelFor } from "./properties.js"

  // "New property" at the end of a form's rows: a button that lines up
  // with the rows' icons and names, then a name in the names' column,
  // its kind's icon beside it as it is known, Add and Cancel where the
  // values start, and the properties Vowel reads under it as badges.
  // `onadd` receives the key, in snake case.
  let { suggestions = [], taken = [], onadd, label = "New property" } = $props()

  let adding = $state(false)
  let name = $state("")

  const keyOf = (text) => text.trim().replace(/\s+/g, "_").toLowerCase()
  const match = $derived(suggestions.find(item => item.key === keyOf(name)))
  const icon = $derived(match ? iconFor(match.key, match.kind) : "text")
  const offered = $derived(suggestions.filter(item => !taken.includes(item.key) && item.key.includes(keyOf(name))))

  function add(key) {
    const chosen = keyOf(key)
    if (!chosen) return
    adding = false
    name = ""
    if (!taken.includes(chosen)) onadd(chosen)
  }

  function cancel() {
    adding = false
    name = ""
  }
</script>

{#if adding}
  <div class="vowel-row">
    <span class="vowel-row-icon vowel-grey">{@html ICONS[icon]}</span>
    <input
      class="vowel-field vowel-row-name"
      type="text"
      placeholder="Property name"
      aria-label="Property name"
      spellcheck="false"
      bind:value={name}
      {@attach (element) => element.focus()}
      onkeydown={(event) => { if (event.key === "Enter" && !event.isComposing) add(name); if (event.key === "Escape") { event.stopPropagation(); cancel() } }}
    />
    <div class="vowel-row-value">
      <button type="button" class="vowel-button primary" disabled={!keyOf(name)} onclick={() => add(name)}>Add</button>
      <button type="button" class="vowel-button" onclick={cancel}>Cancel</button>
    </div>
  </div>
  {#if offered.length}
    <div class="vowel-row-badges">
      {#each offered as item (item.key)}
        <button type="button" class="vowel-badge" onclick={() => add(item.key)}>{@html ICONS[iconFor(item.key, item.kind)]}{labelFor(item.key)}</button>
      {/each}
    </div>
  {/if}
{:else}
  <button type="button" class="vowel-button vowel-grey vowel-row-new" onclick={() => (adding = true)}>
    <span class="vowel-row-icon">{@html ICONS.plus}</span><span class="vowel-row-name">{label}</span>
  </button>
{/if}
