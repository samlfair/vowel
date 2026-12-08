# The editor's design system

The in-page editor (`vowel --editor`) draws its controls on the author's
own page, in the author's own theme. This is how those controls look,
and why. The rules are implemented once, in `chrome.js`, as a handful of
classes every component uses; a component's own styles are for layout.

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

## Tokens

| Use | Value |
| --- | --- |
| Surface background | `var(--color-background-menu, Canvas)` |
| Surface border | `var(--color-border-menu, currentColor 15%)` |
| Surface corner | `var(--borderradius-loose, 0.5em)` |
| Control corner | `var(--borderradius-tight, 0.25em)` |
| Elevation | `0 0.25em 1em CanvasText 12%` |
| Secondary text | `currentColor 55%` |
| Disabled text | `currentColor 35%` |
| Hover | `currentColor 8%` behind |
| Selected | `currentColor 14%` behind |
| Focus | a 2px outline in `var(--editing, Highlight)` (Svedit's accent) |
| Primary action | `var(--color-link-body, LinkText)` behind `var(--color-background-body, Canvas)` |
| Destructive action | `var(--color-icon-alert-danger, #c4554d)` on hover |
| Spacing | 0.25em, 0.5em, 0.75em, 1em |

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

A property's kind has its icon: text a T, long text lines, a number a
frame, a date a calendar, a yes or no a checkbox, a list bullets, and
an object a component.

## Where things are

- **The dock**, bottom right: the format bar, always there while
  editing (the block's kind, the marks, a link, and clearing the
  marks), then the page menu (`PageMenu.svelte`: the page's file,
  whether it is saved, a new page and a new folder beside it, its
  source, deleting it, the settings as a cog, and the keyboard
  shortcuts as a question mark). Where the window is narrow, the dock
  wraps to two rows.
- **Settings**, a modal dialog in the middle of the window
  (`SettingsModal.svelte`): Page (all of its frontmatter, the metadata
  written in its text, and its secret key), Folder, and Site (its
  settings, its theme, and its secret pages). Its backdrop is light,
  so a typography change can be watched as it is made. An object is
  edited as fields under its name, and a value of a key Vowel doesn't
  read takes the type YAML would give it.
- **Metadata**, in place (`Properties.svelte`): the page's slogan, date,
  image, description, tags, status and the author's own keys, in the
  elements the build renders them in; a yes or no is a checkbox. A
  key that only instructs the build is in Settings → Page, which "All
  frontmatter", above the content, opens.
- **Blocks**: "+" beside a block adds one, of a kind from a menu, with
  no descriptions. A block's own options (an alert's type) are in its
  menu, from the grip.
- **The navs**: "New page" appears at the end of the list under the
  pointer: an icon in the local nav, a line in the global nav.
