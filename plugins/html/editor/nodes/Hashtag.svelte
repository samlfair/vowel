<script>
  import { getContext } from "svelte"
  import { hrefOfTag } from "../store.svelte.js"

  const svedit = getContext("svedit")
  let { path, content } = $props()
  const node = $derived(svedit.session.get(path))
</script>

<!-- `#tag`, linked to its tag page. ⌘ or Ctrl and a click goes there. -->
<span class="vowel-hashtag" data-node-id={node.id} data-href={hrefOfTag(content)} title="⌘-click to open the tag's page">{content}</span>
