<script>
  import { getContext } from "svelte"
  import { Node, CustomProperty } from "svedit"
  import { rendered } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const html = $derived(rendered.get(node.id))

  // Edited as markdown in a dialog: a textarea inside the editable
  // canvas would have its keys taken by the editor.
  function edit(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent("vowel-edit-raw", { detail: { path } }))
  }
</script>

<!-- Shown as the page renders it, or as its markdown until the build
     has rendered it; edited as markdown. -->
<Node {path}>
  <CustomProperty path={[...path, "markdown"]}>
    <div contenteditable="false" class="vowel-raw" data-vowel-raw>
      {#if html}
        <div class="vowel-raw-rendered">{@html html}</div>
      {:else}
        <pre class="vowel-raw-source">{node.markdown || "Empty markdown block"}</pre>
      {/if}
      <button type="button" class="vowel-raw-edit" onmousedown={(event) => event.preventDefault()} onclick={edit}>Edit markdown</button>
    </div>
  </CustomProperty>
</Node>
