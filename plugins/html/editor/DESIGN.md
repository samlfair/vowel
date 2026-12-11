# The editor's design system

The in-page editor (`vowel --editor`) draws its controls on the author's
own page, in the author's own theme. This is how those controls look,
and why. The rules are implemented once, in `chrome.js`, as a handful of
classes every component uses; a component's own styles are for layout.
How the editor is built, how it uses Svedit and how to preview a style
change are in [README.md](README.md).

## Principles

- **The page is the interface.** Content and metadata are edited where
  and as the published page shows them. Controls appear when they are
  needed (on hover, on focus, in a menu) and otherwise stay out of the
  way.
- **UI text inherits.** A control takes its font, size, line height and
  color from where it sits, so the editor reads as part of the site, in
  any theme. No `system-ui`, and no smaller sizes for labels.
- **Grey is the one difference.** Secondary text (a hint, a file name, a
  placeholder) is the current color at 55%: `.vowel-grey`. Disabled is
  35%. Nothing else is colored, except a primary action and a
  destructive one.
- **No variables of its own.** The editor reads the theme's roles, with
  a fallback for a theme that doesn't set them (`reset`): CSS system
  colors and `currentColor` mixes. A new variable is asked for first.
- **Lengths in `em`**, so the controls scale with the inherited text.
- **The theme styles elements, so controls use few.** A dialog's parts
  are `div`s, not `header`, `footer` or `section`, which a theme lays
  out for the page. Where the editor stands in for the page's own
  element (the metadata), it uses that element, with its classes and
  `itemprop`, so the theme's rules apply as on the page.

## Behavior

Per the modern-web-guidance review (Dec 9).

- **Buttons act on click**, so Enter and Space work too. One that must
  keep the caret in the page prevents its `mousedown`, and nothing else.
- **The menubar is a toolbar**: one Tab stop, the arrow keys, Home and
  End between its buttons (`focusgroup`, with a script where the browser
  lacks it, in `main.js`). A button there that does nothing yet is
  `aria-disabled`, not `disabled`, so it keeps its place.
- **A toggle says so with `aria-pressed`**, and is styled from it, with
  a fill as well as a color.
- **A modal is a `<dialog>` opened with `showModal()`**: the page is
  inert behind it, and Escape is its own. It takes focus itself, not its
  first field (per Sam), so Tab goes on into it; a destructive
  confirmation starts on Cancel. **A bar above the menubar** (a link, a
  footnote) focuses its field, and a press outside it cancels it. **A menu or a panel is a popover**, placed with
  anchor positioning; **the toast is a manual popover**, announced with
  `ariaNotify`, with a Dismiss.
- **Hover is for pointers**: hover styles are in `@media (hover:
  hover)`, and a control shown on hover is always shown on a touch
  screen, and to the keyboard on focus.
- **Every block can be typed as its markdown** (`typed.js`): the
  common ones as they are typed, the rest when Enter ends the line.
  An alert and a code block wait for Enter, so the marker's line keeps
  its title or its language.
- **A block's options are in its bar** (`BlockBar.svelte`), placed
  with anchor positioning on the anchor Svedit gives each node (Svedit
  keeps nodes static, so none can be a containing block), above it: an alert's type and title, a link card's url, a code
  block's language, a listing's view. It shows on hover, on focus, and
  while the caret is in the block and the text has focus, so a click
  outside the text closes it (per Sam, Dec 10); the block menu's Options focuses it,
  and Escape undoes the field and goes back to the text.
  **⌘/ opens the block menu from the keyboard**, and an empty
  paragraph says so.
- **The editor stays out of the site's layouts.** What it adds to the
  site's own markup is made of the site's elements: "New page" in the
  local nav is an `li` and an `a`, as the nav's entries are, so each
  theme places it as it places them. In the global nav it is Notion's
  "+": an `a` laid over the end of the entry under the pointer or
  focus, which makes a page inside that entry, gone as soon as the
  pointer leaves, and over the row rather than in it, so nothing moves
  (per Sam, Dec 9).
