<script>
  import { getContext } from "svelte"

  const svedit = getContext("svedit")

  let { path, content } = $props()

  // The path ends at the mark's node_id, so this is the id; the node
  // where Svedit resolves it.
  const value = $derived(svedit.session.get(path))
  const id = $derived(typeof value === "string" ? value : value?.id)
</script>

<mark id={id} data-node-id={id}>{content}</mark>
