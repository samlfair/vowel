<script>
  import { getContext } from "svelte"
  import { Node, NodeArrayProperty } from "svedit"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const tag = $derived(node.ordered ? "ol" : "ul")
</script>

<!-- Items are flat, each with a depth (indent); ListItem draws the
     nesting. -->
<Node {path} {tag}>
  <NodeArrayProperty class="vowel-list" path={[...path, "items"]} />
</Node>
