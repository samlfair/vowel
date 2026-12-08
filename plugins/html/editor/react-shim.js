// The editor's icon libraries are React components: Radix's
// (@radix-ui/react-icons), each a forwardRef around createElement(), and
// Eyecons (eyecons-library), each a function calling jsx(). The editor
// is Svelte, so rollup.config.js resolves "react" and
// "react/jsx-runtime" to this file, and an icon makes a tree that
// icons.js writes as SVG markup. Nothing else is imported from React.

export function forwardRef(render) {
  return { render }
}

export function createElement(tag, props, ...children) {
  return { tag, props: props ?? {}, children }
}

/** The automatic runtime's form: children are a prop. */
export function jsx(tag, { children, ...props } = {}) {
  return { tag, props, children: children ?? [] }
}

export const jsxs = jsx
