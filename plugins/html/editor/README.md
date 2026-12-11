# The in-page editor

Internal documentation for Vowel's editor: how it is built, how it uses
Svedit, and where it works around Svedit. How the editor looks is in
[DESIGN.md](DESIGN.md), its design system.

The editor is experimental and runs only under `vowel --editor`. It
isn't part of 1.0, and the public docs don't mention it. Without the
flag, a previewed page gets only the live-reload client
(`live-reload.js`).

## How it fits together

The editor has two halves, which talk over the dev server's socket.

- **The server half is `plugins/editor/`.** Its commands (`editor-open`,
  `editor-save`, `editor-create`, `editor-reorder` and the rest, listed
  in `index.js`) are everything the editor reads from the project or
  writes to it. They are registered only under `--editor`, and votive
  refuses commands unless the server is on localhost, so they only
  serve the author's own browser.
- **The client half is this folder**: Svelte 5 components built with
  Svedit, bundled by Rollup into `../bundle/index.js`. The html plugin
  injects that bundle into each previewed page, with the page's source
  as JSON in `#vowel-source` (`source.js` reads it).

### The editor works on the markdown, never on the HTML

`plugins/editor/source.js` parses the page with the same micromark and
mdast extensions the markdown plugin reads pages with. Each top-level
block keeps its exact slice of the file and a key (`o<offset>`).
`editor-open` hands those blocks to the client as mdast.

`model.js` turns each block into Svedit nodes when Svedit can hold it
faithfully: prose with one level of marks, headings, lists, quotes,
alerts, code, rules and images. Anything else (raw HTML, a definition,
bold inside italic) is a `raw` block, shown as the page renders it and
edited as its markdown. A table is a grid of cells, each its own
markdown. A listing, a card or a link preview is an `embed`: its one
line of markdown, configured in a dialog.

On save (`app.svelte.js`, `run()`), a block goes back only if it
changed: as mdast for a Svedit block, or as markdown for a raw one. An
unchanged block is named by its key. The server's `mergeEdit` copies
every unchanged block from the file byte for byte and replaces the
changed ones. Anything the editor never saw stays where it was: comments,
link definitions, whitespace between blocks. The file is never
re-serialized whole. The frontmatter is edited as a set of changes
(`{set, unset}`), not rewritten from the editor's copy.

Autosave runs 900 ms after the last edit. Each save sends the file's
hash, so an edit made on disk in the meantime is merged into rather than
overwritten.

### The page is the interface

The editor doesn't draw a page of its own. It mounts into the built
page (`main.js`), in this order, which matters:

1. Open the socket, add `chrome.js`'s styles, and mount the dialogs, the
   menubar (`PageMenu.svelte`, `ModeToggle.svelte`) and the nav tools.
2. Open the page's markdown (`open()` in `app.svelte.js`) while
   `section#content` still holds the build's rendering. `align.js`
   matches the editor's blocks to the built elements, so an embed, a
   raw block, an image or a diagram can show as the page does.
3. Make the `<h1>` editable in place, and mount `Properties.svelte`
   twice in `<main>`, where the build puts the metadata.
4. Replace `section#content` with a comment marker, keep its footnotes
   after the marker, and mount `Editor.svelte` before it.
   `nodes/Page.svelte` renders the blocks as `section#content`'s
   children, so the theme styles them as it does on the page.

Everything the editor adds to `<body>` sits in a host element with
`display: contents` and `data-vowel-client`. The first keeps the theme's
rules for the body's children from making room for it. The second
keeps live reload's morph away from it.

### Rebuilds

The dev server still rebuilds the page on every save. While the editor
is mounted, `<html data-vowel-editing>` tells `socket.js` to leave
`<main>` alone, since the editor's content is newer than any rebuild.
`refreshRendered()` in `app.svelte.js` takes only what the editor shows
as the build does from the new page: embeds, raw blocks, images, mermaid
drawings, the navs inside `<main>`, the backlinks and the footnotes. If
the file changed on disk and nothing is unsaved, it opens the file
again; with unsaved edits it warns, and the next save merges.

### Read and edit modes

Read mode is the build's page, untouched (per Sam, Dec 11): `main.js`
mounts the menubar and `Reader.svelte`, and stops before opening the
document, so Svedit is never mounted and live reload morphs the page
as it does any preview. A selection in `section#content` gets
strikethrough and highlight, and a mark under the pointer an X.