- **The menubar is across the bottom**, 2ch from each edge. Its first
  item is the page's file and whether it is saved, and its last the
  mode switch, so neither moves when the mode changes (per Sam,
  Dec 10).
- **Read and edit are two modes** (per Sam, Dec 9), switched by a
  checkbox with `role=switch` and the `switch` attribute between a
  reader's icon and a pencil's (`ModeToggle.svelte`), remembered by
  this browser. Reading, the page is as it is built and the bar is the
  file, whether it is saved, and the switch; nothing makes a page or
  changes text, but a selection in the content gets a small bar of
  strikethrough and highlight (`Reader.svelte`), and the pointer on one
  of those marks gets an X to take it away. The editor isn't mounted
  (per Sam, Dec 11): the mark is made in the file and shows when the
  page is rebuilt, and a selection Vowel can't find in the markdown
  gets a warning that says why. Switching saves, then reloads the page
  where it was scrolled to.
- **A board's cards move up and down** as well as across: the column is
  renumbered from 1 in a property of each page, which the listing names
  (`?position=rank`). The first move asks which property in a dialog,
  one the pages already number or a new one, never one Vowel reads, and
  the listing keeps the answer. A page whose value isn't a number stops
  it, with a warning. A nav's order has nowhere to keep one yet, so it
  can't be dragged. **A board never changes a property Vowel reads**
  (`status`, `position`; `tags` aside): its columns default to `stage`.
- **A footnote is one field**, as its markdown is: a label, or a source
  and its comment (`./notes.md|p. 213`).
- **A mermaid block is its diagram**, its title and drawing as the
  last build made them, with "Edit code" in its bar to show the code
  under it; the code shows by itself when the build couldn't draw it.
  The drawing is redrawn after each save's build.
- **What the editor adds to `<body>` has no box** (`display: contents`
  on its hosts), so a theme's rules for the body's children, padding
  and grid rows, make no room for it.
- **Buttons inside the menubar are concentric with it**: their radius
  is the bar's less its padding.
- **Svedit's accent is the theme's link color** (`--editing`, else
  `Highlight`), which colors a text selection; Svedit's dashed markers
  between blocks stay unpainted.
- **Enter that does something checks `isComposing`**, so it never
  takes the Enter that confirms an input method's word.

## Tokens

