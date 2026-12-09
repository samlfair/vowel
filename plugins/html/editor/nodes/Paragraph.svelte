<script>
  import { Node, TextProperty } from "svedit"
  let { path } = $props()
</script>

<!-- The block is the <p>, as the page's is; its text is a span. -->
<Node {path} tag="p">
  <TextProperty tag="span" path={[...path, "content"]} placeholder="Write, or press ⌘/ for blocks" />
</Node>
