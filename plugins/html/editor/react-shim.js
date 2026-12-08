// Radix's icons are React components (@radix-ui/react-icons), each a
// forwardRef around createElement("svg", …, createElement("path", …)).
// The editor is Svelte, so rollup.config.js resolves "react" to this
// file, and an icon's render() makes a tree that icons.js writes as
// SVG markup. Nothing else is imported from React.

export function forwardRef(render) {
  return { render }
}

export function createElement(tag, props, ...children) {
  return { tag, props: props ?? {}, children }
}
