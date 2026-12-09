<script>
  import { getContext } from "svelte"
  import { Node, NodeArrayProperty } from "svedit"
  import { alertLabel } from "../directives.js"
  import BlockBar from "../BlockBar.svelte"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const variant = $derived(node.variant || "note")
  // GFM's five and the two the default theme colors; any word is a type.
  const TYPES = ["note", "tip", "important", "warning", "caution", "success", "danger"]

  function set(key, value) {
    const tr = svedit.session.tr
    tr.set([...path, key], value)
    svedit.session.apply(tr)
  }

  function setVariant(event) {
    const value = event.currentTarget.value.trim().toLowerCase().replace(/[^\w-]/g, "")
    if (value && /^[a-z]/.test(value) && value !== variant) set("variant", value)
    else event.currentTarget.value = variant
  }

  function setTitle(event) {
    const value = event.currentTarget.value.replace(/\s+/g, " ").trim()
    if (value !== node.title.content) set("title", { ...node.title, content: value, marks: [] })
  }

  /** Enter in an option is done with it. */
  function commit(event) {
    if (event.key !== "Enter" || event.isComposing) return
    event.preventDefault()
    event.currentTarget.blur()
  }
</script>

<!-- The html plugin's alert: the title is its heading, the type's name
     when it has none. Both are set in the alert's bar. -->
<Node {path} tag="aside" class="alert {variant}">
  <BlockBar {path} label="Alert">
    <label>Type <input class="vowel-field" type="text" list="vowel-alert-types-{node.id}" value={variant} size="9" onchange={setVariant} onkeydown={commit} /></label>
    <label>Title <input class="vowel-field" type="text" value={node.title.content} placeholder={alertLabel(variant)} size="18" onchange={setTitle} onkeydown={commit} /></label>
    <datalist id="vowel-alert-types-{node.id}">{#each TYPES as type}<option value={type}></option>{/each}</datalist>
  </BlockBar>
  <h2 contenteditable="false">{node.title.content || alertLabel(variant)}</h2>
  <NodeArrayProperty path={[...path, "body"]} />
</Node>
