<script>
  import { getContext } from "svelte"
  import { Node, CustomProperty } from "svedit"
  import { rendered } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const html = $derived(rendered.get(node.id))

  function edit(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent("vowel-edit-image", { detail: { path } }))
  }
</script>

<!-- The page's own <picture> when the build has made one, else the
     file as written (or the upload, before the build has seen it). -->
<Node {path}>
  <CustomProperty path={[...path, "url"]}>
    <figure contenteditable="false" class="vowel-image" data-vowel-raw>
      {#if html}
        {@html html}
      {:else if node.url}
        <img src={node.url} alt={node.alt} />
        {#if node.caption}<figcaption>{node.caption}</figcaption>{/if}
      {:else}
        <div class="vowel-image-empty">Add an image</div>
      {/if}
      <button type="button" class="vowel-raw-edit" onmousedown={(event) => event.preventDefault()} onclick={edit}>Edit image</button>
    </figure>
  </CustomProperty>
</Node>
