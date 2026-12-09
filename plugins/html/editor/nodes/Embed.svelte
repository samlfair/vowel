<script>
  import { getContext, untrack } from "svelte"
  import { Node, CustomProperty } from "svedit"
  import { rendered, toast } from "../store.svelte.js"
  import { embedKind } from "../model.js"
  import { VIEWS, readListing, writeListing } from "../embeds.js"
  import { command } from "../socket.js"
  import { app, save } from "../app.svelte.js"
  import { DEFAULT_COLUMN } from "../directives.js"
  import { ask } from "../store.svelte.js"
  import { currentFolder } from "../pages.js"
  import { ICONS } from "../icons.js"
  import BlockBar from "../BlockBar.svelte"

  // A listing, a card or a link preview: one line of markdown that the
  // page renders as something else. Shown as the page renders it, with
  // a bar to change it: a listing's view, or its settings in a dialog.
  // A board (a kanban listing) takes its cards being dragged between
  // columns, which sets its column's property on the card's page.
  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const kind = $derived(embedKind(node.value))
  const listing = $derived(kind === "listing" ? readListing(node.value) : null)
  // What the page last rendered for it; stale while an edit is built.
  const html = $derived(rendered.get(node.id))
  // The line the rendering is of: the one the page had when it last
  // rendered. Until an edit is built, the old rendering shows, faded.
  let renderedFor = $state(untrack(() => node.value))
  const stale = $derived(Boolean(html) && renderedFor !== node.value)

  $effect(() => {
    html
    renderedFor = untrack(() => svedit.session.get(path)?.value ?? null)
  })

  const LABELS = { listing: "Page list", card: "Card", preview: "Link preview" }

  function setValue(value) {
    if (!value || value === node.value) return
    const tr = svedit.session.tr
    tr.set([...path, "value"], value)
    svedit.session.apply(tr)
  }

  /** Enter in the link's field is done with it. */
  function commit(event) {
    if (event.key !== "Enter" || event.isComposing) return
    event.preventDefault()
    event.currentTarget.blur()
  }

  function configure(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent("vowel-edit-embed", { detail: { path } }))
  }

  function view(event, id) {
    event.preventDefault()
    setValue(writeListing({ ...listing, view: id }))
  }

  // Dragging a card between a board's columns, or up and down one.
  const drag = { card: null, from: undefined, index: -1 }

  const cardURL = (card) => card.querySelector("h1 a[href], a[href]")?.getAttribute("href")

  /** The column's cards, without the one being dragged. */
  const othersIn = (column) => [...column.querySelectorAll(":scope > ul > li")].filter(card => card !== drag.card)

  /** Where a drop at this height goes among the column's other cards. */
  function dropIndex(column, y) {
    return othersIn(column).filter(card => {
      const rect = card.getBoundingClientRect()
      return rect.top + rect.height / 2 < y
    }).length
  }

  /**
   * A card moved up or down (per Sam, Dec 9): its column is renumbered
   * in a property of each page, which the listing names
   * (`?position=rank`). The first time, a dialog says so and asks which
   * property, one of the pages' numbered ones or a new one; the listing
   * keeps the answer.
   */
  async function reorder(column) {
    const urls = [...column.querySelectorAll(":scope > ul > li")].map(cardURL)
    if (urls.some(url => !url)) return toast("A card's page has no url to find it by.", "warning")
    const named = listing?.position
    const key = named || await choosePosition(urls)
    if (!key) return false
    // Every page's value is checked first, so a listing never keeps a
    // property it couldn't use.
    const failed = (result) => {
      if (!result.error) return false
      toast(result.message, result.error === "not-numeric" ? "warning" : "error")
      return true
    }
    if (!named && failed(await command("editor-reorder", { key, urls, check: true }).catch(error => ({ error: "failed", message: error.message })))) return false
    // The listing is saved first, so the rebuild the pages' edits start
    // finds this page as it now is.
    if (!named) {
      setValue(writeListing({ ...listing, position: key }))
      await save()
    }
    const result = await command("editor-reorder", { key, urls }).catch(error => ({ error: "failed", message: error.message }))
    if (failed(result)) return false
    toast(result.written.length ? `Renumbered ${key} on ${result.written.length} ${result.written.length === 1 ? "page" : "pages"}.` : `The order of ${key} is unchanged.`)
    return true
  }

  async function choosePosition(urls) {
    const found = await command("editor-numbered", { urls }).catch(() => ({ keys: [] }))
    // Not a property Vowel reads (per Sam, Dec 9): `position` would
    // reorder the site's menus too.
    const keys = (found.keys ?? []).filter(key => !app.expected.includes(key))
    return ask({ kind: "position", keys, reserved: app.expected, count: urls.length })
  }

  function columnValue(column) {
    const data = column?.querySelector(":scope > p > data")
    return data?.hasAttribute("value") ? data.getAttribute("value") : null
  }

  /**
   * Where a listing's pages are, for a new one: a source path from the
   * page's folder (`./notes/*`) or the project's root (`~/notes/*`), or
   * a folder by its url (`/blog/*`).
   */
  function listingFolder(pages) {
    const folder = pages.replace(/\/\*\*?$/, "")
    if (folder.startsWith("/")) return { parentURL: folder || "/" }
    if (folder.startsWith("~/") || folder === "~") return { folder: folder.slice(2) }
    const parts = [...currentFolder().split("/").filter(Boolean), ...folder.split("/")]
    const resolved = parts.reduce((path, part) => part === ".." ? path.slice(0, -1) : part === "." || !part ? path : [...path, part], [])
    return { folder: resolved.join("/") }
  }

  /** The property a board's columns are. */
  const columnKey = $derived(listing?.column || DEFAULT_COLUMN)

  /**
   * Whether the columns are a property Vowel reads, as `status` is: a
   * card moved there would change what Vowel does with its page (out of
   * `published` is a draft, and gone), so the board doesn't set it.
   * Tags are the exception: a list of the author's words.
   */
  function reserved() {
    if (!app.expected.includes(columnKey) || columnKey === "tags") return false
    toast(`${columnKey} is Vowel's own property, so the board can't change it. Show another property in its columns, such as ${DEFAULT_COLUMN}.`, "warning")
    return true
  }

  /** "New" in a board's column: a page in the listing's folder, in that column. */
  async function newInColumn(column) {
    const value = columnValue(column)
    if (value !== null && reserved()) return
    const group = columnKey
    const title = await ask({ kind: "prompt", title: "New page", label: "Title", hint: value === null ? `A page in ${listing.pages}, with no ${group}.` : `A page in ${listing.pages}, with ${group}: ${value}.`, value: "" })
    if (!title?.trim()) return
    const properties = value === null ? undefined : { [group]: group === "tags" ? [value] : value }
    const result = await command("editor-create", { ...listingFolder(listing.pages), title: title.trim(), properties }).catch(error => ({ error: "failed", message: error.message }))
    if (result.error) return toast(result.message, "error")
    toast(`Created ${result.path}. Its card shows once the site has rebuilt.`)
  }

  function board(element) {
    const columns = () => [...element.querySelectorAll("ul.view_kanban > li")]
    const cards = () => element.querySelectorAll("ul.view_kanban > li > ul > li")

    // Each column ends with "New", added to the build's markup and kept
    // out of the cards.
    const addButtons = () => columns().forEach(column => {
      if (column.querySelector(":scope > .vowel-column-new")) return
      const button = document.createElement("button")
      button.type = "button"
      button.className = "vowel-column-new vowel-button vowel-grey"
      button.innerHTML = `${ICONS.plus}New`
      button.addEventListener("click", (event) => {
        event.preventDefault()
        event.stopPropagation()
        newInColumn(column)
      })
      column.append(button)
    })
    const prepare = () => {
      cards().forEach(card => { card.draggable = true })
      addButtons()
    }
    prepare()
    const observer = new MutationObserver(prepare)
    observer.observe(element, { childList: true, subtree: true })

    const ondragstart = (event) => {
      const card = event.target.closest?.("ul.view_kanban > li > ul > li")
      if (!card) return
      event.stopPropagation()
      drag.card = card
      drag.from = columnValue(card.closest("ul.view_kanban > li"))
      drag.index = [...card.parentNode.children].indexOf(card)
      event.dataTransfer.effectAllowed = "move"
      event.dataTransfer.setData("text/plain", card.querySelector("h1 a")?.textContent ?? "")
      card.classList.add("vowel-dragging")
    }
    const ondragover = (event) => {
      if (!drag.card) return
      const column = event.target.closest?.("ul.view_kanban > li")
      if (!column) return
      event.preventDefault()
      event.stopPropagation()
      columns().forEach(each => each.classList.toggle("vowel-drop", each === column))
    }
    const ondragend = () => {
      drag.card?.classList.remove("vowel-dragging")
      columns().forEach(each => each.classList.remove("vowel-drop"))
      drag.card = null
    }
    const ondrop = async (event) => {
      const card = drag.card
      const column = event.target.closest?.("ul.view_kanban > li")
      if (!card || !column) return
      event.preventDefault()
      event.stopPropagation()
      const from = drag.from
      const to = columnValue(column)
      const index = dropIndex(column, event.clientY)
      const moved = from !== to || index !== drag.index
      const before = othersIn(column)[index]
      ondragend()
      if (!moved) return
      const url = cardURL(card)
      if (!url) return toast("This card's page has no url to find it by.", "warning")
      // Moved now; the rebuild that follows shows it as the build has it.
      const list = column.querySelector(":scope > ul")
      const home = { parent: card.parentNode, next: card.nextSibling }
      if (before) before.before(card)
      else list?.append(card)
      if (from === to) {
        // Cancelled, the card goes back.
        if (await reorder(column) === false) home.parent.insertBefore(card, home.next)
        return
      }
      if (reserved()) return home.parent.insertBefore(card, home.next)
      if (listing?.position) await reorder(column)
      const group = columnKey
      const result = await command("editor-regroup", { url, key: group, from, to }).catch(error => ({ error: "failed", message: error.message }))
      if (result.error) toast(result.message, "error")
      else toast(to === null ? `Removed ${group} from ${result.path}.` : `Set ${group}: ${to} on ${result.path}.`)
    }

    const handlers = { dragstart: ondragstart, dragover: ondragover, dragend: ondragend, drop: ondrop }
    Object.entries(handlers).forEach(([type, handler]) => element.addEventListener(type, handler))
    return () => {
      observer.disconnect()
      Object.entries(handlers).forEach(([type, handler]) => element.removeEventListener(type, handler))
    }
  }