| Use | Value |
| --- | --- |
| Surface background | `var(--color-background-menu, Canvas)` |
| Surface border | 1px `var(--color-border-panel, …)` |
| Surface corner | `var(--borderradius-loose, 0.5em)` |
| Control corner | `var(--borderradius-tight, 0.25em)` |
| Elevation | `0 0 0.4em -0.3em`, then `0 -0.1em 0.9em -0.7em`, both in `--color-shadow` (`--color-primary-02`), soft (per Sam, Dec 10) |
| Secondary text | `currentColor 55%` |
| Disabled text | `currentColor 35%` |
| Hover | `currentColor 8%` behind |
| Selected | `currentColor 14%` behind |
| Focus | a 2px outline in `var(--editing, Highlight)` (Svedit's accent) |
| Primary action | the link color as its text, over 14% of it (22% hovered): Publish, soft (per Sam, Dec 10) |
| Switch on | 45% of the link color |
| Destructive action | `var(--color-icon-alert-danger, #c4554d)` on hover |
| Spacing | 0.25em, 0.5em, 0.75em, 1em; a bar is padded 0.5em 1ch, its items 1ch apart, and a menu padded 0.5em (per Sam, Dec 10) |

## Components

| Class | What it is |
| --- | --- |
| `.vowel-surface` | Anything that floats over the page: a bar, a dialog. |
| `.vowel-menu` | A surface holding a column of buttons. |
| `.vowel-button` | A quiet button: no fill until hovered. `.primary` is filled; `.danger` turns red on hover; `.icon-only` is square. |
| `.vowel-field` | A text input, select or textarea, outlined lightly. |
| `.vowel-grey` | Secondary text. |
| `.vowel-separator` | A line between groups in a menu. |
| `.vowel-icon` | An icon, at the text's size. |
| `.vowel-group` | One of the menubar's groups, a flex item, so the bar's `column-rule` falls between groups. |
| `.vowel-rows` | A form's grid: an icon, a name, a value, then a gutter for the row's trash can (`chrome.js`). |
| `.vowel-row` | One property, on the grid's columns. Its trash can shows on hover. |
| `.vowel-row-tab` | An object's name, as the tab of its box. |
| `.vowel-box` | An object's rows, inside a border, on the same columns. |
| `.vowel-item` | One item of a list of objects, in the list's one box, a hairline beneath it. |
| `.vowel-row-new` | "New property", or "New item" at the end of a list of objects. |
| `.vowel-badge` | A suggestion or a list's item, with its kind's icon. |
| `.vowel-input-bar` | A link's or a footnote's fields, on a bar above the menubar, with a cross and a check. |

## Icons

[Radix's icons](https://www.radix-ui.com/icons) (`@radix-ui/react-icons`),
and, for one Radix lacks (a folder with a plus), Eyecons
(`eyecons-library`), drawn on the same 15-by-15 grid in the same style.
Both are development dependencies: the bundle is built and committed.
Both are React components, so `rollup.config.js` resolves `react` and
`react/jsx-runtime` to `react-shim.js`, and `icons.js` writes each as
SVG markup, for `{@html ICONS.name}`. Each is drawn in `currentColor`
at `1em`, and hidden from assistive technology: a button with an icon
alone has an `aria-label`. An icon is added to `icons.js` when a
control needs it.

A property's kind has its icon (`KIND_ICONS` in `values.js`): text a
T, long text lines, a number a frame, a date a calendar, a yes or no a
checkbox, a list bullets, an object an activity log, a list of objects
a dashboard, a slider a slider and a color a color wheel. `tag` and
`tags` are a tag, whatever their kind. Removing anything is a trash can.

## Where things are

- **The menubar**, across the bottom: the page's file and whether it
  is saved, the formatting (the block's kind, the marks, a link, a
  footnote, clearing the marks), then the page's actions (a new page,
  a new folder, its code, deleting it, the keyboard shortcuts as a
  question mark), then the site's own two, as real buttons of one
  height: Settings, an outlined cog, and Publish, then the switch. Its items wrap one by one where the window is
  narrow. A link or a footnote is edited on a bar just above it.
- **Settings**, a modal dialog in the middle of the window
  (`SettingsModal.svelte`): Page (all of its frontmatter, the metadata
  written in its text, and its secret key), Folder, and Site (its
  settings, its theme, and its secret pages). Its backdrop is light,
  so a typography change can be watched as it is made. An object is
  its fields in a box, under its name as the box's tab; a list of
  objects is one box the same way, its items apart by a hairline, then
  "New item", which are tinted lightly under the pointer. Objects and
  lists come after the single values (per Sam, Dec 10). An unset
  slider is at 0,
  grey, with no value. A value of a key Vowel doesn't
  read takes the type YAML would give it.
- **Metadata**, in place (`Properties.svelte`): the page's slogan, date,
  image, description, tags, status and the author's own keys, in the
  elements the build renders them in; a yes or no is a checkbox. A
  key that only instructs the build is in Settings → Page, which "All
  frontmatter", above the content, opens.
- **Blocks**: "+" beside a block adds one, of a kind from a menu, with
  no descriptions. A block's own options (an alert's type) are in its
  bar, above it.
- **The navs**: "New page" appears at the end of the list under the
  pointer: an icon in the local nav, a line in the global nav.
