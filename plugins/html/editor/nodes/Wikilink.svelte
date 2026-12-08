<script>
  import { getContext } from "svelte"
  import { hrefOfNote } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path, content } = $props()
  const node = $derived(svedit.session.get(path))
  const href = $derived(hrefOfNote(node.target))
</script>

<!-- `[[target]]`, showing its words. ⌘ or Ctrl and a click goes to the
     page, or offers to make it when there is none yet. -->
<span
  class="vowel-wikilink"
  class:unresolved={!href}
  data-node-id={node.id}
  data-target={node.target}
  data-href={href}
  title={href ? `${node.target} · ⌘-click to open` : `${node.target} doesn't exist yet · ⌘-click to create it`}
>{content}</span>
