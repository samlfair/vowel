<script>
  import { command } from "./socket.js"
  import { toast } from "./store.svelte.js"
  import { app, pageFolder, save as savePage, dirtyState } from "./app.svelte.js"
  import { goWhenBuilt } from "./pages.js"
  import PropertyTable from "./PropertyTable.svelte"
  import { PAGE_PROPERTIES, SETTINGS_PROPERTIES } from "./suggestions.js"
  import { ICONS } from "./icons.js"
  import { rampSettings, typographyVariables } from "../../markdown/typography.js"
  import { fallbackColors } from "../../markdown/brandColors.js"

  // Settings, in one modal: this page's frontmatter (the same edits as
  // the page's own, saved with it), whether it is secret, the folder's
  // settings.md, and the site's, with its theme and its secret pages.
  // The backdrop is light, so a typography change shows on the page as
  // it is made.
  let { onclose, initial = "page" } = $props()

  const folder = pageFolder()
  const tabs = [
    ...(app.path ? [{ id: "page", label: "Page" }] : []),
    ...(folder ? [{ id: "folder", label: "Folder", path: `${folder}/settings.md` }] : []),
    { id: "site", label: "Site", path: "settings.md" }
  ]
  let tab = $state(tabs.find(item => item.id === initial) ?? tabs[0])

  // Each settings file as it was read, and what has changed in it.
  const files = $state({})
  let busy = $state(false)

  async function load(path) {
    const opened = await command("editor-open", { path })
    files[path] = {
      missing: Boolean(opened.missing),
      hash: opened.missing ? null : opened.hash,
      data: opened.missing ? {} : opened.frontmatter.data ?? {},
      error: opened.missing ? null : opened.frontmatter.error,
      edits: { set: {}, unset: [] }
    }
  }

  $effect(() => {
    for (const path of new Set(tabs.map(item => item.path).filter(Boolean))) {
      load(path).catch(error => toast(error.message, "error"))
    }
  })

  // A page is secret by its file's name (`Plans##blue-whale.md`), and
  // the key is the part after the ##. Changing it renames the file.
  const segments = (app.path ?? "").replace(/\.md$/, "").split("/")
  const ownKey = segments.at(-1).includes("##") ? segments.at(-1).split("##")[1] : ""
  const inheritedSecret = segments.slice(0, -1).some(segment => segment.includes("##"))
  let secretKey = $state(ownKey)
  let urlAfterRename = null
  const secretChanged = $derived(secretKey.trim() !== ownKey)

  // What the text of the page says of itself (a date line, an image, a
  // description over a rule): its metadata, besides the frontmatter.
  const NATURAL_LABELS = { date: "Date", image: "Image", description: "Description" }
  const naturalEntries = $derived(app.natural.filter(entry => entry.natural !== "end" && !entry.deleted))

  let secretPages = $state(null)
  $effect(() => {
    command("editor-secrets", {}).then(result => (secretPages = result.pages)).catch(() => (secretPages = []))
  })

  const dirtyFiles = $derived(Object.entries(files).filter(([, file]) => Object.keys(file.edits.set).length || file.edits.unset.length))

  async function save() {
    busy = true
    if (secretChanged) {
      if (dirtyState()) await savePage()
      const result = await command("editor-secret", { path: app.path, key: secretKey.trim() }).catch(error => ({ error: "failed", message: error.message }))
      if (result.error) {
        busy = false
        toast(result.message, "error")
        return
      }
      toast(secretKey.trim() ? `${result.path} is secret now, at ${result.url}.` : `${result.path} is public again.`)
      urlAfterRename = result.url
      app.paused = true
    }
    for (const [path, file] of dirtyFiles) {
      const result = await command("editor-save", { path, hash: file.hash, base: [], blocks: [], properties: $state.snapshot(file.edits) }).catch(error => ({ error: "failed", message: error.message }))
      if (result.error) {
        busy = false
        toast(result.message, "error")
        return
      }
      toast(file.missing ? `Created ${path}. The site is rebuilding.` : `Saved ${path}. The site is rebuilding.`)
      await load(path)
    }
    busy = false
    keepPreview = true
    if (secretChanged) return goWhenBuilt(urlAfterRename)
    onclose()
  }

  function close() {
    if ((dirtyFiles.length || secretChanged) && !confirm("Close the settings without saving them?")) return
    onclose()
  }

  // The theme: the site's `theme:`, always edited as its object form.
  const site = $derived(files["settings.md"])
  function themeObject(value) {
    if (value && typeof value === "object" && !Array.isArray(value)) return { ...value }
    if (typeof value === "string") return { name: value }
    return {}
  }
  const theme = $derived(site ? themeObject("theme" in site.edits.set ? site.edits.set.theme : site.data.theme) : {})
  const colors = $derived([0, 1].map(index => theme.colors?.[index] ?? fallbackColors[index]))

  function setTheme(key, value) {
    const { [key]: _, ...rest } = theme
    const next = value === undefined ? rest : { ...rest, [key]: value }
    site.edits = { set: { ...site.edits.set, theme: next }, unset: site.edits.unset.filter(item => item !== "theme") }
  }

  /** Both seeds are written together: colorhorse takes a pair. */
  function setColor(index, value) {
    setTheme("colors", colors.map((current, position) => (position === index ? value : current)))
  }

  // Typography previews on the page as it changes: TypographyStyles.css
  // computes every heading from these variables. Colors are generated on
  // the server, so they show once saved. Closed without saving, the
  // page's own values come back.
  let keepPreview = false
  $effect(() => {
    const root = document.documentElement
    const preview = typographyVariables(theme)
    const set = new Set(preview.map(([name]) => name))
    for (const { variable } of rampSettings) {
      if (!set.has(variable)) root.style.removeProperty(variable)
    }
    for (const [name, value] of preview) root.style.setProperty(name, value)
  })
  $effect(() => () => {
    if (keepPreview) return
    for (const { variable } of rampSettings) document.documentElement.style.removeProperty(variable)
  })

  function showModal(element) {
    element.showModal()
    return () => element.close()
  }
