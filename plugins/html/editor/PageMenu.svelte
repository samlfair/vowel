<script>
  import { app, save } from "./app.svelte.js"
  import { newPage, deletePage, editSource } from "./pages.js"
  import { publishSite } from "./publish.js"
  import { ICONS } from "./icons.js"

  // The menubar's second half (main.js): a new page or folder beside
  // this page, its source, deleting it, the keyboard shortcuts, the
  // page's file and whether it is saved, then the site's settings and
  // publishing it.
  let { onsettings } = $props()

  let help = $state(false)
  const keep = (event) => event.preventDefault()

  const STATUS = {
    saved: "Saved",
    dirty: "Edited",
    saving: "Saving…",
    error: "Not saved",
    conflict: "Conflict",
    offline: "Offline"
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

  const SHORTCUTS = [
    ["⌘S", "Save now"],
    ["⌘B", "Bold"],
    ["⌘I", "Italic"],
    ["⌘⇧X", "Strikethrough"],
    ["⌘E", "Code"],
    ["⌘⇧H", "Highlight"],
    ["⌘K", "Link"],
    ["⌘/", "Block menu"],
    ["⌥⇧↑", "Move block up"],
    ["⌥⇧↓", "Move block down"],
    ["Tab", "Indent list item"],
    ["⇧Tab", "Unindent list item"]
  ]
</script>

<svelte:window {onkeydown} />

<!-- The file and its state come first, in both modes, and the mode
     switch (main.js) last, so neither moves when the mode changes (per
     Sam, Dec 10). The formatting goes after the file (FormatBar.svelte). -->
<span class="info">
  {#if app.path}<span class="path vowel-grey" title="The page's file">{app.path}</span>{/if}
  <span class="status {tone}" role="status" {title}><span class="dot" aria-hidden="true"></span>{status}</span>
</span>
<div class="vowel-page-menu" role="group" aria-label="Page">
  <!-- Reading (app.mode), the bar is only the file and its state. -->
  {#if app.mode !== "read"}
  <div class="vowel-group">
    <button type="button" class="vowel-button icon-only" title="New page" aria-label="New page" onclick={() => newPage({ kind: "page" })}>{@html ICONS.filePlus}</button>
    <button type="button" class="vowel-button icon-only" title="New folder" aria-label="New folder" onclick={() => newPage({ kind: "folder" })}>{@html ICONS.folderPlus}</button>
    <button type="button" class="vowel-button icon-only" title={app.path ? "Edit code" : "Edit code: this page has no file"} aria-label="Edit code" aria-disabled={!app.path} onclick={() => app.path && editSource()}>{@html ICONS.code}</button>
    <button type="button" class="vowel-button icon-only danger" title={app.path ? "Delete page" : "Delete page: this page has no file"} aria-label="Delete page" aria-disabled={!app.path} onclick={() => app.path && deletePage()}>{@html ICONS.trash}</button>
    <button type="button" class="vowel-button icon-only" title="Keyboard shortcuts" aria-label="Keyboard shortcuts" aria-expanded={help} commandfor="vowel-shortcuts" command="toggle-popover" onmousedown={keep}>{@html ICONS.help}</button>
    <div id="vowel-shortcuts" class="help vowel-surface" popover="auto" role="dialog" aria-label="Keyboard shortcuts" ontoggle={(event) => (help = event.newState === "open")}>
      <dl>
        {#each SHORTCUTS as [keys, action]}
          <dt><kbd>{keys}</kbd></dt>
          <dd>{action}</dd>
        {/each}
      </dl>
    </div>
  </div>
  {/if}
  <!-- The site's own actions, apart from the page's: two real buttons,
       of one height. -->
  {#if app.mode !== "read"}
  <div class="vowel-group site">
    <button type="button" class="vowel-button icon-only outlined" title="Settings" aria-label="Settings" onclick={onsettings}>{@html ICONS.gear}</button>
    <button type="button" class="vowel-button primary" onclick={publishSite}>Publish</button>
  </div>
  {/if}
</div>

<style>
  /* The site's two buttons are one height: the icon's box is the text's
     line. */
  .site {
    gap: 0.375em;

    & .vowel-button {
      block-size: 2.25em;
    }

    & .icon-only {
      inline-size: 2.25em;
      justify-content: center;
    }

    /* Publish is the bar's one primary action, in a tint of the link
       color rather than filled with it (per Sam, Dec 10). */
    & .primary {
      padding-inline: 0.9em;
      font-weight: 600;
      color: var(--color-link-body, LinkText);
      background: color-mix(in oklab, var(--color-link-body, LinkText) 14%, transparent);

      &:hover {
        background: color-mix(in oklab, var(--color-link-body, LinkText) 22%, transparent);
      }
    }
  }

  .info {
    display: inline-flex;
    align-items: center;
    min-inline-size: 0;
  }

  .status {
    display: inline-flex;
    gap: 0.5em;
    align-items: center;
    padding: 0.35em 0.6em;
    white-space: nowrap;
  }

  .path {
    max-inline-size: 16em;
    padding-inline-start: 0.5em;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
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

  /* Above its button, at the bar's end. */
  [aria-label="Keyboard shortcuts"][aria-expanded] {
    anchor-name: --vowel-shortcuts;
  }

  .help {
    position-anchor: --vowel-shortcuts;
    position-area: block-start span-inline-start;
    inset: auto;
    margin: 0 0 0.5em;
    padding: 0.75em 1em;
    white-space: nowrap;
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
