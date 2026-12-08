<script>
	import { Node, NodeArrayProperty } from 'svedit';
	let { path } = $props();
</script>

<!-- The page's blocks are section#content's children, as they are on
     the built page, so the theme's and the author's rules for the
     content apply while editing. -->
<Node {path}>
	<NodeArrayProperty tag="section" id="content" class="body-node-array" path={[...path, 'body']} />
</Node>
