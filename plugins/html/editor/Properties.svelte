<script>
  import { app } from "./app.svelte.js"
  import Editable from "./Editable.svelte"
  import { askImage } from "./actions.js"
  import { isShown, isOption } from "./keys.js"
  import { PAGE_PROPERTIES, labelFor } from "./properties.js"
  import { kindOf, inferScalar, EMPTY } from "./values.js"
  import NewProperty from "./NewProperty.svelte"
  import { toast } from "./store.svelte.js"
  import { ICONS } from "./icons.js"

  // The page's metadata, edited where and as the page shows it: the
  // elements the build renders (plugins/html/index.js's makeFrontmatter)
  // with the same tags, classes and itemprops, as <main>'s own children,
  // so the theme styles them as it does on the published page. main.js
  // mounts this twice: `above` before the breadcrumbs (the slogan, as the
  // page has it), `below` before the content (the rest). A key that only
  // instructs the build is in Settings → Page.
  let { part = "below", builtImage = "", builtLinks = {} } = $props()

  const value = (key) => key in app.edits.set ? app.edits.set[key] : app.data[key]
  const has = (key) => (key in app.data && !app.edits.unset.includes(key)) || key in app.edits.set

  function set(key, next) {
    app.edits = { set: { ...app.edits.set, [key]: next }, unset: app.edits.unset.filter(item => item !== key) }
  }

  function unset(key) {
    const { [key]: _, ...rest } = app.edits.set
    app.edits = { set: rest, unset: key in app.data ? [...app.edits.unset, key] : app.edits.unset }
  }

  // Metadata written in the text (a date line, an image, a description
  // over a rule) stands where its frontmatter key would.
  const natural = (name) => app.natural.find(entry => entry.natural === name && !entry.deleted)

  function removeNatural(entry) {
    entry.deleted = true
    if (entry.natural !== "description") return
    const index = app.natural.indexOf(entry)
    const end = app.natural.slice(index + 1).find(item => item.natural === "end")
    if (end) end.deleted = true
  }

  // The author's own keys, and tags and status, as the page lists them.
  const listed = $derived([
    ...Object.keys(app.data).filter(key => !app.edits.unset.includes(key)),
    ...Object.keys(app.edits.set).filter(key => !(key in app.data))
  ].filter(key => isShown(key) && !["slogan", "date", "image", "description"].includes(key)))

  /** As the page writes a date: "March 4, 2026", in UTC. */
  function longDate(text) {
    const date = new Date(text)
    if (isNaN(date)) return String(text ?? "")
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  }

  let pickingDate = $state(false)

  // A link or a card the build drew for a property (a url, a page's
  // path) is shown as drawn while the value is the one it was drawn
  // from; its edit button shows the text.
  const drawnFrom = { ...app.data }
  let editingLink = $state(null)
  const drawn = (key) => builtLinks[key] && editingLink !== key && value(key) === drawnFrom[key] ? builtLinks[key] : null

  async function changeImage() {
    const current = String(value("image") ?? "")
    const image = await askImage({ url: current, alt: String(value("image_alt") ?? ""), caption: "" })
    if (!image) return
    set("image", image.url)
    if (image.alt) set("image_alt", image.alt)
    else if (has("image_alt")) unset("image_alt")
    imagePreview = image.preview ?? ""
  }

  async function changeNaturalImage(entry) {
    const match = entry.markdown.match(/^!\[([^\]]*)\]\(([^)\s]+)/)
    const image = await askImage({ url: match?.[2] ?? "", alt: match?.[1] ?? "", caption: "" })
    if (!image) return
    entry.markdown = `![${image.alt}](${image.url})`
    imagePreview = image.preview ?? ""
  }

  let imagePreview = $state("")

  // A new property: shown on the page when the page shows it, else an
  // option, in Settings → Page.
  function add(key) {
    if (has(key)) return
    const suggestion = PAGE_PROPERTIES.find(item => item.key === key)
    set(key, suggestion?.default ?? EMPTY[suggestion?.kind ?? "text"]?.() ?? "")
    if (!isOption(key)) return
    toast(`${labelFor(key)} tells the build what to do with the page, so it is in Settings → Page.`)
    window.dispatchEvent(new CustomEvent("vowel-open-settings", { detail: { tab: "page" } }))
  }

</script>

