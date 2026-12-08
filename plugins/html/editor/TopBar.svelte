<script>
  import { app, save } from "./app.svelte.js"
  import { newPage, deletePage, editSource } from "./pages.js"

  // Top right, as Notion's: whether the page is saved, the settings,
  // and the page's menu.
  let { onsettings } = $props()

  let menu = $state(false)

  const STATUS = {
    saved: "Saved",
    dirty: "Edited",
    saving: "Saving…",
    error: "Not saved",
    conflict: "Conflict",
    offline: "Offline: not saved"
  }
  const status = $derived(app.generated ? "Generated page" : app.missing ? "File not found" : STATUS[app.status] ?? app.status)
  const tone = $derived(app.status === "error" || app.status === "conflict" || app.status === "offline" ? "bad" : app.status === "saved" ? "good" : "busy")
  const title = $derived(
    app.generated ? "Vowel makes this page itself (a folder's index, a tag page): it has no file to edit."
    : app.missing ? "This page's file isn't where the build found it."
    : app.status === "error" || app.status === "offline" ? app.message || "The preview server isn't reachable."
    : app.savedAt ? `Last saved ${new Date(app.savedAt).toLocaleTimeString()}` : app.path ?? ""
  )

  function onkeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key === "s") {
      event.preventDefault()
      app.paused = false
      save()
    }
  }

  function run(action) {
    menu = false
    action()
  }
</script>

<svelte:window {onkeydown} />

<div class="vowel-topbar" data-vowel-client>
  {#if app.path}<span class="path" title="The page's file">{app.path}</span>{/if}
  <button type="button" class="status {tone}" {title} onclick={() => { app.paused = false; save() }}>
    <span class="dot"></span>{status}
  </button>
  <button type="button" class="plain" onclick={onsettings} title="Site and folder settings">Settings</button>
  <button type="button" class="plain more" aria-label="Page menu" aria-expanded={menu} onclick={() => (menu = !menu)}>•••</button>
  {#if menu}
    <div class="vowel-backdrop" role="presentation" onmousedown={() => (menu = false)}></div>
    <div class="vowel-menu dropdown">
      <button type="button" onclick={() => run(() => newPage({ parentURL: location.pathname, parentLabel: app.title.value || "this page" }))}><span class="icon">＋</span>New subpage</button>
      <button type="button" onclick={() => run(() => newPage())}><span class="icon">＋</span>New page…</button>
      {#if app.path}
        <button type="button" onclick={() => run(editSource)}><span class="icon">M↓</span>Edit page source</button>
        <button type="button" onclick={() => run(() => navigator.clipboard?.writeText(location.href))}><span class="icon">⧉</span>Copy link</button>
        <div class="separator"></div>
        <button type="button" class="danger" onclick={() => run(deletePage)}><span class="icon">⌫</span>Delete page</button>
      {/if}
      <div class="separator"></div>
      <p class="keys">＋ beside a block adds one · ⌘S saves now · ⌥⇧↑↓ moves a block · Tab nests a list item</p>
    </div>
  {/if}
</div>

<style>
  .vowel-topbar {
    position: fixed;
    inset-block-start: 8px;
    inset-inline-end: 10px;
    z-index: 1500;
    display: flex;
    gap: 2px;
    align-items: center;
    padding: 4px;
    font: 14px/1 system-ui, sans-serif;
    color: #37352f;
    background: rgb(255 255 255 / 0.92);
    border-radius: 8px;
    box-shadow: rgb(15 15 15 / 0.05) 0 0 0 1px, rgb(15 15 15 / 0.08) 0 2px 8px;
    backdrop-filter: blur(8px);
  }

  button {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    block-size: 32px;
    padding: 0 8px;
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
  }

  button:hover {
    background: rgb(55 53 47 / 0.08);
  }

  .path {
    max-inline-size: 16rem;
    padding: 0 8px;
    overflow: hidden;
    font-size: 13px;
    color: rgb(55 53 47 / 0.45);
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .status {
    font-size: 14px;
    color: rgb(55 53 47 / 0.65);
  }

  .dot {
    inline-size: 7px;
    block-size: 7px;
    border-radius: 50%;
    background: #9b9a97;
  }

  .good .dot {
    background: #4dab9a;
  }

  .busy .dot {
    background: #dfab01;
  }

  .bad {
    color: #c4554d;
  }

  .bad .dot {
    background: #eb5757;
  }

  .more {
    letter-spacing: 1px;
  }

  .vowel-backdrop {
    position: fixed;
    inset: 0;
  }

  .dropdown {
    position: absolute;
    inset-block-start: 40px;
    inset-inline-end: 0;
    display: grid;
    inline-size: 280px;
    padding: 6px;
  }

  .dropdown button {
    justify-content: flex-start;
  }

  .icon {
    inline-size: 20px;
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    opacity: 0.6;
  }

  .separator {
    block-size: 1px;
    margin: 4px 0;
    background: rgb(55 53 47 / 0.09);
  }

  .danger:hover {
    color: #eb5757;
  }

  .keys {
    margin: 0;
    padding: 6px 10px 8px;
    font-size: 13px;
    line-height: 1.5;
    color: rgb(55 53 47 / 0.5);
  }
</style>
