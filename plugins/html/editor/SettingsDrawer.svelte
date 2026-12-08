<script>
  import { command } from "./socket.js"
  import { toast } from "./store.svelte.js"
  import { pageFolder } from "./app.svelte.js"
  import PropertyTable from "./PropertyTable.svelte"
  import { SETTINGS_PROPERTIES } from "./suggestions.js"

  // The site's settings.md and the page's folder's, as property rows,
  // saved key by key through the same merge as a page (comments and
  // key order kept), and the typography and colors panel.
  let { onclose, ontheme } = $props()

  const folder = pageFolder()
  const tabs = [
    { id: "site", label: "Site", path: "settings.md" },
    ...(folder ? [{ id: "folder", label: `Folder: ${folder}/`, path: `${folder}/settings.md` }] : [])
  ]
  let tab = $state(tabs[0])
  let file = $state(null)
  let edits = $state({ set: {}, unset: [] })
  let busy = $state(false)

  const dirty = $derived(Object.keys(edits.set).length > 0 || edits.unset.length > 0)

  async function load(path) {
    file = null
    edits = { set: {}, unset: [] }
    const opened = await command("editor-open", { path })
    file = opened.missing ? { missing: true, hash: null, data: {}, error: null } : { hash: opened.hash, data: opened.frontmatter.data, error: opened.frontmatter.error }
  }

  $effect(() => {
    load(tab.path).catch(error => toast(error.message, "error"))
  })

  async function save() {
    busy = true
    const result = await command("editor-save", { path: tab.path, hash: file.hash, base: [], blocks: [], properties: $state.snapshot(edits) }).catch(error => ({ error: "failed", message: error.message }))
    busy = false
    if (result.error) {
      toast(result.message, "error")
      return
    }
    toast(file.missing ? `Created ${tab.path}. The site is rebuilding.` : `Saved ${tab.path}. The site is rebuilding.`)
    await load(tab.path)
  }
</script>

<div class="vowel-drawer" role="dialog" data-vowel-client aria-label="Settings">
  <div class="head">
    <h2>Settings</h2>
    <button type="button" class="close" onclick={onclose} aria-label="Close settings">×</button>
  </div>
  <div class="tabs" role="tablist">
    {#each tabs as item}
      <button type="button" class:on={tab.id === item.id} onclick={() => (tab = item)}>{item.label}</button>
    {/each}
  </div>
  <p class="hint">
    {tab.id === "site"
      ? "settings.md at the site's root. Most settings apply to every page; a folder's own settings.md overrides them for its pages."
      : `${tab.path}: settings for every page in ${folder}/ and below it.`}
  </p>
  {#if !file}
    <p class="hint">Reading {tab.path}…</p>
  {:else}
    {#if file.missing}<p class="hint">There is no {tab.path} yet. Saving creates it.</p>{/if}
    {#if file.error}<p class="warning">{tab.path} isn't valid YAML, so it can't be edited here: {file.error}</p>{/if}
    <PropertyTable data={file.data} bind:edits suggestions={SETTINGS_PROPERTIES} readonly={Boolean(file.error)} />
  {/if}
  <div class="actions">
    <button type="button" class="link" onclick={ontheme}>Typography and colors…</button>
    <button type="button" class="primary" disabled={!dirty || busy} onclick={save}>{busy ? "Saving…" : "Save"}</button>
  </div>
</div>

<style>
  .vowel-drawer {
    position: fixed;
    inset-block: 0;
    inset-inline-end: 0;
    z-index: 1600;
    display: flex;
    flex-direction: column;
    gap: 10px;
    inline-size: min(480px, 100vw);
    padding: 16px 18px;
    overflow: auto;
    font: 14px/1.45 system-ui, sans-serif;
    color: #37352f;
    background: #fff;
    box-shadow: rgb(15 15 15 / 0.05) 0 0 0 1px, rgb(15 15 15 / 0.1) -4px 0 16px;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  h2 {
    margin: 0;
    font: 600 16px system-ui, sans-serif;
  }

  .close {
    inline-size: 28px;
    block-size: 32px;
    font-size: 18px;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  .tabs {
    display: flex;
    gap: 4px;
    border-block-end: 1px solid rgb(55 53 47 / 0.09);
  }

  .tabs button {
    padding: 7px 10px;
    font: inherit;
    color: rgb(55 53 47 / 0.6);
    background: none;
    border: 0;
    border-block-end: 2px solid transparent;
    cursor: pointer;
  }

  .tabs button.on {
    color: #37352f;
    border-block-end-color: #37352f;
  }

  .hint {
    margin: 0;
    font-size: 13px;
    color: rgb(55 53 47 / 0.6);
  }

  .warning {
    margin: 0;
    padding: 8px 10px;
    color: #9f6b00;
    background: #fbf3db;
    border-radius: 4px;
  }

  .actions {
    display: flex;
    justify-content: space-between;
    margin-block-start: auto;
    padding-block-start: 12px;
  }

  .actions button {
    padding: 6px 12px;
    font: 500 14px system-ui, sans-serif;
    color: inherit;
    background: none;
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
    cursor: pointer;
  }

  .link {
    border-color: transparent !important;
    color: #2383e2 !important;
  }

  .primary {
    color: #fff !important;
    background: #2383e2 !important;
    border-color: #2383e2 !important;
  }

  .primary:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
