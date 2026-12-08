<script>
  import { getContext } from "svelte"
  import { Node, NodeArrayProperty, TextProperty } from "svedit"
  import { alertLabel } from "../directives.js"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const variant = $derived(node.variant || "note")
</script>

<!-- The html plugin's alert: the title is its heading, the type's name
     when it has none. -->
<Node {path}>
  <aside class="alert {variant}">
    <TextProperty tag="h2" path={[...path, "title"]} placeholder={alertLabel(variant)} />
    <NodeArrayProperty path={[...path, "body"]} />
  </aside>
</Node>
