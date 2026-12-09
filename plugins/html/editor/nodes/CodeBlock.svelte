<script>
  import { getContext } from "svelte"
  import { Node, TextProperty } from "svedit"
  import BlockBar from "../BlockBar.svelte"
  import { rendered } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const languageClass = $derived(node.language ? `language-${node.language}` : "")
  // A mermaid block's diagram, as the page last built it (app.svelte.js):
  // under its code while editing, in its place while reading.
  const diagram = $derived(node.language === "mermaid" ? rendered.get(node.id) : null)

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
  <Node {path} tag="figure" class="diagram vowel-diagram"><BlockBar {path} label="Diagram"><label>Language <input class="vowel-field" type="text" value={node.language} placeholder="Plain text" size="10" spellcheck="false" onchange={setLanguage} onkeydown={commit} /></label></BlockBar><pre class={languageClass}><TextProperty tag="code" class={languageClass} path={[...path, "code"]} placeholder="Diagram" /></pre>{#if diagram}<div class="vowel-diagram-drawn" contenteditable="false">{@html diagram}</div>{/if}</Node>
{:else}
  <Node {path} tag="pre" class={languageClass}><BlockBar {path} label="Code"><label>Language <input class="vowel-field" type="text" value={node.language} placeholder="Plain text" size="10" spellcheck="false" onchange={setLanguage} onkeydown={commit} /></label></BlockBar><TextProperty tag="code" class={languageClass} path={[...path, "code"]} placeholder="Code" /></Node>
{/if}

<style>
  /* Reading, a diagram is only its drawing, as on the page. */
  :global(html[data-vowel-mode=read] .vowel-diagram:has(.vowel-diagram-drawn) > pre) {
    display: none;
  }

  .vowel-diagram-drawn {
    margin-block-start: 1lh;
    user-select: none;
  }
</style>
