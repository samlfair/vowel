<script>
  import { ui } from "./store.svelte.js"
  import { VIEWS, ORDERINGS, readListing, writeListing } from "./embeds.js"

  // Every modal the editor asks with (store.svelte.js, ask), and the
  // toast. One dialog at a time; Escape or the backdrop cancels.
  const dialog = $derived(ui.dialog)

  let form = $state({})

  $effect(() => {
    if (!dialog) return
    form = {
      value: dialog.value ?? "",
      title: dialog.kind === "newPage" ? dialog.titleValue ?? "" : dialog.title ?? "",
      url: dialog.url ?? "",
      alt: dialog.alt ?? "",
      caption: dialog.caption ?? "",
      file: null,
      pageKind: dialog.pageKind ?? "page",
      where: dialog.where ?? "folder",
      folder: dialog.folder ?? "",
      listing: dialog.kind === "listing" ? readListing(dialog.value ?? "./*") : null
    }
  })

  function close(value = null) {
    dialog?.resolve(value)
  }

  function onkeydown(event) {
    if (!dialog) return
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopImmediatePropagation()
      close(null)
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      event.stopImmediatePropagation()
      submit()
    }
  }

  function submit() {
    if (!dialog) return
    const kind = dialog.kind
    if (kind === "confirm") return close(true)
    if (kind === "prompt" || kind === "markdown" || kind === "link") return close(form.value)
    if (kind === "listing") return close(writeListing(form.listing))
    if (kind === "image") {
      if (!form.file && !form.url.trim()) return
      return close({ url: form.url.trim(), alt: form.alt, caption: form.caption, file: form.file })
    }
    if (kind === "newPage") {
      if (!form.title.trim()) return
      return close({ title: form.title.trim(), kind: form.pageKind, where: form.where, folder: form.folder })
    }
  }

  function focus(element) {
    requestAnimationFrame(() => {
      element.focus()
      if (element.select && element.tagName === "INPUT") element.select()
    })
  }

  function pick(event) {
    const file = event.currentTarget.files?.[0]
    if (!file) return
    form.file = file
    form.url = file.name
    if (!form.alt) form.alt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
  }
</script>

<svelte:window onkeydowncapture={onkeydown} />

