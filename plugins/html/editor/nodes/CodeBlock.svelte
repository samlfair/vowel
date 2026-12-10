<script>
  import { getContext, tick } from "svelte"
  import { Node, TextProperty } from "svedit"
  import BlockBar from "../BlockBar.svelte"
  import { ICONS } from "../icons.js"
  import { rendered } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const languageClass = $derived(node.language ? `language-${node.language}` : "")
  // A mermaid block's diagram, as the page last built it (app.svelte.js),
  // its title and its drawing. The block shows the diagram, and its code
  // under "Edit code", or always when the build couldn't draw it.
  const diagram = $derived(node.language === "mermaid" ? rendered.get(node.id) : null)
  let editingCode = $state(false)
  const codePath = $derived([...path, "code"])
  // The caret in the code (an undo can put it there) shows the code too.
  const caretInCode = $derived.by(() => {
    const selection = svedit.session.selection
    return selection?.type === "text" && codePath.every((step, index) => selection.path?.[index] === step)
  })
  const showCode = $derived(!diagram || editingCode || caretInCode)

  /**
   * Shows the code with the caret at its end, once it is on the page,
   * or hides it again.
   */
  async function toggleCode() {
    editingCode = !showCode
    if (!editingCode) return
    await tick()
    document.querySelector("main .svedit-canvas")?.focus()
    const end = node.code.content.length
    const tr = svedit.session.tr
    tr.set_selection({ type: "text", path: codePath, anchor_offset: end, focus_offset: end })
    svedit.session.apply(tr)
  }

  function setLanguage(event) {
    const value = event.currentTarget.value.trim().toLowerCase()
    if (value === node.language) return
    const tr = svedit.session.tr
    tr.set([...path, "language"], value)
    svedit.session.apply(tr)
  }

  /** Enter in the language's field is done with it. */
  function commit(event) {
    if (event.key !== "Enter" || event.isComposing) return
    event.preventDefault()
    event.currentTarget.blur()
  }
</script>

<!-- The block is the <pre> and its text the <code>, as the page has
     them. Written without whitespace between the tags, which a <pre>
     would show. -->
{#if node.language === "mermaid"}
  <Node {path} tag="figure" class="diagram vowel-diagram"><BlockBar {path} label="Diagram">{#if diagram}<button type="button" class="vowel-button" aria-pressed={showCode} onmousedown={(event) => event.preventDefault()} onclick={toggleCode}>{@html ICONS.code}Edit code</button>{/if}<label>Language <input class="vowel-field" type="text" value={node.language} placeholder="Plain text" size="10" spellcheck="false" onchange={setLanguage} onkeydown={commit} /></label></BlockBar>{#if diagram}<div class="vowel-diagram-drawn" contenteditable="false">{@html diagram}</div>{/if}<pre class={languageClass} hidden={!showCode}><TextProperty tag="code" class={languageClass} path={codePath} placeholder="Diagram" /></pre></Node>
{:else}
  <Node {path} tag="pre" class={languageClass}><BlockBar {path} label="Code"><label>Language <input class="vowel-field" type="text" value={node.language} placeholder="Plain text" size="10" spellcheck="false" onchange={setLanguage} onkeydown={commit} /></label></BlockBar><TextProperty tag="code" class={languageClass} path={[...path, "code"]} placeholder="Code" /></Node>
{/if}

<style>
  /* Reading, a diagram is only its drawing, as on the page. */
  :global(html[data-vowel-mode=read] .vowel-diagram:has(.vowel-diagram-drawn) > pre) {
    display: none;
  }

  /* The drawing is the build's figure's content, its title and its
     svg, laid out as the figure lays them out. */
  .vowel-diagram-drawn {
    display: contents;
    user-select: none;
  }

  /* The code is the content's width, under the drawing, as a code
     block is, not centered with the drawing. */
  :global(.vowel-diagram > pre) {
    align-self: stretch;
    margin-block-start: 1lh;

    &[hidden] {
      display: none;
    }
  }
</style>
