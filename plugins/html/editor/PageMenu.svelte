<script>
  import { app, save } from "./app.svelte.js"
  import { newPage, deletePage, editSource } from "./pages.js"
  import { ICONS } from "./icons.js"

  // Bottom right: the page's file and whether it is saved, a new page or
  // folder beside this page, its source, deleting it, the settings, and
  // the keyboard shortcuts.
  let { onsettings } = $props()

  let help = $state(false)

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
    if (event.key === "Escape") help = false
  }

  const SHORTCUTS = [
    ["⌘S", "Save now"],
    ["⌘B", "Bold"],
    ["⌘I", "Italic"],
    ["⌘E", "Code"],
    ["⌘K", "Link"],
    ["⌘⇧H", "Highlight"],
    ["⌥⇧↑ ⌥⇧↓", "Move a block"],
    ["Tab ⇧Tab", "Nest a list item, or not"],
    ["⌘ click", "Open a link in a new tab"]
  ]
</script>

<svelte:window {onkeydown} />

<div class="vowel-page-menu vowel-surface" data-vowel-client role="toolbar" aria-label="Page">
  {#if app.path}<span class="path vowel-grey" title="The page's file">{app.path}</span>{/if}
  <button type="button" class="vowel-button status {tone}" {title} onclick={() => { app.paused = false; save() }}>
    <span class="dot" aria-hidden="true"></span>{status}
  </button>
  <span class="divider" aria-hidden="true"></span>
  <button type="button" class="vowel-button icon-only" title="New page beside this one" aria-label="New page" onclick={() => newPage({ kind: "page" })}>{@html ICONS.filePlus}</button>
  <button type="button" class="vowel-button icon-only" title="New folder beside this page" aria-label="New folder" onclick={() => newPage({ kind: "folder" })}>{@html ICONS.folderPlus}</button>
  <button type="button" class="vowel-button icon-only" title="Edit the page's source" aria-label="Edit page source" disabled={!app.path} onclick={editSource}>{@html ICONS.code}</button>
  <button type="button" class="vowel-button icon-only danger" title="Delete this page" aria-label="Delete page" disabled={!app.path} onclick={deletePage}>{@html ICONS.trash}</button>
  <button type="button" class="vowel-button icon-only" title="Settings" aria-label="Settings" onclick={onsettings}>{@html ICONS.gear}</button>
  <button type="button" class="vowel-button icon-only" title="Keyboard shortcuts" aria-label="Keyboard shortcuts" aria-expanded={help} onclick={() => (help = !help)}>{@html ICONS.help}</button>
  {#if help}
    <div class="backdrop" role="presentation" onmousedown={() => (help = false)}></div>
    <div class="help vowel-surface" role="dialog" aria-label="Keyboard shortcuts">
      <dl>
        {#each SHORTCUTS as [keys, action]}
          <dt><kbd>{keys}</kbd></dt>
          <dd>{action}</dd>
        {/each}
      </dl>
      <p class="vowel-grey">+ beside a block adds one.</p>
    </div>
  {/if}
</div>

<style>
  .vowel-page-menu {
    position: relative;
    display: flex;
    gap: 0.125em;
    align-items: center;
    padding: 0.25em;
  }

  .path {
    max-inline-size: 16em;
    padding: 0 0.5em;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .divider {
    inline-size: 1px;
    block-size: 1.25em;
    margin: 0 0.25em;
    background: color-mix(in oklab, currentColor 15%, transparent);
  }

  .dot {
    inline-size: 0.45em;
    block-size: 0.45em;
    border-radius: 50%;
    background: color-mix(in oklab, currentColor 40%, transparent);
  }

  /* The status's dot is its one color: how the save went. */
  .good .dot {
    background: #4dab9a;
  }

  .busy .dot {
    background: #dfab01;
  }

  .bad {
    color: var(--color-icon-alert-danger, #c4554d);
  }

  .bad .dot {
    background: currentColor;
  }

  .backdrop {
    position: fixed;
    inset: 0;
  }

  .help {
    position: absolute;
    inset-block-end: calc(100% + 0.5em);
    inset-inline-end: 0;
    padding: 0.75em 1em;
    white-space: nowrap;

    & p {
      margin: 0.5em 0 0;
    }
  }

  dl {
    display: grid;
    grid-template-columns: auto auto;
    gap: 0.25em 1em;
    margin: 0;
  }

  /* The theme trims a dt's and a dd's text box; a list of keys wants
     its lines' full height. */
  dt,
  dd {
    margin: 0;
    text-box: normal;
    line-height: 1.6;
  }

  kbd {
    font: inherit;
    color: color-mix(in oklab, currentColor 55%, transparent);
  }
</style>
