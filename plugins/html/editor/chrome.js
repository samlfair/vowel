// The editor's design system (DESIGN.md), and the styles it needs on the
// build's own elements (the title, the metadata, the navs). Injected
// into the author's page, so every rule is scoped to the editor's own
// classes or to html[data-vowel-editing].

export default `
/* Surfaces: menus, bars, dialogs. The theme's menu roles, else the
   page's own colors. */
.vowel-surface,
.vowel-menu {
  color: var(--color-text-body, CanvasText);
  background: var(--color-background-menu, Canvas);
  border: 1px solid var(--color-border-menu, color-mix(in oklab, currentColor 15%, transparent));
  border-radius: var(--borderradius-loose, 0.5em);
  box-shadow: 0 0.25em 1em color-mix(in oklab, CanvasText 12%, transparent);
  font: inherit;
  line-height: 1.4;
}

.vowel-menu {
  display: grid;
  padding: 0.25em;
}

/* The dock at the bottom right: the format bar, then the page menu. */
.vowel-dock {
  position: fixed;
  inset-block-end: 0.75em;
  inset-inline-end: 0.75em;
  z-index: 1500;
  display: flex;
  flex-wrap: wrap-reverse;
  justify-content: flex-end;
  gap: 0.5em;
  max-inline-size: calc(100vw - 1.5em);
}

/* Text: inherited. Set apart only by grey. */
.vowel-grey {
  color: color-mix(in oklab, currentColor 55%, transparent);
}

/* Buttons are quiet: no fill until hovered. */
.vowel-button {
  display: inline-flex;
  gap: 0.5em;
  align-items: center;
  padding: 0.35em 0.6em;
  font: inherit;
  text-align: start;
  color: inherit;
  background: none;
  border: 0;
  border-radius: var(--borderradius-tight, 0.25em);
  cursor: pointer;

  &:hover:not(:disabled) {
    background: color-mix(in oklab, currentColor 8%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -2px;
  }

  &:disabled {
    color: color-mix(in oklab, currentColor 35%, transparent);
    cursor: default;
  }

  &.primary {
    color: var(--color-background-body, Canvas);
    background: var(--color-link-body, LinkText);

    &:hover:not(:disabled) {
      background: color-mix(in oklab, var(--color-link-body, LinkText) 85%, CanvasText);
    }
  }

  &.danger:hover:not(:disabled) {
    color: var(--color-icon-alert-danger, #c4554d);
  }

  &.icon-only {
    padding: 0.4em;
  }
}

/* A menu's items fill its width. */
.vowel-menu>.vowel-button {
  inline-size: 100%;
}

.vowel-separator {
  block-size: 1px;
  margin: 0.25em 0;
  background: color-mix(in oklab, currentColor 12%, transparent);
  border: 0;
}

/* Fields look like text until they are used. */
.vowel-field {
  box-sizing: border-box;
  min-inline-size: 0;
  padding: 0.3em 0.5em;
  font: inherit;
  color: inherit;
  background: transparent;
  border: 1px solid color-mix(in oklab, currentColor 18%, transparent);
  border-radius: var(--borderradius-tight, 0.25em);

  &:hover {
    border-color: color-mix(in oklab, currentColor 30%, transparent);
  }

  &:focus {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -1px;
    border-color: transparent;
  }
}

/* Radix's icons are 15 by 15, drawn at the text's size. */
.vowel-icon {
  flex: none;
  inline-size: 1em;
  block-size: 1em;
}

/* The page's own metadata is edited in place (Properties.svelte), so
   the build's copy is hidden while the editor's stands in for it. */
html[data-vowel-editing] main>:is([class*="fm_"]:not(h1), [itemprop]:not(h1, section, nav)):not([data-vowel-client]),
html[data-vowel-editing] main>figure:has(>[itemprop=image]) {
  display: none;
}

html[data-vowel-editing] main>h1 {
  outline: none;
  cursor: text;
}

html[data-vowel-editing] main>h1:empty::before {
  content: attr(data-placeholder);
  opacity: 0.3;
}

/* "New page" at the end of a nav's list (nav.js). Spaced as the nav
   spaces its entries: the row is the nav's own li, and the button sets
   nothing but its look, like a link. In the wiki, whose entries are a
   toggle's column then the link's, it takes the link's column. */
:is(#nav-global, #nav-local) li.vowel-nav-insert {
  list-style: none;

  &>button {
    grid-column: -2 / -1;
    display: inline-flex;
    gap: 0.4em;
    align-items: center;
    margin: 0;
    padding: 0;
    font: inherit;
    line-height: inherit;
    text-align: start;
    white-space: nowrap;
    color: color-mix(in oklab, currentColor 55%, transparent);
    background: none;
    border: 0;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      color: inherit;
    }
  }
}
`
