// The editor's design system (DESIGN.md), and the styles it needs on the
// build's own elements (the title, the metadata, the navs). Injected
// into the author's page, so every rule is scoped to the editor's own
// classes or to html[data-vowel-editing].

export default `
/* Surfaces: menus, bars, dialogs. The theme's menu roles, else the
   page's own colors. */
.vowel-surface,
.vowel-menu {
  --color-shadow: var(--color-primary-02, #454545);
  color: var(--color-text-body, CanvasText);
  background: var(--color-background-menu, Canvas);
  border: 1px solid var(--color-border-panel, color-mix(in oklab, currentColor 15%, transparent));
  border-radius: var(--borderradius-loose, 0.5em);
  /* A shadow is dark in a dark scheme too. */
  box-shadow: 0 0 0.4em -0.3em var(--color-shadow), 0 -0.1em 0.9em -0.7em var(--color-shadow);
  font: inherit;
  line-height: 1.4;
}

.vowel-menu {
  display: grid;
  padding: 0.5em;
}

/* The menubar (main.js), across the bottom of the window: the file
   and whether it is saved, the formatting, the page's actions, the
   site's, then the mode switch, spread out. Its groups are its own
   items, so it wraps item by item where the window is narrow. */
.vowel-dock {
  position: fixed;
  inset-block-end: 0.75em;
  inset-inline: 2ch;
  z-index: 1500;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.25em 1ch;
  column-rule: 1px solid color-mix(in oklab, currentColor 15%, transparent);
  column-rule-inset: 0.5em;
  box-sizing: border-box;
  inline-size: calc(100% - 4ch);
  padding: 0.5em 1ch;

  &>[role=group] {
    display: contents;
  }

  /* Its buttons' corners are concentric with its own: its radius less
     its padding (per Sam, Dec 9). */
  & .vowel-button {
    border-radius: max(0px, calc(var(--borderradius-loose, 0.5em) - 0.25em));
  }
}

/*
  The menubar's groups are its flex items, so its column rule falls
  between groups only. A group too wide for the bar wraps inside.
*/
.vowel-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1ch;
  min-inline-size: 0;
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

  /* A pointer's hover only: a touch would leave it on. */
  @media (hover: hover) {
    &:hover:not(:disabled, [aria-disabled=true]) {
      background: color-mix(in oklab, currentColor 8%, transparent);
    }
  }

  &:focus-visible {
    outline: 2px solid var(--editing, Highlight);
    outline-offset: -2px;
  }

  /* A toolbar's button is disabled with aria-disabled, so the arrow
     keys still reach it. */
  &:is(:disabled, [aria-disabled=true]) {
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

  &.danger:hover:not(:disabled, [aria-disabled=true]) {
    color: var(--color-icon-alert-danger, #c4554d);
  }

  &.icon-only {
    padding: 0.4em;
  }

  /* A button that is one even unhovered. */
  &.outlined {
    box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 22%, transparent);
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

/* Inside a box, a row with nothing to remove keeps the trash can's
   place, so every field in the box is as wide. */
.vowel-box .vowel-row:not(.vowel-row-tab)>.vowel-row-value:not(:has(>.vowel-row-remove))::after {
  content: "";
  flex: none;
  inline-size: 2em;
}

.vowel-row-description {
  grid-column: 3;
  margin: 0;
}

/* The gutter's button, shown on its row's hover, or its box's, where
   there is a pointer to hover with; on a touch screen, always. */
.vowel-row-remove {
  grid-column: 4;
  justify-self: center;

  @media (hover: hover) {
    opacity: 0;

    .vowel-row:hover>&,
    .vowel-row:hover>.vowel-row-value>&,
    .vowel-box:hover+&,
    &:hover,
    &:focus-visible {
      opacity: 1;
    }
  }

  /* Beside a value, as wide as the place an empty value keeps for it,
     so a filled field and an empty one are as wide. */
  .vowel-row-value>& {
    flex: none;
    inline-size: 2em;
    justify-content: center;
  }
}

/* A box is an object's rows inside a border, drawn outside them, so
   they keep the form's columns. Its name above it is its tab: a border
   on three sides, open into the box. */
.vowel-box {
  position: relative;
  grid-column: 1 / 4;
  row-gap: 0.5em;
  margin-block: 0.75em;
  padding-block: 0.25em;

  &::before {
    content: "";
    position: absolute;
    inset: -0.5em;
    border: 1px solid color-mix(in oklab, currentColor 15%, transparent);
    border-radius: var(--borderradius-tight, 0.25em);
    pointer-events: none;
  }

  .vowel-row-tab+& {
    margin-block-start: 0.5em;

    &::before {
      border-start-start-radius: 0;
    }
  }

  & .vowel-box::before {
    inset-inline: -0.25em;
  }
}

/* A tab is as wide as its name, so it is laid out on its own, with the
   form's gap between its icon and its name. */
.vowel-row.vowel-row-tab {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 0.75em;
  grid-column: 1 / 3;
  justify-self: start;
  padding-inline-end: 0.5em;

  &::before {
    content: "";
    position: absolute;
    inset: -0.25em -0.5em calc(-0.5em - 1px);
    border: 1px solid color-mix(in oklab, currentColor 15%, transparent);
    border-block-end: 0;
    border-radius: var(--borderradius-tight, 0.25em) var(--borderradius-tight, 0.25em) 0 0;
    background: var(--color-background-menu, Canvas);
    z-index: -1;
  }

  /* Inside a box, the border is a step in. */
  .vowel-box &::before {
    inset-inline-start: -0.25em;
  }
}

/* "New property" and "New item" line up with the rows' icons and names. */
.vowel-button.vowel-row-new {
  grid-column: 1 / 3;
  display: grid;
  grid-template-columns: subgrid;
  justify-self: start;
  padding: 0;
  min-block-size: 2em;

  /* A light fill on hover, spread past its box with a shadow, so the
     icon and the name stay on the rows' lines. */
  @media (hover: hover) {
    &:hover:not(:disabled) {
      --_color-hover: color-mix(in oklab, currentColor 6%, transparent);
      color: inherit;
      background: var(--_color-hover);
      box-shadow: 0 0 0 0.3em var(--_color-hover);
    }
  }
}

/* A list of objects' items, in its one box: each a subgrid of the
   box's columns, a hairline beneath all but the last, then "New item". */
.vowel-item {
  position: relative;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: subgrid;
  row-gap: 0.5em;
  padding-block-end: 0.75em;
  border-block-end: 1px solid color-mix(in oklab, currentColor 12%, transparent);
}

/* An item's trash can is in the form's gutter, outside the box, beside
   the item's first line. */
.vowel-item-remove {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: calc(100% + 1.25em);

  @media (hover: hover) {
    opacity: 0;

    .vowel-item:hover>&,
    &:focus-visible {
      opacity: 1;
    }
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
   the build's copy is hidden while the editor's stands in for it.
   Reading, the build's shows. */
html[data-vowel-editing]:not([data-vowel-mode=read]) main>:is([class*="fm_"]:not(h1), [itemprop]:not(h1, section, nav)):not([data-vowel-client]),
html[data-vowel-editing]:not([data-vowel-mode=read]) main>figure:has(>[itemprop=image]) {
  display: none;
}

/* Reading: a block's options and the text's caret are for editing. */
html[data-vowel-mode=read] {
  & .vowel-block-bar {
    display: none;
  }

  & .svedit [contenteditable] {
    caret-color: transparent;
  }
}

html[data-vowel-editing]:not([data-vowel-mode=read]) main>h1 {
  outline: none;
  cursor: text;
}

html[data-vowel-editing] main>h1:empty::before {
  content: attr(data-placeholder);
  opacity: 0.3;
}

/* The local nav's "+" (nav.js): the theme's own link, greyed. */
#nav-local li.vowel-nav-insert {
  list-style: none;

  &>a {
    opacity: 0.6;

    &:hover,
    &:focus-visible {
      opacity: 1;
    }

    /* As tall as the row's text: a theme may trim the links' line to
       their capitals, and a taller icon made the row grow, so the nav
       shuddered under the pointer. The icon keeps its size, and its
       margins take the difference back. */
    &>svg {
      display: inline-block;
      margin-block: calc((1cap - 1em) / 2);
      vertical-align: middle;
    }
  }
}

/* The global nav's "+", over the end of an entry's row, so nothing
   moves. Its top and height are its row's, set by nav.js. */
#nav-global li:has(>.vowel-nav-add) {
  position: relative;
}

.vowel-nav-add {
  position: absolute;
  inset-inline-end: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  inline-size: 1.75em;
  border-radius: var(--borderradius-tight, 0.25em);
  color: inherit;
  opacity: 0.6;

  &:hover,
  &:focus-visible {
    opacity: 1;
    background: color-mix(in oklab, currentColor 10%, transparent);
  }
}
`
