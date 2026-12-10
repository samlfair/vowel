<script>
  import { getContext, tick, untrack } from "svelte"
  import { Node, CustomProperty } from "svedit"
  import { inlineHTML } from "../inline.js"

  // A table, edited in place: each cell is its markdown while the caret
  // is in it, and rendered otherwise. Tab and Enter move between cells,
  // and run past the end into a new row. The cells are an island in the
  // editor: their keys and input never reach Svedit, which owns
  // everything else on the page.
  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const rows = $derived(Math.ceil(node.cells.length / node.columns))

  let editing = $state(null)
  let figure = $state(null)

  /** Commits new cells (and columns and alignments) as one change. */
  function commit(cells, columns = node.columns, align = node.align) {
    const tr = svedit.session.tr
    tr.set([...path, "cells"], cells)
    if (columns !== node.columns) tr.set([...path, "columns"], columns)
    if (align !== node.align) tr.set([...path, "align"], align)
    svedit.session.apply(tr)
  }

  async function focusCell(index, atEnd = true) {
    editing = index
    await tick()
    const cell = figure?.querySelector(`[data-cell="${index}"]`)
    if (!cell) return
    cell.focus()
    const range = document.createRange()
    range.selectNodeContents(cell)
    range.collapse(!atEnd)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
  }

  /** The cell's text, set once when it opens, so typing is never re-rendered under the caret. */
  function cellText(element, index) {
    element.textContent = untrack(() => node.cells[index] ?? "")
  }

  function oninput(event, index) {
    const value = event.currentTarget.textContent.replace(/\n/g, " ")
    commit(node.cells.map((cell, at) => at === index ? value : cell))
  }

  const addRow = (after) => {
    const cells = [...node.cells]
    cells.splice((after + 1) * node.columns, 0, ...Array(node.columns).fill(""))
    commit(cells)
  }
  const removeRow = (row) => {
    if (rows <= 1) return
    const cells = [...node.cells]
    cells.splice(row * node.columns, node.columns)
    commit(cells)
  }
  const addColumn = (after) => {
    const columns = node.columns + 1
    const cells = Array.from({ length: rows }, (_, row) => {
      const values = node.cells.slice(row * node.columns, (row + 1) * node.columns)
      values.splice(after + 1, 0, "")
      return values
    }).flat()
    const align = [...node.align]
    align.splice(after + 1, 0, "")
    commit(cells, columns, align)
  }
  const removeColumn = (column) => {
    if (node.columns <= 1) return
    const cells = node.cells.filter((_, index) => index % node.columns !== column)
    commit(cells, node.columns - 1, node.align.filter((_, index) => index !== column))
  }
  const alignColumn = (column, value) => commit(node.cells, node.columns, node.align.map((current, index) => index === column ? value : current))

  async function onkeydown(event, index) {
    const last = node.cells.length - 1
    if (event.key === "Tab") {
      event.preventDefault()
      if (event.shiftKey) return index > 0 && focusCell(index - 1)
      if (index === last) {
        addRow(rows - 1)
        await tick()
      }
      return focusCell(index + 1, false)
    }
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault()
      const below = index + node.columns
      if (below > last) {
        addRow(rows - 1)
        await tick()
      }
      return focusCell(below)
    }
    if (event.key === "Escape") {
      event.preventDefault()
      editing = null
      event.currentTarget.blur()
    }
  }

  // Everything that happens in the table stays in it: Svedit listens
  // for keys, input, clipboard and pointer events on the canvas and the
  // window, and would take them for its own selection. Svelte delegates
  // most events to the root it is mounted on, Svedit's handlers among
  // them, so those are stopped by a Svelte handler on the table, after
  // the cells' own; the rest (the clipboard, drops, composition) Svelte
  // doesn't delegate, and are stopped where they pass the table.
  const stop = (event) => event.stopPropagation()

  function isolate(element) {
    const types = ["paste", "copy", "cut", "keypress", "compositionstart", "compositionend", "drop", "dragover"]
    for (const type of types) element.addEventListener(type, stop)
    return () => types.forEach(type => element.removeEventListener(type, stop))
  }

  const column = $derived(editing === null ? null : editing % node.columns)
  const row = $derived(editing === null ? null : Math.floor(editing / node.columns))
</script>

