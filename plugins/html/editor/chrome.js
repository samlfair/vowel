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

/* The menubar at the bottom right (main.js): the formatting, then the
   page's actions, each a group that wraps where the window is narrow.
   Below 120ch it spans the window. */
.vowel-dock {
  position: fixed;
  inset-block-end: 0.75em;
  inset-inline-end: 0.75em;
  z-index: 1500;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 0.25em 0.5em;
  box-sizing: border-box;
  inline-size: max-content;
  max-inline-size: calc(100vw - 1.5em);
  padding: 0.25em;

  &>*+* {
    padding-inline-start: 0.5em;
    border-inline-start: 1px solid color-mix(in oklab, currentColor 15%, transparent);
  }

  @media (width < 120ch) {
    inset-inline-start: 0.75em;
    inline-size: auto;
    justify-content: center;
  }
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

/* Forms (DESIGN.md, "Forms"): every property is a row of four
   columns, its kind's icon, its name, its value, and a gutter for the
   button that removes it. A row is a subgrid, and so is a box (an
   object's rows), which spans the first three, so every value starts on
   the same line however deep it is. Every line of a form is 2em high. */
.vowel-rows {
  display: grid;
  grid-template-columns: 1em minmax(6em, 10em) minmax(0, 1fr) 2em;
  gap: 0.5em 0.75em;
  align-items: start;
}

.vowel-row,
.vowel-box {
  display: grid;
  grid-template-columns: subgrid;
  align-items: start;
}

.vowel-row {
  grid-column: 1 / -1;

  &>:is(.vowel-row-icon, .vowel-row-name) {
    display: flex;
    align-items: center;
    min-block-size: 2em;
    overflow-wrap: anywhere;
  }

  &>.vowel-row-icon {
    grid-column: 1;
  }

  &>.vowel-row-name {
    grid-column: 2;
  }

  /* A name being typed (NewProperty.svelte) is a field in its column. */
  &>input.vowel-row-name {
    min-block-size: 0;
  }
}

.vowel-row-value {
  grid-column: 3;
  display: flex;
  gap: 0.5em;
  align-items: center;
  min-block-size: 2em;
  min-inline-size: 0;

  &>:first-child:not(button, [type=checkbox], [type=color]) {
    flex: 1;
  }
}

.vowel-row-description {
  grid-column: 3;
  margin: 0;
}

/* The gutter's button, shown on its row's hover, or its box's. */
.vowel-row-remove {
  grid-column: 4;
  justify-self: center;
  opacity: 0;

  .vowel-row:hover>&,
  .vowel-row:hover>.vowel-row-value>&,
  .vowel-box:hover+&,
  &:hover,
  &:focus-visible {
    opacity: 1;
  }

  .vowel-row-value>& {
    flex: none;
  }
}

/* A box is tinted, and wider than its rows by the tint alone, so its
   rows keep the form's columns. */
.vowel-box {
  grid-column: 1 / 4;
  row-gap: 0.5em;
  margin-block: 0.5em;
  padding-block: 0.25em;
  background: color-mix(in oklab, currentColor 4%, transparent);
  border-radius: var(--borderradius-tight, 0.25em);
  box-shadow: 0 0 0 0.5em color-mix(in oklab, currentColor 4%, transparent);
}

/* "New property" and "New item" line up with the rows' icons and names. */
.vowel-button.vowel-row-new {
  grid-column: 1 / 3;
  display: grid;
  grid-template-columns: subgrid;
  justify-self: start;
  padding: 0;
  min-block-size: 2em;

  &:hover:not(:disabled) {
    color: inherit;
    background: none;
  }
}

.vowel-row-badges {
  grid-column: 2 / 4;
  display: flex;
  flex-wrap: wrap;
  gap: 0.375em;
}

/* A word in a list, or a property to add: a rounded chip. */
.vowel-badge {
  display: inline-flex;
  gap: 0.375em;
  align-items: center;
  padding: 0.125em 0.625em;
  font: inherit;
  color: inherit;
  background: color-mix(in oklab, currentColor 8%, transparent);
  border: 0;
  border-radius: 1em;

  &:is(button) {
    cursor: pointer;
  }

  &:is(button):hover {
    background: color-mix(in oklab, currentColor 14%, transparent);
  }

  &>.vowel-icon {
    opacity: 0.6;
  }

  &>button {
    display: flex;
    margin-inline-end: -0.375em;
    padding: 0.125em;
    color: inherit;
    background: none;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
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
