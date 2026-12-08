<script>
  import { getContext } from "svelte"
  import { Node, TextProperty } from "svedit"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))

  function language(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent("vowel-edit-language", { detail: { path } }))
  }
</script>

<Node {path}>
  <div class="vowel-code">
    <div class="vowel-code-bar" contenteditable="false">
      <button type="button" onmousedown={language}>{node.language || "Plain text"}</button>
    </div>
    <TextProperty tag="pre" class={node.language ? `language-${node.language}` : ""} path={[...path, "code"]} placeholder="Code" />
  </div>
</Node>