<Node {path}>
  <CustomProperty path={[...path, "cells"]}>
    <figure
      class="table vowel-table"
      contenteditable="false"
      bind:this={figure}
      {@attach isolate}
      onkeydown={stop}
      onkeyup={stop}
      onbeforeinput={stop}
      oninput={stop}
      onmousedown={stop}
      onpointerdown={stop}
      onclick={stop}
    >
      {#if editing !== null}
        <div class="vowel-table-tools vowel-menu" role="toolbar" aria-label="Table">
          <span class="group">Row
            <button type="button" title="Insert a row above" onmousedown={(event) => event.preventDefault()} onclick={() => { addRow(row - 1) }}>↑＋</button>
            <button type="button" title="Insert a row below" onmousedown={(event) => event.preventDefault()} onclick={() => { addRow(row) }}>↓＋</button>
            <button type="button" title="Delete this row" disabled={rows <= 1} onmousedown={(event) => event.preventDefault()} onclick={() => { removeRow(row); editing = null }}>✕</button>
          </span>
          <span class="group">Column
            <button type="button" title="Insert a column to the left" onmousedown={(event) => event.preventDefault()} onclick={() => { addColumn(column - 1) }}>←＋</button>
            <button type="button" title="Insert a column to the right" onmousedown={(event) => event.preventDefault()} onclick={() => { addColumn(column) }}>→＋</button>
            <button type="button" title="Delete this column" disabled={node.columns <= 1} onmousedown={(event) => event.preventDefault()} onclick={() => { removeColumn(column); editing = null }}>✕</button>
          </span>
          <span class="group">
            {#each [["", "Default"], ["left", "Left"], ["center", "Center"], ["right", "Right"]] as [value, label]}
              <button type="button" class:on={(node.align[column] ?? "") === value} title="Align {label.toLowerCase()}" onmousedown={(event) => event.preventDefault()} onclick={() => { alignColumn(column, value) }}>{label}</button>
            {/each}
          </span>
        </div>
      {/if}
      <table>
        {#each Array.from({ length: rows }, (_, index) => index) as rowIndex (rowIndex)}
          <tr>
            {#each Array.from({ length: node.columns }, (_, index) => rowIndex * node.columns + index) as index (index)}
              {@const Cell = rowIndex === 0 ? "th" : "td"}
              <svelte:element this={Cell} style:text-align={node.align[index % node.columns] || null}>
                {#if editing === index}
                  <div
                    class="cell"
                    data-cell={index}
                    contenteditable="plaintext-only"
                    role="textbox"
                    tabindex="0"
                    {@attach (element) => cellText(element, index)}
                    oninput={(event) => oninput(event, index)}
                    onkeydown={(event) => onkeydown(event, index)}
                    onblur={() => { if (editing === index) editing = null }}
                  ></div>
                {:else}
                  <div class="cell" role="button" tabindex="-1" data-placeholder={rowIndex === 0 ? "Heading" : ""} onmousedown={(event) => event.preventDefault()} onclick={() => { focusCell(index) }}>{@html inlineHTML(node.cells[index])}</div>
                {/if}
              </svelte:element>
            {/each}
          </tr>
        {/each}
      </table>
      <button type="button" class="add-row" title="Add a row" onmousedown={(event) => event.preventDefault()} onclick={() => { const first = node.cells.length; addRow(rows - 1); focusCell(first, false) }}>＋ Row</button>
      <button type="button" class="add-column" title="Add a column" onmousedown={(event) => event.preventDefault()} onclick={() => { addColumn(node.columns - 1) }}>＋</button>
    </figure>
  </CustomProperty>
</Node>

<style>
  .vowel-table {
    position: relative;
    z-index: 2;
    margin: 0;
    padding-inline-end: 28px;
    padding-block-end: 28px;
  }

  table {
    inline-size: 100%;
  }

  th,
  td {
    padding: 0;
    vertical-align: top;
  }

  .cell {
    min-block-size: 1.6em;
    padding: 0.35em 0.5em;
    outline: none;
    cursor: text;
    white-space: pre-wrap;
  }

  .cell[contenteditable] {
    font-family: var(--fontfamily-monospace, ui-monospace, monospace);
    font-size: 0.9em;
    box-shadow: inset 0 0 0 2px rgb(35 131 226 / 0.6);
    border-radius: 2px;
  }

  .cell:empty::before {
    content: attr(data-placeholder);
    opacity: 0.35;
  }

  .add-row,
  .add-column {
    position: absolute;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 4px;
    font: inherit;
    opacity: 0;
    cursor: pointer;
  }

  .add-row {
    inset-inline: 0 28px;
    inset-block-end: 2px;
    block-size: 26px;
  }

  .add-column {
    inset-block: 0 28px;
    inset-inline-end: 2px;
    inline-size: 26px;
  }

  .vowel-table:hover .add-row,
  .vowel-table:hover .add-column {
    opacity: 0.45;
    background: color-mix(in oklab, currentColor 6%, transparent);
  }

  .add-row:hover,
  .add-column:hover {
    opacity: 1 !important;
  }

  .vowel-table-tools {
    position: absolute;
    inset-block-end: calc(100% + 6px);
    inset-inline-start: 0;
    display: flex;
    gap: 1ch;
    padding: 0.5em 1ch;
    white-space: nowrap;
  }

  .group {
    display: flex;
    gap: 2px;
    align-items: center;
    color: color-mix(in oklab, currentColor 60%, transparent);
  }

  .group + .group {
    padding-inline-start: 10px;
    border-inline-start: 1px solid color-mix(in oklab, currentColor 12%, transparent);
  }

  .vowel-table-tools button {
    padding: 4px 8px;
    color: var(--color-text-body, CanvasText);
    background: none;
    border: 0;
    border-radius: 4px;
    font: inherit;
    cursor: pointer;
  }

  .vowel-table-tools button:hover:not(:disabled),
  .vowel-table-tools button.on {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  .vowel-table-tools button:disabled {
    opacity: 0.35;
  }
</style>
