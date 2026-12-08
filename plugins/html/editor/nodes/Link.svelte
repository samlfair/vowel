<script>
  import { getContext } from "svelte"

  const svedit = getContext("svedit")
  let { path, content } = $props()
  const node = $derived(svedit.session.get(path))
</script>

<!-- A span while editing: an <a> inside contenteditable misbehaves
     (Svedit's README). Clicking it opens the link popover. -->
{#if svedit.editable}
  <span class="vowel-link" data-node-id={node.id} data-href={node.href} title={node.href}>{content}</span>
{:else}
  <a id={node.id} data-node-id={node.id} href={node.href}>{content}</a>
{/if}
