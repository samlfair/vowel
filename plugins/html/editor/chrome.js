// Styles the editor needs outside its own components: on the build's
// own elements (the title, the navs) and on menus several components
// share. Scoped to the editor's attributes, since this is injected into
// the author's page.

export default `
.vowel-menu {
  color: #37352f;
  background: #fff;
  border-radius: 6px;
  box-shadow: rgb(15 15 15 / 0.05) 0 0 0 1px, rgb(15 15 15 / 0.1) 0 3px 6px, rgb(15 15 15 / 0.2) 0 9px 24px;
  font: 14px/1.4 system-ui, sans-serif;
}

html[data-vowel-editing] main > :is([class*="fm_"]:not(h1), [itemprop]:not(h1, section, nav)),
html[data-vowel-editing] main > figure:has(> [itemprop=image]) {
  display: none;
}

html[data-vowel-editing] main > h1 {
  outline: none;
  cursor: text;
}

html[data-vowel-editing] main > h1:empty::before {
  content: attr(data-placeholder);
  opacity: 0.3;
}

.vowel-nav-tools {
  padding: 4px 0 8px;
}

.vowel-nav-tools button {
  inline-size: 100%;
  padding: 6px 10px;
  font: 500 14px/1.4 system-ui, sans-serif;
  text-align: start;
  color: inherit;
  background: none;
  border: 0;
  border-radius: 4px;
  opacity: 0.6;
  cursor: pointer;
}

.vowel-nav-tools button:hover {
  opacity: 1;
  background: color-mix(in oklab, currentColor 8%, transparent);
}

:is(#nav-global, #nav-local) li:has(> .vowel-nav-add) {
  position: relative;
}

.vowel-nav-add {
  position: absolute;
  inset-block-start: 0.15em;
  inset-inline-end: 0;
  display: grid;
  place-items: center;
  inline-size: 1.4em;
  block-size: 1.4em;
  padding: 0;
  font: 16px/1 system-ui, sans-serif;
  color: inherit;
  background: color-mix(in oklab, Canvas 85%, transparent);
  border: 0;
  border-radius: 4px;
  opacity: 0;
  cursor: pointer;
}

li:hover > .vowel-nav-add,
.vowel-nav-add:focus-visible {
  opacity: 0.6;
}

.vowel-nav-add:hover {
  opacity: 1 !important;
  background: color-mix(in oklab, currentColor 12%, Canvas);
}
`
