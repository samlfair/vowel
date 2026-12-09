<script>
  import { getContext } from "svelte"
  import { Node, TextProperty } from "svedit"

  const svedit = getContext("svedit")
  let { path } = $props()
  const node = $derived(svedit.session.get(path))
  const languageClass = $derived(node.language ? `language-${node.language}` : "")

  function language(event) {
    event.preventDefault()
    window.dispatchEvent(new CustomEvent("vowel-edit-language", { detail: { path } }))
  }
</script>

<!-- The block is the <pre> and its text the <code>, as the page has
     them. Written without whitespace between the tags, which a <pre>
     would show. -->
<Node {path} tag="pre" class={languageClass}><div class="vowel-code-bar" contenteditable="false"><button type="button" onmousedown={(event) => event.preventDefault()} onclick={language}>{node.language || "Plain text"}</button></div><TextProperty tag="code" class={languageClass} path={[...path, "code"]} placeholder="Code" /></Node>