A mark is made in the file by the server (`editor-mark`,
`plugins/editor/marks.js`). The client sends the selection's text and
up to 80 characters before and after it in the content's text. The
server lays out the page's text from the markdown's mdast, each
character with its offset in the file, finds the selection there
(exactly once, or the one whose surroundings match best), and inserts
or removes only the `==` or `~~`: nothing else in the file changes. A
selection across paragraphs, headings or items is a mark in each, and
one that ends inside bold text or a link is a mark outside it and one
inside (`**bold ==word==** ==here==`); code is marked whole. Inside the
same mark already, the mark is taken away. The result is parsed again,
and refused unless markdown reads it as the mark. It refuses, with a
message the reader sees, text the build shows differently from the
markdown (a wikilink's label, a footnote's number, code), and text it
finds twice with the same surroundings.
`tests/readerMarks.js` covers it.

The mode is kept in `localStorage`, and switching saves, then reloads
the page at the same scroll position.

## Files

| File | What it does |
| --- | --- |
| `main.js` | Mounts the editor into the page, in order. |
| `app.svelte.js` | The controller: opens, saves, autosaves, handles conflicts and rebuilds. |
| `session.js` | Svedit's session: the commands, the keymap and the inserters. |
| `model.js` | The schema, and markdown blocks to Svedit nodes and back. |
| `transforms.js` | Block edits shared by menus and shortcuts: turning, moving, duplicating, deleting, clearing marks. |
| `typed.js` | A block typed as its markdown, turned when Enter ends the line. |
| `actions.js` | Edits that ask first, in a dialog. |
| `align.js` | Matches editor blocks to the built page's elements, for display only. |
| `socket.js` | The live-reload socket, which also carries the editor's commands. |
| `source.js` | The page's source from `#vowel-source`, kept current on rebuilds. |
| `store.svelte.js` | Shared state: built renderings, dialogs, toasts, internal links. |
| `chrome.js` | The design system's styles (DESIGN.md). "Chrome" is the UI term for what surrounds content. |
| `icons.js`, `react-shim.js` | The icons, as SVG markup. |
| `properties.js`, `values.js`, `keys.js` | What each frontmatter key is and how it is edited. |
| `Editor.svelte` | Mounts Svedit, and holds the shortcuts, link clicks and drops. |
| `nodes/` | One component per block and mark type. |
| `BlockHandle.svelte`, `BlockBar.svelte` | The "+" and grip beside a block, and a block's options above it. |
| `FormatBar.svelte` | The marks while editing. |
| `Reader.svelte` | Read mode's bar: strikethrough and highlight on a selection of the built page, made by the server (`plugins/editor/marks.js`). |
| `Properties.svelte`, `PropertyRow.svelte`, `PropertyTable.svelte`, `ValueField.svelte` | Metadata on the page and in Settings. |
| `SettingsModal.svelte`, `ThemeRows.svelte` | Settings → Page, Folder and Site. |
| `Dialogs.svelte` | Every modal, and the toast. |
| `PageMenu.svelte`, `ModeToggle.svelte` | The menubar's page actions and the mode switch. |

## How we use Svedit

Svedit is the editing engine: a document of nodes, a selection, and
transactions. We're on **0.14.0**. All of our imports come from
`"svedit"` itself, with no deep imports or patches:

- `define_document_schema` and `fill_document_defaults` (`model.js`)
- the `Svedit`, `Node`, `TextProperty`, `NodeArrayProperty` and
  `CustomProperty` components (`Editor.svelte`, `nodes/`)
- `Session`, `Command`, its built-in commands, `define_keymap` and
  `KeyMapper` (`session.js`, `Editor.svelte`)
- transactions: `session.tr`, `set_selection`, `toggle_mark`,
  `insert_nodes`, `create`, `set`, `session.apply`, `generate_id`

Our own commands (`session.js`) extend Svedit's `Command`: a new line in
a code block, Enter and Tab in lists, Backspace at a block's start,
moving blocks.

## Workarounds and escape hatches

These are the places the editor goes around Svedit's API. Svedit can
change any of them in a release without notice, so they are where to
look first when an upgrade breaks something.

### A private method

`clearMarks()` in `transforms.js` removes the selected marks by editing
the text's `marks` array by hand, then calls
`tr._cascade_delete_unreferenced_nodes()` to drop the mark nodes left
behind. That is the only private Svedit member we use. A public way to
remove a mark would replace it.

### Events stopped before Svedit sees them

Capture-phase listeners on the document or window call
`preventDefault()` and `stopImmediatePropagation()`, so Svedit never
gets the event:

- **Enter on a typed block** (`onEnter` in `Editor.svelte`) is taken
  first, so `> [!note]` or a code fence becomes its block.
- **The link menu, dialogs and block handle** take their own keys
  first (`LinkMenu.svelte`, `Dialogs.svelte`, `BlockHandle.svelte`).

