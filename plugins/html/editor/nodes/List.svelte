<script>
  import { getContext } from "svelte"
  import { Node, NodeArrayProperty } from "svedit"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const tag = $derived(node.ordered ? "ol" : "ul")
  const tasks = $derived(node.items.nodes.some(id => svedit.session.get(id)?.task))
</script>

<!-- Items are flat, each with a depth (indent); ListItem draws the
     nesting. -->
<Node {path} {tag} class={tasks ? "contains-task-list" : ""}>
  <NodeArrayProperty class="vowel-list" path={[...path, "items"]} />
</Node>
