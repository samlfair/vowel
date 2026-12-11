<script>
  import { command } from "./socket.js"
  import { toast } from "./store.svelte.js"
  import { app, pageFolder, save as savePage, dirtyState } from "./app.svelte.js"
  import { goWhenBuilt } from "./pages.js"
  import PropertyTable from "./PropertyTable.svelte"
  import { PAGE_PROPERTIES, SETTINGS_PROPERTIES, labelFor } from "./properties.js"
  import { ICONS } from "./icons.js"
  import { rampSettings, typographyVariables } from "../../markdown/typography.js"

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
  const NATURAL_ICONS = { date: "date", image: "image", description: "long" }
  const naturalEntries = $derived(app.natural.filter(entry => entry.natural !== "end" && !entry.deleted))

  let secretPages = $state(null)
  $effect(() => {
    command("editor-secrets", {}).then(result => (secretPages = result.pages)).catch(() => (secretPages = []))
  })

  // The page's own frontmatter is edited with the page, and saved with it.
  const pageDirty = $derived(Object.keys(app.edits.set).length > 0 || app.edits.unset.length > 0)
  const dirtyFiles = $derived(Object.entries(files).filter(([, file]) => Object.keys(file.edits.set).length || file.edits.unset.length))

  async function save() {
    busy = true
    if (pageDirty && !secretChanged) await savePage()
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

  // Typography previews on the page as it changes: TypographyStyles.css
  // computes every heading from these variables. Colors are generated on
  // the server, so they show once saved. Closed without saving, the
  // page's own values come back.
  function themeOf(file) {
    const value = "theme" in file.edits.set ? file.edits.set.theme : file.edits.unset.includes("theme") ? undefined : file.data.theme
    return value && typeof value === "object" && !Array.isArray(value) ? value : {}
  }
  const previewFile = $derived(tab.id === "page" ? null : files[tab.path])
  let keepPreview = false
  $effect(() => {
    if (!previewFile) return
    const root = document.documentElement
    const preview = typographyVariables(themeOf(previewFile))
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

  /**
   * The tabs' keys: the arrows, Home and End choose the next tab and
   * move to it, and Tab goes on to the tab's panel.
   */
  function ontabkey(event) {
    const at = tabs.findIndex(item => item.id === tab.id)
    const back = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowRight" : "ArrowLeft"
    const steps = { [back]: at - 1, [back === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"]: at + 1, Home: 0, End: tabs.length - 1 }
    if (!(event.key in steps)) return
    event.preventDefault()
    tab = tabs[(steps[event.key] + tabs.length) % tabs.length]
    event.currentTarget.querySelector(`#vowel-tab-${tab.id}`)?.focus()
  }

  function showModal(element) {
    element.showModal()
    return () => element.close()
  }
</script>

<dialog class="vowel-settings vowel-surface" data-vowel-client aria-labelledby="vowel-settings-title" autofocus {@attach showModal} oncancel={(event) => { event.preventDefault(); close() }} onmousedown={(event) => { if (event.target === event.currentTarget) close() }}>
  <div class="panel">
    <div class="head">
      <h2 id="vowel-settings-title">Settings</h2>
      <button type="button" class="vowel-button icon-only" aria-label="Close settings" onclick={close}>{@html ICONS.close}</button>
    </div>
    <div class="tabs" role="tablist" aria-label="Settings for" tabindex="-1" onkeydown={ontabkey}>
      {#each tabs as item}
        <button type="button" role="tab" id="vowel-tab-{item.id}" class="vowel-button" aria-selected={tab.id === item.id} aria-controls="vowel-tab-panel" tabindex={tab.id === item.id ? 0 : -1} onclick={() => (tab = item)}>{item.label}</button>
      {/each}
    </div>

    <div class="body" id="vowel-tab-panel" role="tabpanel" aria-labelledby="vowel-tab-{tab.id}">
      {#if tab.id === "page"}
        <h3>Frontmatter</h3>
        {#if app.yamlError}<p class="warning">This page's frontmatter isn't valid YAML: {app.yamlError}</p>{/if}
        <PropertyTable data={app.data} bind:edits={app.edits} properties={PAGE_PROPERTIES} include={(key) => key !== "title"} readonly={Boolean(app.yamlError)} />
        {#if naturalEntries.length}
          <h3>Metadata in the text</h3>
          <div class="vowel-rows">
            {#each naturalEntries as entry (entry.key)}
              <div class="vowel-row">
                <span class="vowel-row-icon vowel-grey">{@html ICONS[NATURAL_ICONS[entry.natural] ?? "text"]}</span>
                <span class="vowel-row-name">{labelFor(entry.natural)}</span>
                <div class="vowel-row-value"><span class="natural">{entry.markdown}</span></div>
              </div>
            {/each}
          </div>
        {/if}
        <h3>Secret</h3>
        {#if inheritedSecret}
          <p class="vowel-grey">This page is in a secret folder.</p>
        {:else if app.path === "home.md"}
          <p class="vowel-grey">The homepage can't be secret.</p>
        {:else}
          <div class="vowel-rows">
            <div class="vowel-row">
              <span class="vowel-row-icon vowel-grey">{@html ICONS.lock}</span>
              <label class="vowel-row-name" for="vowel-secret-key">Key</label>
              <div class="vowel-row-value"><input id="vowel-secret-key" class="vowel-field" type="text" placeholder="Empty" spellcheck="false" bind:value={secretKey} /></div>
            </div>
          </div>
        {/if}
      {:else}
        {@const file = files[tab.path]}
        {#if !file}
          <p class="vowel-grey">Reading {tab.path}…</p>
        {:else}
          {#if file.missing}<p class="vowel-grey">Save to create <code>{tab.path}</code>.</p>{/if}
          {#if file.error}<p class="warning">{tab.path} isn't valid YAML, so it can't be edited here: {file.error}</p>{/if}
          <PropertyTable data={file.data} bind:edits={files[tab.path].edits} properties={tab.id === "site" ? SETTINGS_PROPERTIES : SETTINGS_PROPERTIES.filter(item => !item.root)} all inherits={tab.id === "folder"} readonly={Boolean(file.error)} />
        {/if}
        {#if tab.id === "site"}
          <h3>Secret pages</h3>
          {#if secretPages === null}
            <p class="vowel-grey">Finding them…</p>
          {:else if !secretPages.length}
            <p class="vowel-grey">None.</p>
          {:else}
            <div class="vowel-rows">
              {#each secretPages as page (page.path)}
                <div class="vowel-row">
                  <span class="vowel-row-icon vowel-grey">{@html ICONS.lock}</span>
                  <span class="vowel-row-name">{page.name.replace(/\.md$/, "").split("##")[0]}</span>
                  <div class="vowel-row-value"><a class="secret" href={page.url}>{page.url}</a></div>
                </div>
              {/each}
            </div>
          {/if}
        {/if}
      {/if}
    </div>
    <div class="foot">
      <span class="vowel-grey">{pageDirty || dirtyFiles.length ? `Unsaved: ${[...(pageDirty ? [app.path] : []), ...dirtyFiles.map(([path]) => path)].join(", ")}` : ""}</span>
      <button type="button" class="vowel-button" onclick={close}>Cancel</button>
      <button type="button" class="vowel-button primary" disabled={(!dirtyFiles.length && !secretChanged && !pageDirty) || busy} onclick={save}>{busy ? "Saving…" : "Save"}</button>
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
    overscroll-behavior: contain;

    &::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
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

    &[aria-selected=true] {
      color: inherit;
      border-block-end-color: currentColor;
    }
  }

  .body {
    display: grid;
    align-content: start;
    gap: 0.75em;
    scrollbar-gutter: stable;
    flex: 1;
    padding-block: 1em;
    overflow-y: auto;
  }

  .body p {
    margin: 0;
  }

  /* A heading is the space above it and its line. */
  h3:not(:first-child) {
    margin-block-start: 1.25em;
  }

  .natural {
    overflow-wrap: anywhere;
  }

  .secret {
    overflow: hidden;
    color: inherit;
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    font-size: 0.875em;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .warning {
    padding: 0.5em 0.75em;
    background: color-mix(in oklab, var(--color-icon-alert-danger, #c4554d) 12%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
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