Clicks, drops and drag-overs are listened for on the document too,
because the editor has no element of its own: its blocks are
`section#content`'s children.

### Svedit's markup used as an interface

None of this is Svedit's API. It's how Svedit 0.14 happens to render:

- **`.svedit-canvas`**, Svedit's focusable root.
  `document.querySelector("main .svedit-canvas").focus()` gives the
  caret back after a menu, a dialog or "Edit code" took focus, followed
  by setting the selection again through a transaction (`main.js`,
  `BlockHandle.svelte`, `nodes/CodeBlock.svelte`). Setting a DOM range
  directly doesn't work, because Svedit redraws the DOM selection from
  its own.
- **Anchor names.** Svedit gives each node `anchor-name: --<path>`, with
  the path joined by `__`. `BlockBar.svelte` anchors a block's bar with
  `position-anchor: --{path.join('__')}`, rebuilding that name itself.
- **`data-path`.** The footnote click handler reads it from the nearest
  node and splits it on `__`.
- **`data-type="node_array"` and `data-type="node"`**, used in styles
  and in `main.js`.

### Styling Svedit's markup

`Editor.svelte` has about 30 `:global(.svedit …)` rules. They:

- Set Svedit's accent (`--editing`, `--editing-muted`,
  `--editing-stroke`), which it reads but never sets, to the theme's
  link color.
- Hide the dashed markers between blocks
  (`--node-caret-gap-color: transparent`), and bound the caret with
  `--node-caret-boundary-x`.
- Give a node array inside a list, a quote or an alert its parent's
  flex layout and gap, because the array stands between the theme's
  element and its blocks.
- Style placeholders, and Vowel's own nodes inside Svedit.

### Outside Svedit's model

- **Table cells** (`nodes/Table.svelte`) are contenteditable fields of
  our own, each holding its markdown, with the caret placed through
  `window.getSelection()`. Svedit sees the table as one node.
- **The kanban embed** (`nodes/Embed.svelte`) makes the built board's
  cards draggable and adds its buttons, and a MutationObserver does it
  again when the board is redrawn.
- **The title** is the page's own `<h1>`, made
  `contenteditable="plaintext-only"` in `main.js`, outside Svedit.

## Upgrading Svedit

Svedit 0.16.0 is out. It moves the engine into a framework-free
`@svedit/core`, rewrites the Svelte rendering so an edit re-renders
only what it touches, and promises no API changes for Svelte. 0.15
added rich HTML paste, gray selections when the editor loses focus, and
a `node_gap_class` option. Our `^0.14.0` range doesn't take any of
these on its own.

When upgrading, check the sections above in order: the private method,
the anchor names and `data-path`, `.svedit-canvas`, the global styles,
then paste, since `handle_media_paste` sits beside 0.15's own HTML
paste. Read mode doesn't use Svedit. The upgrade is
`tasks/1-proposed/svedit-upgrade.md`.

## Working on the editor

### Building

The bundle is committed. After editing anything in this folder, rebuild
it from Vowel's root, and commit `../bundle/index.js` with the source:

```
npm run build:editor
```

This also rebuilds `../bundle/live-reload.js`.

### Previewing changes

The html plugin reads the bundle once, when the server starts. So a
change needs a rebuild, a server restart and a page reload:

1. In one terminal, rebuild on every save:

   ```
   cd plugins/html/editor
   npx rollup -c -w
   ```

2. In another, in a site's folder, run Vowel from this checkout:

   ```
   node /path/to/vowel/bin.js --editor
   ```

3. After each rebuild, restart the server and reload the page. Live
   reload watches the site's files, not the editor's bundle.

To try a style first, edit it in the browser's DevTools: a Svelte
component's rules are on `.svelte-<hash>` classes, and `chrome.js`'s
rules are in an inline `<style>`. Check a change in the blog, docs and
wiki themes, since the editor takes their variables.

### Where the styles are

- `chrome.js`: the design system's classes (`.vowel-surface`,
  `.vowel-button`, `.vowel-rows`), and the editor's styles for the
  build's own elements. Scoped to the editor's classes or to
  `html[data-vowel-editing]`, because they are injected into the
  author's page.
- A component's `<style>`: its own layout, scoped by Svelte.
- `Editor.svelte`'s `:global(.svedit …)` rules: Svedit's markup (see
  above).
- `nodes/*.svelte`: the blocks, which otherwise look as the theme draws
  them.

### Testing

`npm test` covers a little: `tests/editorRename.js` (a new page's file
name), `tests/typedBlocks.js` (blocks typed as markdown),
`tests/kanbanView.js` and `tests/previewSource.js`. The merge, the
commands and the client have no tests; they are checked by hand in a
browser.