</script>

<dialog class="vowel-settings vowel-surface" data-vowel-client aria-label="Settings" autofocus {@attach showModal} oncancel={(event) => { event.preventDefault(); close() }} onmousedown={(event) => { if (event.target === event.currentTarget) close() }}>
  <div class="panel">
    <div class="head">
      <h2>Settings</h2>
      <button type="button" class="vowel-button icon-only" aria-label="Close settings" onclick={close}>{@html ICONS.close}</button>
    </div>
    <div class="tabs" role="tablist">
      {#each tabs as item}
        <button type="button" role="tab" class="vowel-button" class:on={tab.id === item.id} aria-selected={tab.id === item.id} onclick={() => (tab = item)}>{item.label}</button>
      {/each}
    </div>

    <div class="body" role="tabpanel">
      {#if tab.id === "page"}
        <div class="group">
          <h3>Frontmatter</h3>
          <p class="vowel-grey">What the page's file says of it, in YAML at its top: the same properties the page shows, and those that tell the build what to do with it. The title is the page's heading.</p>
          {#if app.yamlError}<p class="warning">This page's frontmatter isn't valid YAML: {app.yamlError}</p>{/if}
          <PropertyTable data={app.data} bind:edits={app.edits} include={(key) => key !== "title"} suggestions={PAGE_PROPERTIES} readonly={Boolean(app.yamlError)} />
        </div>
        {#if naturalEntries.length}
          <div class="group">
            <h3>Metadata in the text</h3>
            <p class="vowel-grey">Written in the page's text, before its content, and read as metadata. Edited on the page.</p>
            <dl class="natural">
              {#each naturalEntries as entry (entry.key)}
                <dt class="vowel-grey">{NATURAL_LABELS[entry.natural] ?? entry.natural}</dt>
                <dd>{entry.markdown}</dd>
              {/each}
            </dl>
          </div>
        {/if}
        <div class="group">
          <h3>{@html ICONS.lock} Secret</h3>
          {#if inheritedSecret}
            <p class="vowel-grey">This page is in a secret folder, so it is secret already.</p>
          {:else if app.path === "home.md"}
            <p class="vowel-grey">The home page can't be secret.</p>
          {:else}
            <p class="vowel-grey">With a key, the page is published only at an address made from it, and listed nowhere. The key goes in the file's name after ##, so changing it changes the address. It hides the page from anyone without the address; it doesn't protect it.</p>
            <input class="vowel-field" type="text" placeholder="No key: public" aria-label="Secret key" spellcheck="false" bind:value={secretKey} />
          {/if}
        </div>
      {:else}
        {@const file = files[tab.path]}
        <p class="vowel-grey">
          {tab.id === "site"
            ? "The site's settings.md. A folder's own settings.md overrides it for the pages in that folder."
            : `${tab.path}: settings for every page in ${folder}/ and below it.`}
        </p>
        {#if !file}
          <p class="vowel-grey">Reading {tab.path}…</p>
        {:else}
          {#if file.missing}<p class="vowel-grey">There is no {tab.path} yet. Saving creates it.</p>{/if}
          {#if file.error}<p class="warning">{tab.path} isn't valid YAML, so it can't be edited here: {file.error}</p>{/if}
          <PropertyTable data={file.data} bind:edits={files[tab.path].edits} include={(key) => key !== "theme"} suggestions={SETTINGS_PROPERTIES.filter(item => item.key !== "theme")} readonly={Boolean(file.error)} />
        {/if}
        {#if tab.id === "site" && site && !site.error}
          <div class="group">
            <h3>Theme</h3>
            <p class="vowel-grey">Two colors. Every shade on the site is made from them, once saved.</p>
            {#each ["First", "Second"] as label, index (label)}
              <label class="color">
                <span>{label} color</span>
                <input type="color" value={colors[index]} oninput={(event) => setColor(index, event.currentTarget.value)} />
                <input class="vowel-field hex" type="text" value={colors[index]} spellcheck="false" oninput={(event) => setColor(index, event.currentTarget.value)} />
              </label>
            {/each}
            <p class="vowel-grey">The headings' sizes, spacing and weights, shown on the page as you change them. A font family is set in your own stylesheet.</p>
            {#each rampSettings as setting (setting.key)}
              {@const current = Number(theme[setting.key] ?? setting.default)}
              <label class="slider" title={setting.hint}>
                <span>{setting.label}</span>
                <input type="range" min={setting.min} max={setting.max} step={setting.step} value={current} oninput={(event) => setTheme(setting.key, Number(event.currentTarget.value))} />
                <output class="vowel-grey">{current}{setting.unit}</output>
              </label>
            {/each}
          </div>
        {/if}
        {#if tab.id === "site"}
          <div class="group">
            <h3>{@html ICONS.lock} Secret pages</h3>
            {#if secretPages === null}
              <p class="vowel-grey">Finding them…</p>
            {:else if !secretPages.length}
              <p class="vowel-grey">None. A page is secret when it has a key (Settings → Page), or is in a folder with one.</p>
            {:else}
              <p class="vowel-grey">Published, and listed nowhere. Anyone with an address can open its page.</p>
              <ul class="secrets">
                {#each secretPages as page (page.path)}
                  <li><a href={page.url}>{page.name.replace(/\.md$/, "")}</a> <span class="vowel-grey">{page.url}</span></li>
                {/each}
              </ul>
            {/if}
          </div>
        {/if}
      {/if}
    </div>

    <div class="foot">
      <span class="vowel-grey">{dirtyFiles.length ? `Unsaved: ${dirtyFiles.map(([path]) => path).join(", ")}` : ""}</span>
      <button type="button" class="vowel-button" onclick={close}>Cancel</button>
      <button type="button" class="vowel-button primary" disabled={(!dirtyFiles.length && !secretChanged) || busy} onclick={save}>{busy ? "Saving…" : "Save"}</button>
    </div>
  </div>
</dialog>

<style>
  /* Centered, with the page around it, over a light backdrop. */
  .vowel-settings {
    box-sizing: border-box;
    inline-size: min(46em, 100vw - 2em);
    max-inline-size: none;
    block-size: min(48em, 100dvh - 2em);
    max-block-size: none;
    margin: auto;
    padding: 0;

    &::backdrop {
      background: color-mix(in oklab, CanvasText 8%, transparent);
    }
  }

  .panel {
    display: flex;
    flex-direction: column;
    block-size: 100%;
  }

  .head,
  .tabs,
  .body,
  .foot {
    padding-inline: 1.25em;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-block: 0.75em 0.25em;
  }

  h2,
  h3 {
    display: flex;
    gap: 0.4em;
    align-items: center;
    margin: 0;
    font: inherit;
    font-weight: bolder;
  }

  .tabs {
    display: flex;
    gap: 0.25em;
    border-block-end: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  }

  .tabs .vowel-button {
    border-radius: 0;
    border-block-end: 2px solid transparent;
    color: color-mix(in oklab, currentColor 55%, transparent);

    &.on {
      color: inherit;
      border-block-end-color: currentColor;
    }
  }

  .body {
    display: grid;
    align-content: start;
    gap: 0.75em;
    flex: 1;
    padding-block: 1em;
    overflow-y: auto;
  }

  .body p {
    margin: 0;
  }

  .group {
    display: grid;
    gap: 0.5em;
    padding-block-end: 1em;
  }

  .natural {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.25em 1em;
    margin: 0;

    & dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
  }

  .secrets {
    display: grid;
    gap: 0.25em;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .warning {
    padding: 0.5em 0.75em;
    background: color-mix(in oklab, var(--color-icon-alert-danger, #c4554d) 12%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  .color {
    display: grid;
    grid-template-columns: 9em auto 1fr;
    gap: 0.5em;
    align-items: center;
  }

  input[type="color"] {
    inline-size: 2.5em;
    block-size: 2em;
    padding: 0.15em;
    background: none;
    border: 1px solid color-mix(in oklab, currentColor 18%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;
  }

  .hex {
    font-family: ui-monospace, monospace;
  }

  .slider {
    display: grid;
    grid-template-columns: 9em 1fr 4em;
    gap: 0.5em;
    align-items: center;
  }

  .slider input {
    accent-color: var(--color-link-body, LinkText);
  }

  output {
    font-variant-numeric: tabular-nums;
    text-align: end;
  }

  .foot {
    display: flex;
    gap: 0.5em;
    align-items: center;
    padding-block: 0.75em;
    border-block-start: 1px solid color-mix(in oklab, currentColor 12%, transparent);

    &>span {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
</style>