</script>

<Node {path}>
  <!-- Outside the property: Svedit positions it, and the bar anchors to
       the block, which can't be inside its own containing block. -->
  <BlockBar {path} label={LABELS[kind] ?? "Embed"}>
    <span class="kind">{LABELS[kind] ?? "Embed"}</span>
    {#if listing}
      <code title={node.value}>{node.value}</code>
      <span class="views" role="group" aria-label="View">
        {#each VIEWS as option}
          <button type="button" aria-pressed={listing.view === option.id} class:on={listing.view === option.id} onmousedown={(event) => event.preventDefault()} onclick={(event) => view(event, option.id)}>{option.label}</button>
        {/each}
      </span>
      <button type="button" class="settings" onmousedown={(event) => event.preventDefault()} onclick={configure}>Settings</button>
    {:else}
      <!-- A card's page or a preview's url, edited where it is. -->
      <input class="vowel-field" type="text" aria-label={kind === "preview" ? "Link" : "Page"} value={node.value} size="36" spellcheck="false" onchange={(event) => setValue(event.currentTarget.value.trim())} onkeydown={commit} />
    {/if}
  </BlockBar>
  <CustomProperty path={[...path, "value"]}>
    <div contenteditable="false" class="vowel-embed" class:stale data-vowel-raw>
      {#if html}
        <div class="rendered" {@attach board}>{@html html}</div>
      {:else}
        <p class="pending">{kind === "listing" ? "The page list appears once the page is built." : "The card appears once the page is built."}</p>
      {/if}
    </div>
  </CustomProperty>
</Node>

<style>
  .vowel-embed {
    position: relative;
    z-index: 2;
    border-radius: 6px;
    outline: 1px solid transparent;
    outline-offset: 6px;
    transition: outline-color 0.15s;
  }

  .vowel-embed:hover {
    outline-color: color-mix(in oklab, currentColor 12%, transparent);
  }

  .kind {
    flex: none;
    font-weight: 600;
    white-space: nowrap;
  }

  code {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .views {
    display: flex;
    padding: 3px;
    background: color-mix(in oklab, currentColor 6%, transparent);
    border-radius: 5px;
  }

  button {
    padding: 4px 10px;
    color: var(--color-text-body, CanvasText);
    background: none;
    border: 0;
    border-radius: 4px;
    font: inherit;
    cursor: pointer;
  }

  button:hover {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .views button.on {
    background: var(--color-background-menu, Canvas);
    box-shadow: 0 1px 2px rgb(15 15 15 / 0.15);
  }

  .stale .rendered {
    opacity: 0.45;
    transition: opacity 0.2s;
  }

  .pending {
    padding: 1em;
    font-size: 0.9em;
    opacity: 0.6;
    border: 1px dashed color-mix(in oklab, currentColor 25%, transparent);
    border-radius: 6px;
  }

  /* The theme styles a listing that is a direct child of the content
     (components.css), which an embed's isn't. */
  .rendered > :global(ul.listing) {
    display: flex;
    flex-direction: column;
    list-style: none;
    padding: 0;
  }

  .rendered > :global(ul.listing.view_kanban) {
    flex-direction: row;
  }

  .rendered :global(ul.view_kanban > li > ul > li[draggable="true"]) {
    cursor: grab;
  }

  .rendered :global(.vowel-dragging) {
    opacity: 0.4;
  }

  .rendered :global(ul.view_kanban > li.vowel-drop) {
    box-shadow: inset 0 0 0 2px rgb(35 131 226 / 0.5);
  }
</style>
