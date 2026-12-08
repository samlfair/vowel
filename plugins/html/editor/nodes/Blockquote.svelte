<script>
  import { Node, NodeArrayProperty } from "svedit"

  let { path } = $props()
</script>

<Node {path} tag="blockquote">
  <NodeArrayProperty path={[...path, "body"]} />
</Node>
