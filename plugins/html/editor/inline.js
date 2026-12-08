// Inline markdown as HTML, for showing a table cell that isn't being
// edited: marks, links, wikilinks and hashtags, the way the page shows
// them. Display only; the cell's markdown is what is saved.

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }

/** @param {string} text */
function escape(text) {
  return text.replace(/[&<>"]/g, character => ESCAPES[character])
}

// Applied in order, after code spans are set aside (inlineHTML).
const RULES = [
  [/(?<!!)\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => `<span class="vowel-wikilink">${label ?? target}</span>`],
  [/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text) => `<span class="vowel-link">${text}</span>`],
  [/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, (_, __, text) => `<strong>${text}</strong>`],
  [/(?<![*_\w])([*_])(?=\S)(.+?)(?<=\S)\1(?![*_\w])/g, (_, __, text) => `<em>${text}</em>`],
  [/~~(?=\S)(.+?)(?<=\S)~~/g, (_, text) => `<del>${text}</del>`],
  [/==(?=\S)(.+?)(?<=\S)==/g, (_, text) => `<mark>${text}</mark>`],
  [/(^|\s)(#[\w\-/]*\w)/g, (_, space, tag) => `${space}<span class="vowel-hashtag">${tag}</span>`],
  [/\\([\\`*_{}[\]()#+\-.!|~=])/g, (_, character) => character]
]

/**
 * @param {string} markdown - one line
 * @returns {string} HTML
 */
export function inlineHTML(markdown) {
  const codes = []
  // Code spans are set aside so the other rules can't reach into them.
  const shielded = escape(markdown ?? "").replace(/`([^`]+)`/g, (_, code) => {
    codes.push(code)
    return `\u0000${codes.length - 1}\u0000`
  })
  const html = RULES.reduce((text, [pattern, replace]) => text.replace(pattern, replace), shielded)
  return html.replace(/\u0000(\d+)\u0000/g, (_, index) => `<code>${codes[Number(index)]}</code>`)
}
