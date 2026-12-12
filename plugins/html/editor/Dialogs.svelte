<script>
  import { ICONS } from "./icons.js"
  import { ui } from "./store.svelte.js"
  import { app } from "./app.svelte.js"
  import { VIEWS, ORDERINGS, readListing, writeListing } from "./embeds.js"
  import { command, onSiteChange } from "./socket.js"
  import Picker from "./Picker.svelte"
  import { linkList, rankLinks, linkItem, headingList, sectionOf, headingItems } from "./links.js"

  // Every modal the editor asks with (store.svelte.js, ask), and the
  // toast. One dialog at a time; Escape or the backdrop cancels.
  const dialog = $derived(ui.dialog)

  let form = $state({})
  // A publish, once it is asked for: what it has said, and how it ended.
  let run = $state({ phase: "ready", lines: [], error: "", url: "" })

  $effect(() => {
    if (!dialog) return
    form = {
      // A footnote is one line, as its markdown is: a source and its
      // comment (`./notes.md|p. 213`), or a label.
      value: dialog.kind === "footnote" ? (dialog.source ? [dialog.source, dialog.label].filter(Boolean).join("|") : dialog.label ?? "") : dialog.value ?? "",
      title: dialog.kind === "newPage" ? dialog.titleValue ?? "" : dialog.kind === "footnote" ? dialog.label ?? "" : dialog.title ?? "",
      url: dialog.kind === "footnote" ? dialog.source ?? "" : dialog.url ?? "",
      alt: dialog.alt ?? "",
      caption: dialog.caption ?? "",
      file: null,
      pageKind: dialog.pageKind ?? "page",
      // A board's position property: one its pages have, else a new one.
      choice: dialog.kind === "position" ? dialog.keys?.[0] ?? "" : "",
      folder: dialog.folder ?? "",
      listing: dialog.kind === "listing" ? readListing(dialog.value ?? "./*") : null,
      projectName: "",
      token: "",
      password: ""
    }
    run = { phase: "ready", lines: [], error: "", url: "" }
  })

  /**
   * A footnote's line as a citation's source and comment, or a label:
   * a source is a page's file (`./`, `../`, `~/`) or a url, and what
   * follows its first `|` is the comment.
   * @param {string} line
   */
  function readFootnote(line) {
    const text = line.trim()
    if (!/^(\.{1,2}\/|~\/|https?:\/\/)/.test(text)) return { source: "", label: text }
    const [source, ...comment] = text.split("|")
    return { source: source.trim(), label: comment.join("|").trim() }
  }

  // The link bar's suggestions: the same picker the page's own triggers
  // open (LinkMenu.svelte), anchored to the field. A url on another
  // site has nothing to suggest, so it is left alone.
  let field = $state(null)
  let linkEntries = $state([])
  let linkHeadings = $state([])
  // As in LinkMenu.svelte: a build is what makes an answer stale.
  let built = $state(0)

  $effect(() => onSiteChange(() => (built += 1)))

  const linkQuery = $derived(dialog?.kind === "link" ? form.value ?? "" : "")
  const suggesting = $derived(dialog?.kind === "link" && !/^(https?:)?\/\//i.test(linkQuery.trim()))

  $effect(() => {
    if (!suggesting) return
    built
    linkList("url", app.path).then(result => (linkEntries = result))
  })

  const linkSection = $derived(suggesting ? sectionOf(linkEntries, linkQuery) : null)

  $effect(() => {
    const page = linkSection?.page
    if (!page) return
    built
    headingList(page).then(result => (linkHeadings = result))
  })

  const linkItems = $derived.by(() => {
    if (!suggesting) return []
    if (linkSection) return headingItems(linkHeadings, linkSection.query)
    return rankLinks(linkEntries, linkQuery).map(linkItem)
  })

  /** A chosen page or heading is the answer: the bar applies the link. */
  function chooseLink(item) {
    if (item.heading) return close(`${linkSection.page.url}#${item.heading.anchor}`)
    close(item.entry.url)
  }

  // The site's pages that a page preview's query names, by title or url.
  const matches = $derived.by(() => {
    if (dialog?.kind !== "pagePreview") return []
    const query = (form.value ?? "").trim().toLowerCase()
    const pages = dialog.pages ?? []
    if (!query) return pages.slice(0, 8)
    return pages.filter(page => page.name.toLowerCase().includes(query) || page.url.includes(query)).slice(0, 8)
  })

  function close(value = null) {
    // A publish under way finishes before its dialog can go.
    if (dialog?.kind === "publish" && run.phase === "running") return
    dialog?.resolve(value)
  }

  const SIGNED_IN = { environment: "with CLOUDFLARE_API_TOKEN", saved: "with a saved token", wrangler: "with wrangler's login" }

  /** A line of what a command says as it goes, without its colors. */
  function progress(frame) {
    const text = String(frame?.message ?? "").replace(/\x1b\[[0-9;]*m/g, "").trim()
    if (text) run.lines = [...run.lines, ...text.split("\n").map(line => line.trim()).filter(Boolean)].slice(-6)
  }

  /**
   * Saves what was typed to sign in, then publishes: the site to
   * Cloudflare Pages and its records to AT Protocol (`vowel publish`).
   */
  async function publishNow() {
    const status = dialog.status
    const projectName = status.projectName ?? form.projectName.trim()
    if (!projectName) {
      run.error = "Name the Cloudflare Pages project to publish to."
      return
    }
    run = { phase: "running", lines: [], error: "", url: "" }
    try {
      await dialog.save?.()
      if (form.token.trim()) await command("cloudflare-token", { token: form.token.trim() }, { progress })
      if (form.password.trim()) await command("atproto-password", { password: form.password.trim() }, { progress })
      await command("publish", { projectName }, { progress })
      run.url = status.domain ? `https://${status.domain}` : `https://${projectName}.pages.dev`
      run.phase = "done"
    } catch (error) {
      run.error = error.message
      run.phase = "failed"
    }
  }

  const isBar = $derived(dialog?.kind === "link" || dialog?.kind === "footnote")

  function onkeydown(event) {
    if (!dialog) return
    // A modal is a <dialog>: Escape is its own close request.
    if (event.key === "Escape" && isBar) {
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
    if (kind === "publish") return run.phase === "done" ? close(true) : run.phase === "running" ? undefined : publishNow()
    if (kind === "prompt" || kind === "markdown" || kind === "link") return close(form.value)
    if (kind === "footnote") return close(readFootnote(form.value ?? ""))
    if (kind === "pagePreview") {
      const title = (form.value ?? "").trim()
      if (matches.length) return close({ url: matches[0].url })
      if (title) return close({ create: title })
      return
    }
    if (kind === "listing") return close(writeListing(form.listing))
    if (kind === "position") {
      const key = form.choice ? form.choice : (form.value ?? "").trim()
      if (!/^[\w-]+$/.test(key) || dialog.reserved?.includes(key)) return
      return close(key)
    }
    if (kind === "image") {
      if (!form.file && !form.url.trim()) return
      return close({ url: form.url.trim(), alt: form.alt, caption: form.caption, file: form.file })
    }
    if (kind === "newPage") {
      if (!form.title.trim()) return
      return close({ title: form.title.trim(), kind: form.pageKind, folder: form.folder })
    }
  }

  /**
   * A press anywhere but on the link's or footnote's bar cancels it, as
   * a popover's light dismiss would. Listened for after the press that
   * opened it.
   */
  function dismissOutside(element) {
    const down = (event) => {
      if (!element.contains(event.target)) close(null)
    }
    const timer = setTimeout(() => document.addEventListener("pointerdown", down, true))
    return () => {
      clearTimeout(timer)
      document.removeEventListener("pointerdown", down, true)
    }
  }

  /** Just above the menubar, at the window's end as it is. */
  function aboveMenubar(element) {
    const bar = document.querySelector(".vowel-dock")?.getBoundingClientRect()
    element.style.insetBlockEnd = `${bar ? window.innerHeight - bar.top + 8 : 64}px`
  }

  /**
   * Opens a modal as the page's own <dialog>: the page behind is inert,
   * focus stays in it and goes back where it was, and Escape (or a
   * click outside, where closedby is supported) cancels it.
   */
  function modal(element) {
    // The dialog is removed rather than closed, so the browser doesn't
    // give focus back: this does, unless it was in the page's text,
    // which the editor puts its own caret back into.
    const opener = document.activeElement
    const cancel = (event) => {
      event.preventDefault()
      close(null)
    }
    // A close the cancel couldn't stop, as a second Escape.
    const closed = () => close(null)
    element.addEventListener("cancel", cancel)
    element.addEventListener("close", closed)
    element.showModal()
    // The dialog takes focus itself, not its first field (per Sam): Tab
    // goes on into it.
    element.focus()
    return () => {
      element.removeEventListener("cancel", cancel)
      element.removeEventListener("close", closed)
      if (element.open) element.close()
      if (opener?.isConnected && !opener.closest(".svedit-canvas")) opener.focus()
    }
  }

  function focus(element) {
    requestAnimationFrame(() => {
      element.focus()
      if (element.select && element.tagName === "INPUT") element.select()
    })
  }

  /** Shows the toast while there is one, above the menubar, and on top. */
  function showToast(element) {
    $effect(() => {
      if (!ui.toast) {
        if (element.matches(":popover-open")) element.hidePopover()
        return
      }
      if (element.matches(":popover-open")) element.hidePopover()
      element.showPopover()
      aboveMenubar(element)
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

{#if isBar}
  <!-- A link's or a footnote's fields, on a bar above the menubar. -->
  <form class="vowel-input-bar vowel-surface" data-vowel-client aria-label={dialog.kind === "link" ? "Link" : "Footnote"} {@attach aboveMenubar} {@attach dismissOutside} onsubmit={(event) => { event.preventDefault(); submit() }}>
    {#if dialog.kind === "link"}
      <span class="vowel-grey">{@html ICONS.link}</span>
      <input class="vowel-field" type="text" bind:value={form.value} placeholder="Link" aria-label="Link" spellcheck="false" bind:this={field} use:focus />
      {#if field}
        <Picker items={linkItems} label={linkSection ? "Link to a heading" : "Link to a page"} anchor={field} at={linkQuery} onchoose={chooseLink} ondismiss={() => close(null)} />
      {/if}
    {:else}
      <span class="vowel-grey">{@html ICONS.footnote}</span>
      <!-- A citation's source and comment, ./notes.md|p. 213, or a
           footnote's label, defined at the end of the page. -->
      <input class="vowel-field" type="text" bind:value={form.value} placeholder="Label, or a source: ./notes.md|p. 213" aria-label="Footnote" title="A label, whose text is at the end of the page, or a source to cite (a page's file or a url), with a comment after a |" list="vowel-footnote-labels" spellcheck="false" use:focus />
      <datalist id="vowel-footnote-labels">
        {#each dialog.labels ?? [] as label}<option value={label}></option>{/each}
      </datalist>
    {/if}
    {#if dialog.remove}
      <button type="button" class="vowel-button icon-only danger" aria-label="Remove" title="Remove" onclick={() => close("")}>{@html ICONS.trash}</button>
    {/if}
    <button type="button" class="vowel-button icon-only" aria-label="Cancel" title="Cancel" onclick={() => close(null)}>{@html ICONS.close}</button>
    <button type="submit" class="vowel-button icon-only primary" aria-label="Apply" title="Apply">{@html ICONS.check}</button>
  </form>
{:else if dialog}
  <dialog class="vowel-modal vowel-surface" class:wide={dialog.wide || dialog.kind === "markdown"} data-vowel-client closedby="any" aria-labelledby="vowel-dialog-title" tabindex="-1" {@attach modal}>
    <form class="panel" onsubmit={(event) => { event.preventDefault(); submit() }}>
      {#if dialog.kind === "conflict"}
        <h2 id="vowel-dialog-title">This page changed on disk</h2>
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
        <h2 id="vowel-dialog-title">{dialog.title}</h2>
        <p>{dialog.message}</p>
        <div class="actions">
          <!-- A destructive one starts on Cancel, so Enter is safe. -->
          {#if dialog.danger}
            <button type="button" onclick={() => close(false)} use:focus>Cancel</button>
            <button type="submit" class="primary danger">{dialog.confirm ?? "OK"}</button>
          {:else}
            <button type="button" onclick={() => close(false)}>Cancel</button>
            <button type="submit" class="primary" use:focus>{dialog.confirm ?? "OK"}</button>
          {/if}
        </div>
      {:else if dialog.kind === "publish"}
        {@const status = dialog.status}
        <h2 id="vowel-dialog-title">Publish {status.name ?? "the site"}</h2>
        <p>The whole site is built and published, not only this page{dialog.unsaved ? ", and your edits are saved first" : ""}.</p>
        <dl class="publish">
          <dt>Cloudflare Pages</dt>
          <dd>
            {#if status.projectName}
              <p>To the project <code>{status.projectName}</code>, at <code>{status.domain ?? `${status.projectName}.pages.dev`}</code>.</p>
            {:else}
              <label>Project<input type="text" bind:value={form.projectName} spellcheck="false" autocomplete="off" /></label>
              <p class="hint">A new project is made if there is none by that name. Set <code>cloudflare_project</code> in settings.md to keep it.</p>
            {/if}
            {#if status.cloudflare.signedIn}
              <p class="hint">Signed in {SIGNED_IN[status.cloudflare.signedIn]}.</p>
            {:else}
              <label>API token<input type="password" bind:value={form.token} autocomplete="off" /></label>
              <p class="hint">Make one at <a href={status.cloudflare.tokenPage} target="_blank" rel="noopener noreferrer">Cloudflare's API tokens</a> with the permission Cloudflare Pages: Edit. It's saved on this computer, outside the project.</p>
            {/if}
          </dd>
          {#if status.atproto}
            <dt>AT Protocol</dt>
            <dd>
              <p>Records for its pages, as <code>{status.atproto.did}</code>.</p>
              {#if !status.atproto.signedIn}
                <label>App password<input type="password" bind:value={form.password} autocomplete="off" /></label>
                <p class="hint">Make one in <a href={status.atproto.passwordPage} target="_blank" rel="noopener noreferrer">Bluesky's app passwords</a>. It's saved on this computer, outside the project.</p>
              {/if}
            </dd>
          {/if}
        </dl>
        {#if run.lines.length}<ol class="log" role="log" aria-label="Progress">{#each run.lines as line}<li>{line}</li>{/each}</ol>{/if}
        {#if run.error}<p class="error" role="alert">{run.error}</p>{/if}
        {#if run.phase === "done"}<p role="status">Published to <a href={run.url} target="_blank" rel="noopener noreferrer">{run.url}</a>.</p>{/if}
        <div class="actions">
          {#if run.phase === "done"}
            <button type="submit" class="primary" use:focus>Done</button>
          {:else}
            <button type="button" disabled={run.phase === "running"} onclick={() => close(null)}>Cancel</button>
            <button type="submit" class="primary" disabled={run.phase === "running"}>{run.phase === "running" ? "Publishing…" : run.phase === "failed" ? "Try again" : "Publish"}</button>
          {/if}
        </div>
      {:else if dialog.kind === "prompt"}
        <h2 id="vowel-dialog-title">{dialog.title}</h2>
        <label>{dialog.label}<input type="text" bind:value={form.value} /></label>
        {#if dialog.hint}<p class="hint">{dialog.hint}</p>{/if}
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">{dialog.confirm ?? "OK"}</button>
        </div>
      {:else if dialog.kind === "pagePreview"}
        <h2 id="vowel-dialog-title">Page preview</h2>
        <label>Page<input type="text" bind:value={form.value} placeholder="A page's title" /></label>
        <div class="choices" role="group" aria-label="Pages">
          {#each matches as page (page.path)}
            <button type="button" onclick={() => close({ url: page.url })}><span>{page.name}</span><span class="hint">{page.url}</span></button>
          {/each}
          {#if (form.value ?? "").trim()}
            <button type="button" class="create" onclick={() => close({ create: (form.value ?? "").trim() })}><span class="vowel-icon" aria-hidden="true">{@html ICONS.filePlus}</span><span>New page “{(form.value ?? "").trim()}” inside this one</span></button>
          {/if}
        </div>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
        </div>
      {:else if dialog.kind === "listing" && form.listing}
        <h2 id="vowel-dialog-title">Page list</h2>
        <label>Pages<input type="text" bind:value={form.listing.pages} placeholder="./*" /></label>
        <p class="hint">./* is this page's folder, ./notes/* a folder in it, ./notes/** everything below it, and /blog/* a folder by its url.</p>
        <div class="segmented" role="radiogroup" aria-label="View">
          {#each VIEWS as view}
            <label><input type="radio" name="vowel-view" value={view.id} bind:group={form.listing.view} />{view.label}</label>
          {/each}
        </div>
        {#if form.listing.view === "kanban"}
          <label>Column<input type="text" bind:value={form.listing.column} placeholder="stage" spellcheck="false" /></label>
          <p class="hint">A column for each value of this property. Dragging a card to another column changes its page's property.</p>
          <label>Columns<input type="text" bind:value={form.listing.columns} placeholder="idea, draft, done" spellcheck="false" /></label>
          <p class="hint">The columns always shown, in this order, after the pages with no value. A value not listed adds a column after them.</p>
          <label>Position<input type="text" bind:value={form.listing.position} placeholder="None yet" spellcheck="false" /></label>
          <p class="hint">The property each page's place in its column is kept in. Dragging a card up or down renumbers its column.</p>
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
      {:else if dialog.kind === "position"}
        <h2 id="vowel-dialog-title">Change the cards' order</h2>
        <p>Moving a card up or down changes its place in the list. Vowel keeps each page's place in a property of the page, numbered from 1, so every card in the column is renumbered: the files of these {dialog.count} pages change.</p>
        <p>The list remembers the property you choose, and sorts by it from now on.</p>
        <fieldset class="positions">
          <legend>The property to keep the order in</legend>
          {#each dialog.keys as key}
            <label class="check"><input type="radio" name="vowel-position" value={key} bind:group={form.choice} /><code>{key}</code></label>
          {/each}
          <label class="check"><input type="radio" name="vowel-position" value="" bind:group={form.choice} />A new property</label>
          {#if !form.choice}
            <input type="text" bind:value={form.value} placeholder="rank" aria-label="The new property's name" spellcheck="false" use:focus />
          {/if}
        </fieldset>
        {#if !form.choice && dialog.reserved?.includes((form.value ?? "").trim())}<p class="hint"><code>{(form.value ?? "").trim()}</code> is Vowel's own property: choose another name.</p>{/if}
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary" disabled={!form.choice && (!/^[\w-]+$/.test((form.value ?? "").trim()) || dialog.reserved?.includes((form.value ?? "").trim()))}>Change the order</button>
        </div>
      {:else if dialog.kind === "markdown"}
        <h2 id="vowel-dialog-title">{dialog.title}</h2>
        <textarea class="code" bind:value={form.value} spellcheck="false" use:focus></textarea>
        <p class="hint">Markdown as Vowel reads it. ⌘↩ to apply.</p>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">Apply</button>
        </div>
      {:else if dialog.kind === "image"}
        <h2 id="vowel-dialog-title">Image</h2>
        <label class="upload">
          <span>{form.file ? `Upload ${form.file.name}` : "Choose a file to upload"}</span>
          <input type="file" accept="image/*" onchange={pick} />
        </label>
        <label>Or a path or url<input type="text" bind:value={form.url} placeholder="photo.jpg, /images/photo.jpg, https://…" oninput={() => (form.file = null)} /></label>
        <label>Alt text<input type="text" bind:value={form.alt} placeholder="What the image shows, for someone who can't see it" /></label>
        <label>Caption<input type="text" bind:value={form.caption} placeholder="Optional" /></label>
        <div class="actions">
          <button type="button" onclick={() => close(null)}>Cancel</button>
          <button type="submit" class="primary">{form.file ? "Upload" : "Save"}</button>
        </div>
      {:else if dialog.kind === "newPage"}
        <h2 id="vowel-dialog-title">New {form.pageKind === "folder" ? "folder" : "page"}</h2>
        <div class="segmented" role="radiogroup" aria-label="Kind">
          <label><input type="radio" name="vowel-page-kind" value="page" bind:group={form.pageKind} />Page</label>
          <label><input type="radio" name="vowel-page-kind" value="folder" bind:group={form.pageKind} />Folder</label>
        </div>
        <label>Title<input type="text" bind:value={form.title} placeholder="Untitled" /></label>
        <label>Location
          <select bind:value={form.folder}>
            {#each dialog.folders as folder}<option value={folder}>{folder ? `${folder}/` : "The site's root"}{dialog.newFolders?.includes(folder) ? " (new)" : ""}</option>{/each}
          </select>
        </label>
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
  </dialog>
{/if}

<!-- The toast: a manual popover, so it shows above a modal too, and
     stays until it times out or is dismissed (store.svelte.js). -->
<div class="vowel-toast {ui.toast?.tone ?? ""}" data-vowel-client popover="manual" role="region" aria-label="Notifications" {@attach showToast}>
  {#if ui.toast}
    <span>{ui.toast.message}</span>
    {#if ui.toast.action}
      <button type="button" onclick={() => { const action = ui.toast.action; ui.toast = null; action.run() }}>{ui.toast.action.label}</button>
    {/if}
    <button type="button" class="dismiss" aria-label="Dismiss" title="Dismiss" onclick={() => (ui.toast = null)}>{@html ICONS.close}</button>
  {/if}
</div>

<style>
  .choices {
    display: grid;
    max-block-size: 18em;
    overflow-y: auto;

    & button {
      display: flex;
      gap: 0.5em;
      align-items: baseline;
      justify-content: space-between;
      padding: 0.35em 0.5em;
      font: inherit;
      color: inherit;
      text-align: start;
      background: none;
      border: 0;
      border-radius: var(--borderradius-tight, 0.25em);
      cursor: pointer;

      &:hover,
      &:focus-visible {
        background: color-mix(in oklab, currentColor 8%, transparent);
      }
    }

    & .create {
      justify-content: flex-start;
      align-items: center;
    }
  }

  /* A modal is the page's <dialog>, in the top layer, a little above
     the middle. Scrolling in it or over its backdrop doesn't scroll the
     page behind. */
  .vowel-modal {
    inline-size: min(28em, 92vw);
    max-block-size: 76vh;
    /* All four: a theme's reset may set a dialog's margin to 0. */
    margin: 12vh auto auto;
    /* The surface is the menubar's (.vowel-surface, chrome.js). */
    padding: 0;
    overscroll-behavior: contain;

    /* Focused itself when it opens, which draws nothing. */
    &:focus {
      outline: none;
    }

    &.wide {
      inline-size: min(52em, 94vw);
    }

    &::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
      background: rgb(15 15 15 / 0.45);
    }
  }

  .vowel-input-bar {
    position: fixed;
    inset-inline-end: 0.75em;
    z-index: 2000;
    display: flex;
    gap: 1ch;
    align-items: center;
    box-sizing: border-box;
    inline-size: min(34em, 100vw - 1.5em);
    padding: 0.5em 1ch;

    & .vowel-field {
      flex: 1;
      min-inline-size: 0;
    }
  }

  .panel {
    display: grid;
    gap: 0.75em;
    padding: 1.25em;
  }

  h2 {
    margin: 0;
    font: inherit;
    font-weight: 600;
  }

  p {
    margin: 0;
  }

  .hint {
    color: color-mix(in oklab, currentColor 60%, transparent);
  }

  .error {
    padding: 0.5em 0.6em;
    color: var(--color-icon-alert-danger, #c4554d);
    background: color-mix(in oklab, var(--color-icon-alert-danger, #c4554d) 12%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  label {
    display: grid;
    gap: 0.25em;
    color: color-mix(in oklab, currentColor 65%, transparent);
  }

  input[type="text"],
  input[type="password"],
  input[type="number"],
  select,
  textarea {
    box-sizing: border-box;
    inline-size: 100%;
    padding: 0.45em 0.6em;
    font: inherit;
    color: var(--color-text-body, CanvasText);
    background: color-mix(in oklab, currentColor 4%, transparent);
    border: 1px solid color-mix(in oklab, currentColor 16%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -1px;
    border-color: transparent;
  }

  .row {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr;
    gap: 0.5em;
  }

  label.check {
    display: flex;
    gap: 0.5em;
    align-items: center;
    color: var(--color-text-body, CanvasText);
  }

  .code-line {
    padding: 0.45em 0.6em;
    font: inherit;
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    overflow-wrap: anywhere;
  }

  .code {
    min-block-size: 50vh;
    font: inherit;
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    resize: vertical;
    tab-size: 2;
  }

  .upload {
    display: block;
    padding: 1.1em;
    text-align: center;
    color: color-mix(in oklab, currentColor 70%, transparent);
    border: 1px dashed color-mix(in oklab, currentColor 25%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;
  }

  .upload:hover {
    background: color-mix(in oklab, currentColor 3%, transparent);
  }

  /* The file input is the label's, out of sight; the label shows its
     focus. */
  .upload input {
    position: absolute;
    opacity: 0;
    inline-size: 1px;
  }

  .upload:has(>input:focus-visible) {
    outline: 2px solid var(--editing, Highlight);
  }

  .conflicts {
    display: grid;
    gap: 0.25em;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .conflicts code {
    display: block;
    padding: 0.45em 0.6em;
    font: inherit;
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    white-space: pre-wrap;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  .publish {
    display: grid;
    gap: 0.4em;
    margin: 0;

    & dt {
      font-weight: 600;
    }

    & dd {
      display: grid;
      gap: 0.4em;
      margin: 0 0 0.5em;
    }
  }

  .log {
    max-block-size: 9em;
    margin: 0;
    padding: 0.5em 0.6em;
    overflow: auto;
    font: 0.8em/1.5 ui-monospace, monospace;
    list-style: none;
    background: color-mix(in oklab, currentColor 5%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.5em;
    margin-block-start: 0.25em;
  }

  button {
    padding: 0.4em 0.75em;
    font: inherit;
    font-weight: 500;
    color: var(--color-text-body, CanvasText);
    background: var(--color-background-menu, Canvas);
    border: 1px solid color-mix(in oklab, currentColor 16%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--editing, Highlight);
      outline-offset: 2px;
    }
  }

  @media (hover: hover) {
    button:hover {
      background: color-mix(in oklab, currentColor 5%, transparent);
    }
  }

  .primary {
    color: var(--color-background-body, Canvas);
    background: var(--color-link-body, LinkText);
    border-color: var(--color-link-body, LinkText);
  }

  .primary:hover {
    background: color-mix(in oklab, var(--color-link-body, LinkText) 85%, CanvasText);
  }

  .primary.danger {
    background: var(--color-icon-alert-danger, #c4554d);
    border-color: var(--color-icon-alert-danger, #c4554d);
  }

  .danger-text {
    margin-inline-end: auto;
    color: var(--color-icon-alert-danger, #c4554d);
  }

  /* A board's position property: a radio for each, and a new one's name. */
  .positions {
    display: grid;
    gap: 0.4em;
    margin: 0;
    padding: 0;
    border: 0;

    & legend {
      margin-block-end: 0.4em;
      padding: 0;
      font-weight: 600;
    }
  }

  /* A choice of a few: native radios, so the arrow keys move between
     them, drawn as a segmented control. The chosen one has a border, as
     well as its fill. */
  .segmented {
    display: inline-flex;
    justify-self: start;
    padding: 0.2em;
    background: color-mix(in oklab, currentColor 6%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);

    & label {
      position: relative;
      display: block;
      padding: 0.3em 0.9em;
      color: inherit;
      border: 1px solid transparent;
      border-radius: var(--borderradius-tight, 0.25em);
      cursor: pointer;
    }

    & input {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }

    & label:has(>input:checked) {
      background: var(--color-background-menu, Canvas);
      border-color: color-mix(in oklab, currentColor 20%, transparent);
    }

    & label:has(>input:focus-visible) {
      outline: 2px solid var(--editing, Highlight);
    }
  }

  .vowel-toast {
    position: fixed;
    inset: auto 0.75em 1.25em auto;
    margin: 0;
    gap: 0.75em;
    align-items: center;
    max-inline-size: min(35em, 90vw);
    padding: 0.6em 0.6em 0.6em 0.9em;
    border: 0;
    font: inherit;
    color: #fff;
    background: #2f3437;
    border-radius: var(--borderradius-tight, 0.25em);
    /* The surfaces' soft shadow (chrome.js). */
    box-shadow: 0 0 0.4em -0.3em var(--color-primary-02, #454545), 0 -0.1em 0.9em -0.7em var(--color-primary-02, #454545);

    &:popover-open {
      display: flex;
    }
  }

  .vowel-toast.error {
    background: #b4423c;
  }

  .vowel-toast.warning {
    background: #8c6a12;
  }

  .vowel-toast button {
    padding: 0.25em 0.6em;
    color: #fff;
    background: rgb(255 255 255 / 0.15);
    border: 0;
  }

  .vowel-toast .dismiss {
    display: flex;
    padding: 0.3em;
    background: none;
  }
</style>