{#snippet valueView(current, onchange, label)}
  {@const kind = kindOf(current)}
  {#if kind === "list"}
    <ul>
      {#each current as item, index}
        <li><Editable value={String(item ?? "")} label="{label} {index + 1}" onchange={(text) => onchange(current.map((old, position) => (position === index ? text : old)))} onblur={(text) => { if (!text.trim()) onchange(current.filter((_, position) => position !== index)) }} /></li>
      {/each}
    </ul>
    <button type="button" class="vowel-button icon-only vowel-grey vowel-add" aria-label="Add to {label}" title="Add to {label}" onclick={() => onchange([...current, ""])}>{@html ICONS.plus}</button>
  {:else if kind === "object" || kind === "objects"}
    {#if Array.isArray(current)}
      <ul>
        {#each current as item, index}
          <li>{@render valueView(item, (next) => onchange(current.map((old, position) => (position === index ? next : old))), `${label} ${index + 1}`)}</li>
        {/each}
      </ul>
    {:else}
      <dl>
        {#each Object.entries(current) as [key, nested] (key)}
          <dt>{key}</dt>
          <dd>{@render valueView(nested, (next) => onchange({ ...current, [key]: next }), key)}</dd>
        {/each}
      </dl>
    {/if}
  {:else if kind === "boolean"}
    <input type="checkbox" checked={current} aria-label={label} onchange={(event) => onchange(event.currentTarget.checked)} />
  {:else if kind === "number"}
    <Editable value={String(current)} {label} onchange={(text) => onchange(text.trim() !== "" && !isNaN(Number(text)) ? Number(text) : text)} />
  {:else}
    <Editable value={String(current ?? "")} {label} multiline={kind === "long"} onchange={onchange} onblur={(text) => { const typed = inferScalar(text); if (typed !== text) onchange(typed) }} />
  {/if}
{/snippet}

{#key app.version}
  {#if part === "above"}
    {#if has("slogan")}
      <p class="fm_slogan" itemprop="slogan" data-vowel-client>
        <Editable value={String(value("slogan") ?? "")} label="Slogan" placeholder="Slogan" onchange={(text) => set("slogan", text)} />
      </p>
    {/if}
  {:else}
    {#if app.yamlError}
      <p class="vowel-grey" data-vowel-client>This page's frontmatter isn't valid YAML, so its properties can't be edited: {app.yamlError}. Fix it in the page source (More → Edit page source).</p>
    {/if}

    {#if has("date")}
      <div class="vowel-property" data-vowel-client>
        {#if pickingDate}
          <input class="vowel-field" type="date" aria-label="Date" value={String(value("date") ?? "").slice(0, 10)} {@attach (element) => element.focus()} onchange={(event) => { if (event.currentTarget.value) set("date", event.currentTarget.value) }} onblur={() => (pickingDate = false)} />
        {:else}
          <time class="fm_date" itemprop="date" datetime={String(value("date") ?? "")}><button type="button" class="vowel-inline" title="Change the date" onclick={() => (pickingDate = true)}>{longDate(value("date"))}</button></time>
        {/if}
        <button type="button" class="vowel-button icon-only vowel-grey remove" aria-label="Remove the date" onclick={() => unset("date")}>{@html ICONS.close}</button>
      </div>
    {:else if natural("date")}
      {@const entry = natural("date")}
      <div class="vowel-property" data-vowel-client>
        <time itemprop="date"><Editable value={entry.markdown} label="Date, in the text" onchange={(text) => (entry.markdown = text)} /></time>
        <button type="button" class="vowel-button icon-only vowel-grey remove" aria-label="Remove the date" onclick={() => removeNatural(entry)}>{@html ICONS.close}</button>
      </div>
    {/if}

    {#if has("image") || natural("image")}
      {@const entry = has("image") ? null : natural("image")}
      <div class="vowel-property" data-vowel-client>
        <button type="button" class="vowel-image-button" title="Change the image" onclick={() => (entry ? changeNaturalImage(entry) : changeImage())}>
          {#if imagePreview}
            <img class={entry ? "" : "fm_image"} itemprop="image" src={imagePreview} alt="" />
          {:else if builtImage}
            {@html builtImage}
          {:else}
            <span class="vowel-grey">{entry ? entry.markdown : value("image")}</span>
          {/if}
        </button>
        <button type="button" class="vowel-button icon-only vowel-grey remove" aria-label="Remove the image" onclick={() => { if (entry) removeNatural(entry); else { unset("image"); if (has("image_alt")) unset("image_alt") } }}>{@html ICONS.close}</button>
      </div>
    {/if}

    {#if has("description")}
      <p class="fm_description" itemprop="description" data-vowel-client>
        <Editable value={String(value("description") ?? "")} label="Description" placeholder="Description" multiline onchange={(text) => set("description", text)} />
      </p>
    {:else if natural("description")}
      {@const entry = natural("description")}
      <p itemprop="description" data-vowel-client>
        <Editable value={entry.markdown} label="Description, in the text" placeholder="Description" multiline onchange={(text) => (entry.markdown = text)} />
      </p>
    {/if}

    {#each listed as key (key)}
      <dl class="fm_{key}" data-vowel-client>
        <dt>{key}<button type="button" class="vowel-button icon-only vowel-grey remove" aria-label="Remove {key}" onclick={() => unset(key)}>{@html ICONS.close}</button></dt>
        {#if drawn(key)}
          <dd class="vowel-drawn">{@html drawn(key)}<button type="button" class="vowel-button icon-only vowel-grey" aria-label="Edit {key}" title="Edit {key}" onclick={() => (editingLink = key)}>{@html ICONS.edit}</button></dd>
        {:else}
          <dd>{@render valueView(key === "tags" && !Array.isArray(value(key)) ? [value(key)].filter(Boolean) : value(key), (next) => set(key, next), key)}</dd>
        {/if}
      </dl>
    {/each}

    {#if !app.yamlError}
      <div class="vowel-new-property vowel-rows" data-vowel-client>
        <NewProperty suggestions={PAGE_PROPERTIES} taken={[...Object.keys(app.data), ...Object.keys(app.edits.set)].filter(has)} onadd={add} />
        <button type="button" class="vowel-button vowel-grey all" onclick={() => window.dispatchEvent(new CustomEvent("vowel-open-settings", { detail: { tab: "page" } }))}>{@html ICONS.gear}All frontmatter</button>
      </div>
    {/if}
  {/if}
{/key}

<style>
  /* Only what editing needs: the elements are the page's, styled by its
     theme. */
  :global(.vowel-editable) {
    outline: none;
    border-radius: var(--borderradius-tight, 0.25em);
  }

  :global(.vowel-editable:hover) {
    background: color-mix(in oklab, currentColor 6%, transparent);
  }

  :global(.vowel-editable:focus) {
    background: color-mix(in oklab, currentColor 6%, transparent);
    box-shadow: 0 0 0 2px color-mix(in oklab, var(--editing, Highlight) 60%, transparent);
  }

  :global(.vowel-editable:empty::before) {
    content: attr(data-placeholder);
    color: color-mix(in oklab, currentColor 40%, transparent);
  }

  .vowel-property {
    display: flex;
    gap: 0.25em;
    align-items: center;
  }

  .vowel-inline,
  .vowel-image-button {
    padding: 0;
    font: inherit;
    color: inherit;
    text-align: inherit;
    background: none;
    border: 0;
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;

    &:hover {
      background: color-mix(in oklab, currentColor 6%, transparent);
    }
  }

  .vowel-image-button {
    display: block;
    flex: 1;
    min-inline-size: 0;

    & :global(img) {
      display: block;
      max-inline-size: 100%;
      block-size: auto;
    }
  }

  /* A remove button shows on hover, beside what it removes. */
  .remove {
    padding: 0.2em;
    opacity: 0;
  }

  .vowel-property:hover .remove,
  dl:hover>dt>.remove,
  .remove:focus-visible {
    opacity: 1;
  }

  dt {
    display: flex;
    gap: 0.25em;
    align-items: center;
  }

  /* A drawn link or card, with its edit button after it. */
  .vowel-drawn {
    display: flex;
    gap: 0.25em;
    align-items: start;

    &>:global(:not(button)) {
      flex: 1;
      min-inline-size: 0;
    }
  }

  /* A list's "+" follows it on its line, outside it, so the theme's
     separators stay the list's own. */
  dd:has(>.vowel-add) {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25em;
    align-items: baseline;
  }

  .vowel-add {
    padding: 0.15em;
    opacity: 0;
  }

  dl:hover .vowel-add,
  .vowel-add:focus-visible {
    opacity: 1;
  }

  /* "All frontmatter" stands where the values start, after "New
     property", or under the form while one is being added. */
  .vowel-new-property .all {
    grid-column: 3;
    justify-self: start;
  }
</style>
