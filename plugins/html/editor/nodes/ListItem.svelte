<script>
  import { getContext } from "svelte"
  import { Node, TextProperty } from "svedit"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const list = $derived(svedit.session.get(path.slice(0, -2)))
  const index = $derived(path.at(-1))
  const indent = $derived(node.indent ?? 0)

  // The item's number among the items at its depth since the last
  // shallower one, as nested <ol>s would count.
  const number = $derived.by(() => {
    if (!list?.ordered) return undefined
    const items = list.items.nodes.slice(0, index).map(id => svedit.session.get(id))
    const count = items.reduceRight((state, item) => {
      if (state.done) return state
      if ((item.indent ?? 0) < indent) return { ...state, done: true }
      return (item.indent ?? 0) === indent ? { ...state, count: state.count + 1 } : state
    }, { count: 0, done: false }).count
    return (indent === 0 ? (list.start ?? 1) : 1) + count
  })
  const markers = ["disc", "circle", "square"]
  const numbers = ["decimal", "lower-alpha", "lower-roman"]
  const style = $derived(`margin-inline-start: ${indent * 1.6}em; list-style-type: ${(list?.ordered ? numbers : markers)[indent % 3]};`)
</script>

<Node {path} tag="li" {style} value={number}>
  <TextProperty tag="span" path={[...path, "content"]} placeholder="List" />
</Node>