{#if dialog}
  <div class="vowel-modal" data-vowel-client role="presentation" onmousedown={(event) => { if (event.target === event.currentTarget) close(null) }}>
    <form class="panel" class:wide={dialog.wide || dialog.kind === "markdown"} onsubmit={(event) => { event.preventDefault(); submit() }}>
      {#if dialog.kind === "conflict"}
        <h2>This page changed on disk</h2>
        <p>{dialog.message} Someone, or another program, edited the same blocks you did:</p>
        <ul class="conflicts">
          {#each dialog.conflicts as text}<li><code>{text.slice(0, 140)}{text.length > 140 ? "…" : ""}</code></li>{/each}
        </ul>
        <p class="hint">Keep yours to write your version of those blocks over theirs (everything else they changed stays). Use theirs to drop your unsaved edits and load the file as it is now.</p>
        <div class="actions">
          <button type="button" onclick={() => close("cancel")}>Decide later</button>
          <button type="button" onclick={() => close("reload")}>Use theirs</button>
          <button type="button" class="primary" onclick={() => close("overwrite")}>Keep yours</button>
        </div>
      {:else if dialog.kind === "confirm"}
        <h2>{dialog.title}</h2>
        <p>{dialog.message}</p>
        <div class="actions">
          <button type="button" onclick={() => close(false)}>Cancel</button>
          <button type="submit" class="primary" class:danger={dialog.danger} use:focus>{dialog.confirm ?? "OK"}</button>
        </div>
      {:else if dialog.kind === "prompt"}
        <h2>{dialog.title}</h2>
        <label>{dialog.label}<input type="text" bind:value={form.value} use:focus /></label>
        {#if dialog.hint}<p class="hint">{dialog.hint}</p>{/if}
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">{dialog.confirm ?? "OK"}</button>
        </div>
      {:else if dialog.kind === "listing" && form.listing}
        <h2>Page list</h2>
        <label>Pages<input type="text" bind:value={form.listing.pages} placeholder="./*" use:focus /></label>
        <p class="hint">./* is this page's folder, ./notes/* a folder in it, ./notes/** everything below it, and /blog/* a folder by its url.</p>
        <div class="segmented" role="radiogroup" aria-label="View">
          {#each VIEWS as view}
            <button type="button" role="radio" aria-checked={form.listing.view === view.id} class:on={form.listing.view === view.id} onclick={() => (form.listing.view = view.id)}>{view.label}</button>
          {/each}
        </div>
        {#if form.listing.view === "kanban"}
          <label>Group by<input type="text" bind:value={form.listing.group} placeholder="status" /></label>
          <p class="hint">A column for each value of this property. Dragging a card to another column changes its page's property.</p>
        {/if}
        <label>{form.listing.view === "table" ? "Columns" : "Show"}<input type="text" bind:value={form.listing.properties} placeholder="title, date, description, image" /></label>
        <div class="row">
          <label>Order<select bind:value={form.listing.ordering}>{#each ORDERINGS as ordering}<option value={ordering.id}>{ordering.label}</option>{/each}</select></label>
          <label>At most<input type="number" min="1" bind:value={form.listing.count} placeholder="All" /></label>
          <label>Tagged<input type="text" bind:value={form.listing.tag} placeholder="Any tag" /></label>
        </div>
        <label class="check"><input type="checkbox" bind:checked={form.listing.reverse} />Reverse the order (newest first)</label>
        <label class="check"><input type="checkbox" bind:checked={form.listing.content} />Show each page's content</label>
        <p class="hint code-line">{writeListing(form.listing)}</p>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">Apply</button>
        </div>
      {:else if dialog.kind === "link"}
        <h2>Link</h2>
        <label>Link to<input type="text" bind:value={form.value} placeholder="https://…, /a-page, ./file.pdf, #a-heading" use:focus /></label>
        <p class="hint">A page on this site is its url, as a browser asks for it: /about, or blog/post from this page's folder.</p>
        <div class="actions">
          {#if dialog.remove}<button type="button" class="danger-text" onclick={() => close("")}>Remove link</button>{/if}
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">Apply</button>
        </div>
      {:else if dialog.kind === "markdown"}
        <h2>{dialog.title}</h2>
        <textarea class="code" bind:value={form.value} spellcheck="false" use:focus></textarea>
        <p class="hint">Markdown as Vowel reads it. ⌘↩ to apply.</p>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">Apply</button>
        </div>
      {:else if dialog.kind === "image"}
        <h2>Image</h2>
        <label class="upload">
          <span>{form.file ? `Upload ${form.file.name}` : "Choose a file to upload"}</span>
          <input type="file" accept="image/*" onchange={pick} />
        </label>
        <label>Or a path or url<input type="text" bind:value={form.url} placeholder="photo.jpg, /images/photo.jpg, https://…" oninput={() => (form.file = null)} use:focus /></label>
        <label>Alt text<input type="text" bind:value={form.alt} placeholder="What the image shows, for someone who can't see it" /></label>
        <label>Caption<input type="text" bind:value={form.caption} placeholder="Optional" /></label>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">{form.file ? "Upload" : "Save"}</button>
        </div>
      {:else if dialog.kind === "newPage"}
        <h2>New {form.pageKind === "folder" ? "folder" : "page"}</h2>
        <div class="segmented" role="radiogroup" aria-label="Kind">
          <button type="button" role="radio" aria-checked={form.pageKind === "page"} class:on={form.pageKind === "page"} onclick={() => (form.pageKind = "page")}>Page</button>
          <button type="button" role="radio" aria-checked={form.pageKind === "folder"} class:on={form.pageKind === "folder"} onclick={() => (form.pageKind = "folder")}>Folder</button>
        </div>
        <label>Title<input type="text" bind:value={form.title} placeholder="Untitled" use:focus /></label>
        <label>Where
          <select bind:value={form.where}>
            {#if dialog.parentLabel}<option value="parent">Inside {dialog.parentLabel}</option>{/if}
            <option value="folder">In a folder…</option>
          </select>
        </label>
        {#if form.where === "folder"}
          <label>Folder
            <select bind:value={form.folder}>
              {#each dialog.folders as folder}<option value={folder}>{folder ? `${folder}/` : "The site's root"}</option>{/each}
            </select>
          </label>
        {/if}
        <p class="hint">
          {form.pageKind === "folder"
            ? "A folder is a page with a folder of its own beside it: its subpages go in the folder, and the page lists them."
            : "A markdown file, named after the title."}
        </p>
        {#if dialog.error}
          <p class="error">{dialog.error}</p>
        {/if}
        <div class="actions">
          {#if dialog.restorable}<button type="button" onclick={() => close({ restore: dialog.restorable })}>Restore it</button>{/if}
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">Create</button>
        </div>
      {/if}
    </form>
  </div>
{/if}

{#if ui.toast}
  <div class="vowel-toast {ui.toast.tone}" data-vowel-client role="status">
    <span>{ui.toast.message}</span>
    {#if ui.toast.action}
      <button type="button" onclick={() => { const action = ui.toast.action; ui.toast = null; action.run() }}>{ui.toast.action.label}</button>
    {/if}
  </div>
{/if}

<style>
  .vowel-modal {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: grid;
    place-items: start center;
    padding-block-start: 12vh;
    background: rgb(15 15 15 / 0.45);
    font: 14px/1.5 system-ui, sans-serif;
    color: #37352f;
  }

  .panel {
    display: grid;
    gap: 12px;
    inline-size: min(440px, 92vw);
    max-block-size: 76vh;
    overflow: auto;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: rgb(15 15 15 / 0.05) 0 0 0 1px, rgb(15 15 15 / 0.1) 0 5px 10px, rgb(15 15 15 / 0.2) 0 15px 40px;
  }

  .panel.wide {
    inline-size: min(820px, 94vw);
  }

  h2 {
    margin: 0;
    font: 600 16px/1.3 system-ui, sans-serif;
  }

  p {
    margin: 0;
  }

  .hint {
    font-size: 13px;
    color: rgb(55 53 47 / 0.6);
  }

  .error {
    padding: 8px 10px;
    color: #c4554d;
    background: #fdebec;
    border-radius: 4px;
  }

  label {
    display: grid;
    gap: 4px;
    font-size: 13px;
    color: rgb(55 53 47 / 0.65);
  }

  input[type="text"],
  input[type="number"],
  select,
  textarea {
    box-sizing: border-box;
    inline-size: 100%;
    padding: 7px 10px;
    font: 14px system-ui, sans-serif;
    color: #37352f;
    background: rgb(242 241 238 / 0.6);
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
  }

  input:focus,
  select:focus,
  textarea:focus {
    outline: none;
    border-color: rgb(35 131 226 / 0.6);
    box-shadow: 0 0 0 3px rgb(35 131 226 / 0.15);
  }

  .row {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr;
    gap: 8px;
  }

  label.check {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 14px;
    color: #37352f;
  }

  .code-line {
    padding: 7px 10px;
    font: 13px/1.4 ui-monospace, monospace;
    background: rgb(242 241 238 / 0.6);
    border-radius: 4px;
    overflow-wrap: anywhere;
  }

  .code {
    min-block-size: 50vh;
    font: 14px/1.55 ui-monospace, monospace;
    resize: vertical;
    tab-size: 2;
  }

  .upload {
    display: block;
    padding: 18px;
    text-align: center;
    font-size: 14px;
    color: rgb(55 53 47 / 0.7);
    border: 1px dashed rgb(55 53 47 / 0.25);
    border-radius: 6px;
    cursor: pointer;
  }

  .upload:hover {
    background: rgb(55 53 47 / 0.03);
  }

  .upload input {
    display: none;
  }

  .conflicts {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .conflicts code {
    display: block;
    padding: 7px 10px;
    font: 13px/1.4 ui-monospace, monospace;
    white-space: pre-wrap;
    background: rgb(55 53 47 / 0.05);
    border-radius: 4px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-block-start: 4px;
  }

  button {
    padding: 6px 12px;
    font: 500 14px system-ui, sans-serif;
    color: #37352f;
    background: #fff;
    border: 1px solid rgb(55 53 47 / 0.16);
    border-radius: 4px;
    cursor: pointer;
  }

  button:hover {
    background: rgb(55 53 47 / 0.05);
  }

  .primary {
    color: #fff;
    background: #2383e2;
    border-color: #2383e2;
  }

  .primary:hover {
    background: #0077d4;
  }

  .primary.danger {
    background: #eb5757;
    border-color: #eb5757;
  }

  .danger-text {
    margin-inline-end: auto;
    color: #eb5757;
  }

  .segmented {
    display: inline-flex;
    justify-self: start;
    padding: 3px;
    background: rgb(55 53 47 / 0.06);
    border-radius: 6px;
  }

  .segmented button {
    padding: 5px 14px;
    background: none;
    border: 0;
    border-radius: 4px;
  }

  .segmented button.on {
    background: #fff;
    box-shadow: 0 1px 2px rgb(15 15 15 / 0.15);
  }

  .vowel-toast {
    position: fixed;
    inset-block-end: 20px;
    inset-inline-start: 50%;
    z-index: 2100;
    display: flex;
    gap: 12px;
    align-items: center;
    max-inline-size: min(560px, 90vw);
    padding: 10px 14px;
    font: 14px/1.4 system-ui, sans-serif;
    color: #fff;
    background: #2f3437;
    border-radius: 6px;
    box-shadow: 0 6px 20px rgb(15 15 15 / 0.25);
    transform: translateX(-50%);
  }

  .vowel-toast.error {
    background: #b4423c;
  }

  .vowel-toast.warning {
    background: #8c6a12;
  }

  .vowel-toast button {
    padding: 4px 10px;
    color: #fff;
    background: rgb(255 255 255 / 0.15);
    border: 0;
  }
</style>
