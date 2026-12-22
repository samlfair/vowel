## [0.9.0-beta.13](https://github.com/samlfair/vowel/compare/v0.9.0-beta.12...v0.9.0-beta.13) (2026-12-22)

## [0.9.0-beta.12](https://github.com/samlfair/vowel/compare/v0.9.0-beta.11...v0.9.0-beta.12) (2026-12-22)

### Features

* narrow a listing with `?filter=`, properties and operators ([d443fbb](https://github.com/samlfair/vowel/commit/d443fbb53ccceb042024633f883bee6fe91d6c66))

## [0.9.0-beta.11](https://github.com/samlfair/vowel/compare/v0.10.0-beta.0...v0.9.0-beta.11) (2026-12-17)

### Bug Fixes

* revert version ([93685ef](https://github.com/samlfair/vowel/commit/93685efa50d674da82c4fdb77745e9ab04169632))

## [0.10.0-beta.0](https://github.com/samlfair/vowel/compare/v0.9.0-beta.10...v0.10.0-beta.0) (2026-12-17)

### Features

* list a secret folder's pages in its own navs, and log only each secret ([90d9b39](https://github.com/samlfair/vowel/commit/90d9b391bb955c2acb9b157d0adbeee5874c3ba3))
* one link picker in the editor, on the build's own targets ([9593642](https://github.com/samlfair/vowel/commit/9593642c897f8d4cfff1e40e167e3828b2f12d3b))

### Bug Fixes

* **editor:** save page properties from the panel and keep drawn link properties ([6b66646](https://github.com/samlfair/vowel/commit/6b666461f5aba4fff55b2eb9766e4227a47ff0f1))
* keep a wrapped sidebar title's lines closer together than its neighbors ([11c77a8](https://github.com/samlfair/vowel/commit/11c77a872132afc300a3af2b3f9d4eb61c36e9f1))
* remove column-rule css in print ([a18f17b](https://github.com/samlfair/vowel/commit/a18f17b36e3a5ae7372d5e06a2ee927560181426))

## [0.9.0-beta.10](https://github.com/samlfair/vowel/compare/v0.9.0-beta.9...v0.9.0-beta.10) (2026-12-11)

### Features

* make read mode the built page, marking selections in the file without svedit ([4b56b4e](https://github.com/samlfair/vowel/commit/4b56b4e90f3b699f816eaf64249c0c688d6e679b))
* mark a reader's selection across paragraphs and inline elements in pieces ([9d6338e](https://github.com/samlfair/vowel/commit/9d6338ebf0943415d8868e23b58ba2bc9922e828))

## [0.9.0-beta.9](https://github.com/samlfair/vowel/compare/v0.9.0-beta.8...v0.9.0-beta.9) (2026-12-10)

### Features

* apply the editor's twelfth review and split the docs navs ([054d4ef](https://github.com/samlfair/vowel/commit/054d4ef538a574bd2192fb495fee2fc88776207b))

### Bug Fixes

* write a folder setting that matches vowel's fallback, such as theme: blog ([77afba0](https://github.com/samlfair/vowel/commit/77afba0d47cd7d0da85ded7cb66e4232e9fff466))

## [0.9.0-beta.8](https://github.com/samlfair/vowel/compare/v0.9.0-beta.7...v0.9.0-beta.8) (2026-12-10)

### ⚠ BREAKING CHANGES

* turn layouts into themes and show wiki cards as titles

### Features

* add --fontfamily-heading and --fontfamily-name ([8bbb1e2](https://github.com/samlfair/vowel/commit/8bbb1e26879bd0391910d056b1fea05f25d7a1a4))
* add a kanban view for page lists ([2653e11](https://github.com/samlfair/vowel/commit/2653e119b7af171a44f1b270e937c4404f9a52bb))
* add a publish button with sign-in for cloudflare and at protocol ([79f73a4](https://github.com/samlfair/vowel/commit/79f73a4401648f6197de2fd4eef4d27f13384207))
* add an experimental notion-like editor under --editor ([e0ebad5](https://github.com/samlfair/vowel/commit/e0ebad50e9787bcfc1de277243f8971429d32ef0))
* add read and edit modes to the editor, with marks on a selection in read ([aaf6332](https://github.com/samlfair/vowel/commit/aaf6332da05754a8baf7e1c3c728ba7e3f0a31d5))
* anchor block bars, color selections, and add page blocks and one location ([100e11c](https://github.com/samlfair/vowel/commit/100e11c4690510381d08f3c2024747834d0ed9a0))
* dock the editor's bars, add task lists, secret keys and page previews ([734165f](https://github.com/samlfair/vowel/commit/734165fca0110c7e5702396224969e2e43021082))
* edit metadata in place, add a page menu, a settings modal and subpages ([34f320e](https://github.com/samlfair/vowel/commit/34f320e58910a31180ec3e214c4e63892e9dc5f9))
* edit tables, page lists and wikilinks in the editor, name pages by title ([515f542](https://github.com/samlfair/vowel/commit/515f5427f237f5bad9c7fe3450ed0c9158fe24a4))
* full-width docs layout, social links only in the blog's global nav ([32db5de](https://github.com/samlfair/vowel/commit/32db5def3c63f13ac88d080e31b2729790b156ad))
* give blocks an options bar, and type alerts and code with enter ([865a16f](https://github.com/samlfair/vowel/commit/865a16f9ee35d2687861920cf1feacb7981a28f3))
* let the docs layout's nav and page fill the screen ([53fb71e](https://github.com/samlfair/vowel/commit/53fb71eb670035995d693fdc59636169299dc962))
* make the editor's blocks `section#content`'s children, replace / with a + menu ([06413bc](https://github.com/samlfair/vowel/commit/06413bcbe5b3050b3cc4f88d4ad52967bb7e6641))
* menubar at the bottom right, mark removal, diagrams, one footnote field ([a1ed4bb](https://github.com/samlfair/vowel/commit/a1ed4bb2848bf92a3a18fb13215686e910a66ead))
* mermaid diagrams with pele, menubar column rules, docs site map ([247c251](https://github.com/samlfair/vowel/commit/247c2513136a31fd26b0f1b0e8d154b32a7b9fe5))
* name a board's column and its columns, and never drag vowel's own keys ([281b996](https://github.com/samlfair/vowel/commit/281b996442b2100a352cb4e7f20022fa6b8f70f9))
* one centered menubar, citation footnotes, docs section sidebar ([c1e60b8](https://github.com/samlfair/vowel/commit/c1e60b849da581a7818311d2632a318fdd6a664e))
* read gfm task lists and render boolean properties as checkboxes ([a0ff575](https://github.com/samlfair/vowel/commit/a0ff575b33ad1acbed5c6962216b81e22410f893))
* rebuild editor settings on one row grid, add footnotes and a menubar ([1b44d3f](https://github.com/samlfair/vowel/commit/1b44d3fa40e5761ebde5093a25bf80f8305446f9))
* reorder a board's cards in a property the listing names with position ([b45a6b8](https://github.com/samlfair/vowel/commit/b45a6b8dede11c159de48dd03466bc2eab2c0253))
* show a reference to a page as its icon and title in the wiki layout ([9e52bc0](https://github.com/samlfair/vowel/commit/9e52bc0e95e6ec26fedc05e1f5a2e755469ff3fc))
* show mermaid blocks as diagrams, an x to remove a mark, boxless hosts ([fff764a](https://github.com/samlfair/vowel/commit/fff764a5a73a3a3da9a936c73fadce1538ff579c))
* show svedit's dashed markers between blocks ([fa616bf](https://github.com/samlfair/vowel/commit/fa616bfe26c050f8313f68e8e89d06ae7db34934))
* turn layouts into themes and show wiki cards as titles ([31a8e92](https://github.com/samlfair/vowel/commit/31a8e920a6d7d1c526e010434d57757836f79217))
* type any block as markdown, and open the block menu with cmd-slash ([38e2d33](https://github.com/samlfair/vowel/commit/38e2d339f9769decd3fe1b7d6a6abc4fe771b5b1))

### Bug Fixes

* close the preview-image browser when the process is signaled ([b2f331c](https://github.com/samlfair/vowel/commit/b2f331c7f4b15e054293f129a947946afac50bd0))
* cut a new page's file name to fit, without leading dots or spaces ([27b8881](https://github.com/samlfair/vowel/commit/27b8881fa5503d9652e65d61091d0c46be58751b))
* enlarge the editor's labels, keep the page list bar, call callouts alerts ([c2f878a](https://github.com/samlfair/vowel/commit/c2f878a7124f7e1341c84b2f735c5968d10e2330))
* infer a page's description from its first paragraph only ([d5dbd5d](https://github.com/samlfair/vowel/commit/d5dbd5d97927ede9e00d91d31e4a1424c9430da8))
* keyboard access, native dialogs and ime-safe enter in the editor ([015b05d](https://github.com/samlfair/vowel/commit/015b05d8f105f6250b9785f80081afe6a36f2305))
* lay the global nav's new-page button over its entry, without a delay ([38018c4](https://github.com/samlfair/vowel/commit/38018c4036360ef4a21dbe99bb9fae1101ec8df8))
* list the root on a generated homepage, read pages with empty blocks ([4f2f214](https://github.com/samlfair/vowel/commit/4f2f21481f90a9df1708366c57539a0066a88b52))
* wait for a stopped preview server, mark generated pages in the editor ([8d7bb24](https://github.com/samlfair/vowel/commit/8d7bb24ae9794c0c10230e159ff2bbe311263a5b))

### Reverts

* hide svedit's dashed markers between blocks again ([fffcc71](https://github.com/samlfair/vowel/commit/fffcc71aafba1678dfb12e4e05045ba9ed17ad4c))

## [0.9.0-beta.7](https://github.com/samlfair/vowel/compare/v0.9.0-beta.6...v0.9.0-beta.7) (2026-12-07)

### ⚠ BREAKING CHANGES

* draw the nav buttons as icons, rename nav sheets, add a static sidebar
* make both navs popovers, move social links into the local nav, use 120ch
* split the default theme from layout, and add blog, docs and wiki layouts

### Features

* draw the nav buttons as icons, rename nav sheets, add a static sidebar ([950c054](https://github.com/samlfair/vowel/commit/950c054579adb898c554e9a6e2e7afc0318dfa8d))
* label a page by its breadcrumb or file name, never its title ([cf91a02](https://github.com/samlfair/vowel/commit/cf91a02594b7675de7226f5e0adbd58259de7353))
* make both navs popovers, move social links into the local nav, use 120ch ([71cc26a](https://github.com/samlfair/vowel/commit/71cc26a473c0f97b155ce062b85ae75de8891fe3))
* make the local nav a popover and the global nav nested details ([c213a8b](https://github.com/samlfair/vowel/commit/c213a8b134a265ca689d3ad3f37d58c5e859bba7))
* make the wiki's global nav a drawer, held open from 120ch ([c3461d2](https://github.com/samlfair/vowel/commit/c3461d2e6b76e9b2c01b0fc68253a386ea6d02e5))
* mark the current page in both navs, and widen the wiki's page ([8095d91](https://github.com/samlfair/vowel/commit/8095d91f9627770b5018a689766b80b32d6e43a9))
* open the sidebars as a column from 120ch ([4f3c852](https://github.com/samlfair/vowel/commit/4f3c8525d255a52975c4d340c2930f4fc7dcff6c))
* show a page's icon beneath its title ([9946b38](https://github.com/samlfair/vowel/commit/9946b387b18317b0f97b23fc5ad8559a0e263c4e))
* split the default theme from layout, and add blog, docs and wiki layouts ([5f66c9e](https://github.com/samlfair/vowel/commit/5f66c9e9fe1fe17d42bb90ce77f93d3bdeca8116))

### Bug Fixes

* give the home page's main its own width, --width-home ([56b203f](https://github.com/samlfair/vowel/commit/56b203f8b7cc91b4d6984d51b0068271b3fb688e))

## [0.9.0-beta.6](https://github.com/samlfair/vowel/compare/v0.9.0-beta.5...v0.9.0-beta.6) (2026-12-04)

### ⚠ BREAKING CHANGES

* a card's title is its link, rel=bookmark, stretched over the card by the theme; a.link-preview is gone
* drop the footnote back-link's class, and draw its arrow as text, not an emoji
* every command is a word, its payload flags; --command and --payload are removed, and previewimage is preview-image
* give every card its title as its link
* the default theme's layout is nested flexbox: one column, the contents nav a sidebar in main, the global nav a site map
* the footnotes section is section[aria-label=Footnotes], without GFM's class and data attribute

### Features

* a card's title is its link, rel=bookmark, stretched over the card by the theme; a.link-preview is gone ([37131f3](https://github.com/samlfair/vowel/commit/37131f3a0e2c1a514ee6b29059eaf491810a7b40))
* a url to another site in the frontmatter renders as its link preview ([e4c0760](https://github.com/samlfair/vowel/commit/e4c076006e0a1db298a0f8be6190a043b8c8056c))
* add vowel previewimage, a live view of one page's preview image for designing its stylesheet ([a97f301](https://github.com/samlfair/vowel/commit/a97f301ba637da2b0409059a61e37e1aa2127636))
* every command is a word, its payload flags; --command and --payload are removed, and previewimage is preview-image ([3d53832](https://github.com/samlfair/vowel/commit/3d53832558388c1e7919e2a0f3225fba3a111f0f))
* give an SVG a PNG copy where a page needs a raster: og:image, and an apple-touch-icon ([0d34088](https://github.com/samlfair/vowel/commit/0d3408893daf6705c897c177f13bd83b505cf159))
* give every card its title as its link ([7127c7f](https://github.com/samlfair/vowel/commit/7127c7f2fefba69a928fea82e5f4e4f38a72c6ae))
* make a footnote that is only a url a link preview, shown as its title in the default theme ([60b4668](https://github.com/samlfair/vowel/commit/60b4668cba634d49b97bddd4ae0f1934132eb42a))
* read a footnote whose label is a source as a citation ([be8fabd](https://github.com/samlfair/vowel/commit/be8fabd7a6606046492b80fb594e179486c62b4f))
* shoutout: false in a settings.md or a page leaves out the footer's Made with Vowel ([204fced](https://github.com/samlfair/vowel/commit/204fced7f83e4b820710648c90048bf127dadee8))
* tag links are rel=tag, in the text and in the frontmatter ([7dabb67](https://github.com/samlfair/vowel/commit/7dabb6767919b47a05e3e705da6839a578cd5beb))
* the default theme's layout is nested flexbox: one column, the contents nav a sidebar in main, the global nav a site map ([f710f34](https://github.com/samlfair/vowel/commit/f710f34124bc571720f46cb36e4a2ea8a90a32fe))
* vowel init asks for preview images, a markdown mirror and an AT Protocol DID ([75d0406](https://github.com/samlfair/vowel/commit/75d0406ed75c871508bfdb455ee97fb4d7a4d1d7))

### Bug Fixes

* --reset removes the database's -wal and -shm files, and works with export, check, previewimage and --command ([9b01cdf](https://github.com/samlfair/vowel/commit/9b01cdfd0254cfab81b2650914b3cc877aa8badd))
* a date or an image between a description paragraph and its rule is still metadata ([a8718e6](https://github.com/samlfair/vowel/commit/a8718e66ad07c889b73f9ac3f47ddf67de06634b))
* a page's own image is its og:image rather than its preview image, and an SVG image: renders as its hero ([bf656df](https://github.com/samlfair/vowel/commit/bf656df635f24028df9aa3d4f15118501f0acce3))
* drop the footnote back-link's class, and draw its arrow as text, not an emoji ([b2f512e](https://github.com/samlfair/vowel/commit/b2f512e4938bbf0a73d6c622180a354e0978dc71))
* follow the reader's text size instead of a fixed 16px root ([b0912e7](https://github.com/samlfair/vowel/commit/b0912e76f585190701b60ea692c1b36ed008dc7e))
* lay out only a page with a contents nav as a grid ([312da1e](https://github.com/samlfair/vowel/commit/312da1e3e66c8e99a908237ecc5f70b32ce3233a))
* previewimage reloads on a save through a temporary file, without the site-changed notice ([c1f4d5e](https://github.com/samlfair/vowel/commit/c1f4d5e1d9da716308dfa4fd45d304b84f1a8e25))
* set the contents nav beside the content in a grid on a wide screen ([9a02696](https://github.com/samlfair/vowel/commit/9a026962e17d1790f36c1532247d61cd0f6b2478))
* space cards in frontmatter values and paragraphs in footnotes and loose list items ([9ea07d5](https://github.com/samlfair/vowel/commit/9ea07d5ed64f8514b2f6a8d99590303eeaf11193))
* the contents nav renders in place, without sticking or a maximum height ([913d218](https://github.com/samlfair/vowel/commit/913d2187ea39cea51b3a24bb03fa92411900aeba))
* the default preview image leaves no empty logo slot when the site has no logo ([b66b398](https://github.com/samlfair/vowel/commit/b66b398e238e4bd94ff407e9b999f0e1a984e557))
* the default preview image's date is beneath the title, not above it ([de1d8a6](https://github.com/samlfair/vowel/commit/de1d8a68cdac7b34cb0f3dc99e64101332cce64d))
* the footnotes section is section[aria-label=Footnotes], without GFM's class and data attribute ([c6e51bd](https://github.com/samlfair/vowel/commit/c6e51bdff2e538fcf6a3ae7eedf94e4b3d231708))
* update votive dependency ([f536182](https://github.com/samlfair/vowel/commit/f536182349b78f57e02fe182d4beb13281689e55))
* wrap a long breadcrumb trail on words, like a sentence ([c7f33e7](https://github.com/samlfair/vowel/commit/c7f33e73310f1ff9f94764d8e77b336225bb0810))
* wrap the site's name under its logo when the header is narrow ([f592b80](https://github.com/samlfair/vowel/commit/f592b808bb259bc7b3eae6f467bb246a9509b6b9))
* write an unresolved path into a secret folder as /404 ([99fe545](https://github.com/samlfair/vowel/commit/99fe545769447f5b4afe2c815bac77b6aebf7a47))

## [0.9.0-beta.5](https://github.com/samlfair/vowel/compare/v0.9.0-beta.4...v0.9.0-beta.5) (2026-12-01)

### ⚠ BREAKING CHANGES

* start the header nav with the home page, and render it from two links like the other navs

### Features

* start the header nav with the home page, and render it from two links like the other navs ([4df2f2d](https://github.com/samlfair/vowel/commit/4df2f2dcad2ae29e7eabdd0c8ff1d4c34575d3b7))

### Bug Fixes

* give the pages of a folder of hidden pages the header nav and the project's stylesheets ([fad3911](https://github.com/samlfair/vowel/commit/fad391199ee659584a896fb7aa54255f67b4fa58))

## [0.9.0-beta.4](https://github.com/samlfair/vowel/compare/v0.9.0-beta.3...v0.9.0-beta.4) (2026-11-27)

### Bug Fixes

* measure fluid headings against the viewport, so no container collapses a grid ([a1220fe](https://github.com/samlfair/vowel/commit/a1220fe417086361ecf68717b47e88d3e0b6e547))
* resolve a link preview's relative image against the page's url ([b87bf68](https://github.com/samlfair/vowel/commit/b87bf681e6875d27cae82121eae82502709e3e68))

## [0.9.0-beta.3](https://github.com/samlfair/vowel/compare/v0.9.0-beta.2...v0.9.0-beta.3) (2026-11-27)

### Features

* AT Protocol interactions, with semantic markup and a fetch that survives rate limits ([e015c3d](https://github.com/samlfair/vowel/commit/e015c3d404042222bc4a04f80dcc40dfb52070e8))
* interactions keep whole records, render reliable facets, name each kind and link authors ([3f095eb](https://github.com/samlfair/vowel/commit/3f095eb56f42b78717f527ed26babe3ed086770b))
* link every interaction's author to their bsky.app profile ([d587f2c](https://github.com/samlfair/vowel/commit/d587f2c2c684928aba5cb4d226d20d8c323e667a))

### Bug Fixes

* crop a link preview's image to 1.91:1 ([59490e0](https://github.com/samlfair/vowel/commit/59490e0b91e7c62487218a4f6b98eddd15a07472))
* link an interaction's author to its record, and count each kind in its heading ([94dcd36](https://github.com/samlfair/vowel/commit/94dcd36f5fcf05d67503038f9bd1039af75571d0))
* name interaction kinds in CSS, keep app URLs in one table, and fetch 20 per kind ([8497d4b](https://github.com/samlfair/vowel/commit/8497d4b3d9f9bdd148c3f951131c3ddc08a315e6))
* name the server a lexicon couldn't be fetched from ([f531c81](https://github.com/samlfair/vowel/commit/f531c81c9efbe2b7d7ca7c8812551cfca36ee8cb))
* say once when the content lexicon couldn't be loaded ([206b789](https://github.com/samlfair/vowel/commit/206b789300ec674b0e8541be918cb5318d5121ed))
* space a wrapped dl's rows and pad interaction chips evenly ([e12d627](https://github.com/samlfair/vowel/commit/e12d627c73878ae1ddad161255afd2f7eea2378d))

## [0.9.0-beta.2](https://github.com/samlfair/vowel/compare/v0.9.0-beta.1...v0.9.0-beta.2) (2026-11-26)

### Bug Fixes

* never show a page's published key ([b842459](https://github.com/samlfair/vowel/commit/b842459b4cd728bc692fb219abbe7ad72888187f))

## [0.9.0-beta.1](https://github.com/samlfair/vowel/compare/v0.8.1...v0.9.0-beta.1) (2026-11-26)

### ⚠ BREAKING CHANGES

* a hero image has an empty alt, or image_alt; a card keeps the alt of an image from the text
* a page shows only the author's own frontmatter keys
* cards show the page's frontmatter by default, and ?properties picks what a card shows
* demoting a stray # demotes every heading below the title
* every image Vowel places carries --url-source
* give footnotes no heading: the section is labeled, and references no longer point at it
* links are urls; cards and listings take source paths, with ~/ from the root; bare frontmatter paths are relative
* listing classes follow the class rule: listing, folder_blog, count_5, tag_design, view_table, property_title
* one ascending order for every list, by position, date, inferred position and title, with ?ordering and ?reverse
* render a link preview as a card, the shape of a page's, and mark it external
* twelve shades per color, and the default theme renumbered to them
* wrap the site's name in the header's home link in a b, so CSS can select it

### Features

* ?content=true shows each listed page's content in its card ([228371a](https://github.com/samlfair/vowel/commit/228371afc4b8654700f2519cbf1759a607380f2a))
* `preview_images: true` draws preview images in Vowel's own style ([a1f28e2](https://github.com/samlfair/vowel/commit/a1f28e2f01a4af348643c8f1585a560c26716507))
* a frontmatter value that names a page renders as its card ([cfa158a](https://github.com/samlfair/vowel/commit/cfa158aa8d901caff0aee7a8b4d9a3832840da2a))
* a hero image has an empty alt, or image_alt; a card keeps the alt of an image from the text ([bd6db00](https://github.com/samlfair/vowel/commit/bd6db0057efe62db8a85110d48adace9bf6e5363))
* cards show the page's frontmatter by default, and ?properties picks what a card shows ([22e5da7](https://github.com/samlfair/vowel/commit/22e5da73085e231a924d2a4921e171ce6ad29427))
* cross-fade between pages with a view transition ([233d29f](https://github.com/samlfair/vowel/commit/233d29f893e5c00fc8e05a8c729947bd2ca0d8a7))
* every image Vowel places carries --url-source ([492328b](https://github.com/samlfair/vowel/commit/492328bc0fa034ce4795f86ae9b923afcd5531fe))
* fetch AT Protocol responses to each page through Constellation, and show them ([cf0eea6](https://github.com/samlfair/vowel/commit/cf0eea6352f73dfb2a7852fd80c4f24650902e38))
* fluid headings: the step above body text scales with the text column, half of it on a phone ([5a41c43](https://github.com/samlfair/vowel/commit/5a41c431c71e8cc5822f0803ee9094363f1f6852))
* highlight ~/ directive paths in markdown code ([61dcc52](https://github.com/samlfair/vowel/commit/61dcc52f72c7dc7a632459c045db2489f9474dac))
* links are urls; cards and listings take source paths, with ~/ from the root; bare frontmatter paths are relative ([45aa906](https://github.com/samlfair/vowel/commit/45aa9065059bf570de51c6ee218c4140a91dd338))
* list notices in vowel check without failing it, for settings left to fill in ([71994da](https://github.com/samlfair/vowel/commit/71994daa0a24c391c55a3388e3a4710bfc64f3d1))
* listing classes follow the class rule: listing, folder_blog, count_5, tag_design, view_table, property_title ([d85a58c](https://github.com/samlfair/vowel/commit/d85a58c40809d3a23b0ae45f324b10ba64c4c6e3))
* one ascending order for every list, by position, date, inferred position and title, with ?ordering and ?reverse ([c25cb06](https://github.com/samlfair/vowel/commit/c25cb06c3a9b84fb2f4e599ecd2dc762dac7b11f))
* order buttons, the pages before and after, in a folder with a numerical order ([967022f](https://github.com/samlfair/vowel/commit/967022f5b75024097d718b8f5ffff00b6aa2333d))
* prerender the site's own links on hover with speculation rules ([d5253ad](https://github.com/samlfair/vowel/commit/d5253adb66a1eaa54ffab234016dad8b550615b5))
* preview images, drawn from each page in the author's CSS ([243fa1e](https://github.com/samlfair/vowel/commit/243fa1e4af3e082309e7d8cde023e1e6c824bbdb))
* publish blob fields from project files and strongRef fields from record urls ([a6bab0c](https://github.com/samlfair/vowel/commit/a6bab0c32e853419e4970810738a598206f4d44a))
* render a link preview as a card, the shape of a page's, and mark it external ([2e40fc2](https://github.com/samlfair/vowel/commit/2e40fc26379e3b8e0430f63c8e6d5c995a201356))
* render the header menu from one link, so a site's first page is in it ([c2bca25](https://github.com/samlfair/vowel/commit/c2bca2526f91f75a984ed8efb6f5309cd82d10bf))
* scale the homepage slogan with the text column, as the headings are ([6a78910](https://github.com/samlfair/vowel/commit/6a789104a4e5f8df6294e269823c94979832650c))
* show frontmatter properties in the default theme ([dfdb8bf](https://github.com/samlfair/vowel/commit/dfdb8bfe59b1515705edd5e56a3c8c552af45b70))
* style keyboard focus with :focus-visible ([6009cc9](https://github.com/samlfair/vowel/commit/6009cc90f3d6a8ce3db3ea15766b447927d01cf7))
* style the order buttons in the default theme ([ab9abcf](https://github.com/samlfair/vowel/commit/ab9abcfef41740afc4f37a79dbf44900e1ad5d68))
* style titled code blocks and color the scrollbars ([dc77ad1](https://github.com/samlfair/vowel/commit/dc77ad183585eec07d61b3e3d80d3985bb5dbfdd))
* the wizard asks for Bluesky and GitHub, with Vowel placeholders and icons, and writes an About page ([841228e](https://github.com/samlfair/vowel/commit/841228e0efab29539417258df27a3019229b80d7))
* the wizard offers a styles.css of the theme's settable variables ([fec30df](https://github.com/samlfair/vowel/commit/fec30df6e04f8e191470c18e2533e8dea5f3afb2))
* twelve shades per color, and the default theme renumbered to them ([38bf852](https://github.com/samlfair/vowel/commit/38bf852d6d917f7cb83a525c8b0e89758a1d7cbc))
* underline links in the text with a thick, soft line ([c34a26f](https://github.com/samlfair/vowel/commit/c34a26f489ca56ffe74a37622a33918a9ade810b))
* use the logo as the favicon, as a square png copy for a png or jpeg ([c48a01b](https://github.com/samlfair/vowel/commit/c48a01b37c446247e3f497cf1604486679a3a38a))
* wrap the site's name in the header's home link in a b, so CSS can select it ([17a2ff0](https://github.com/samlfair/vowel/commit/17a2ff0dba85d7406b9df63c89df71481060d8a9))

### Bug Fixes

* a page shows only the author's own frontmatter keys ([91247fc](https://github.com/samlfair/vowel/commit/91247fc34ec7a9f6e2f813bc5ce904ba2cd4b3dd))
* a preview image inherits no stylesheets, only the theme's variables ([9eb08e7](https://github.com/samlfair/vowel/commit/9eb08e7c6daa06e693f7dc03f174019622187de0))
* a preview image shows the page's metadata, not its content ([234b7ee](https://github.com/samlfair/vowel/commit/234b7eef6062723308c118d5c590cc9d49bd3765))
* bring links, highlights, code colors and labels to 4.5:1 in both schemes, and check code colors again ([a6314e0](https://github.com/samlfair/vowel/commit/a6314e0e6b6ebeab3e37e2d27692b79c54168fc6))
* demoting a stray # demotes every heading below the title ([ca1ceab](https://github.com/samlfair/vowel/commit/ca1ceabd55ecf4399205c93acb912656f70a9798))
* draw social link icons in the system link color in forced colors ([79979bb](https://github.com/samlfair/vowel/commit/79979bb7ce31b6ecc338fdf8086851a21056fc36))
* drop the logo aria-labels that contradict their empty alt, and render the wordmark ([3af7b56](https://github.com/samlfair/vowel/commit/3af7b569425c77ace584585ee23a67583dc0611b))
* give footnotes no heading: the section is labeled, and references no longer point at it ([5dca904](https://github.com/samlfair/vowel/commit/5dca90492a4931d2425f59caca61bfb2d53ef19d))
* hide the homepage title visually, not from screen readers ([2dd35d0](https://github.com/samlfair/vowel/commit/2dd35d0ea78989f94b000346eedfe1d53337fce4))
* images, fonts and assets return their bytes from their reads ([4466b1f](https://github.com/samlfair/vowel/commit/4466b1f02c6b2bd62d16b84e463dffbaedd0a9e3))
* keep a short page's footer at the bottom of the screen ([66526e7](https://github.com/samlfair/vowel/commit/66526e7b0b097d3b59b035a66237864d07049dea))
* keep decorative generated content from being read aloud ([2d30abf](https://github.com/samlfair/vowel/commit/2d30abf7cca6268db6f498296a003836f8ec45f1))
* keep social link icons visible in forced colors ([0918332](https://github.com/samlfair/vowel/commit/09183327e10d5fdf5eaae7eabb8ac2c2892b2353))
* keep the site's name at its link's weight ([55523bc](https://github.com/samlfair/vowel/commit/55523bc50b714a356395e339f1d02e8d0730573e))
* keep the type attribute off img ([5709f10](https://github.com/samlfair/vowel/commit/5709f10cc39d0cf4ed6ab27b61990e6edafbd9b1))
* let a long breadcrumb trail wrap, between crumbs and within one ([85e0bbb](https://github.com/samlfair/vowel/commit/85e0bbbdb57a1ab1846b3aa2992b8c97f95d2397))
* make og:image an absolute url ([335301c](https://github.com/samlfair/vowel/commit/335301c6c3da5fb1054fa15a564b705fbf221a0f))
* make the two layouts meet without overlapping, with media query ranges ([6d588fd](https://github.com/samlfair/vowel/commit/6d588fd8c8d4d2bd7cf198eb5d57af9e38603626))
* never enlarge an image to make its derivatives ([0b0126c](https://github.com/samlfair/vowel/commit/0b0126c57227c776c7f4c6a583535d29004e1539))
* put colors.css in a cascade layer, and declare one full layer order in every theme sheet ([838a1a9](https://github.com/samlfair/vowel/commit/838a1a992a86599ab99de6eb6919746794084c7a))
* remove the x-ua-compatible meta tag ([1833a3d](https://github.com/samlfair/vowel/commit/1833a3de2c350811d89a7f6de90a55fc8e44cbf3))
* render a card's url properties as text, since a card is a link ([1f796d1](https://github.com/samlfair/vowel/commit/1f796d1a0e8a195505a835f22a514d5ef7475ab5))
* reserve the scrollbar's gutter in the default theme instead of forcing a scrollbar in the reset ([6ec4b90](https://github.com/samlfair/vowel/commit/6ec4b907bfb34e897b66b4348bbb2c70437f273d))
* show a date as its own day west of UTC ([b3b969d](https://github.com/samlfair/vowel/commit/b3b969d1ade6fe0884a0d5afe14bc38b61c00ffc))
* size the body to the small viewport, not 100vh ([c522f29](https://github.com/samlfair/vowel/commit/c522f291f519250d30d4aa4345a15199f2a34c55))
* write the doctype with its space ([1819975](https://github.com/samlfair/vowel/commit/1819975bf995347b34be934a7cda58e1a72d43ca))

### Performance Improvements

* skip laying out listing cards until they are near the viewport ([f61f392](https://github.com/samlfair/vowel/commit/f61f3922515e23bc6580bbbdc9da30748df74745))

## [0.8.1](https://github.com/samlfair/vowel/compare/v0.8.0...v0.8.1) (2026-11-07)

### ⚠ BREAKING CHANGES

* add prefixed to heading ids, add classes to navs and figures, set external links to open in new tabs, and add a new css variable for font sizes

### Features

* add meta generator tag naming vowel ([cd29691](https://github.com/samlfair/vowel/commit/cd296919b57af3f4484861e0b2b3839141f7cb62))
* add prefixed to heading ids, add classes to navs and figures, set external links to open in new tabs, and add a new css variable for font sizes ([c842a3a](https://github.com/samlfair/vowel/commit/c842a3ac100148b8d36e0825eefb3e9051382c1f))
* allow titles on code blocks ([5e1e3ea](https://github.com/samlfair/vowel/commit/5e1e3eac25ab100f595a4495a075f6f957bbc2c2))
* roll syntax highlighting colors into variables ([9b82e6a](https://github.com/samlfair/vowel/commit/9b82e6ada49598f753b5915dbc210fe199eaef21))

### Bug Fixes

* add accessible labels for navs ([d5ab495](https://github.com/samlfair/vowel/commit/d5ab495506dd2b7be94c68dfdc2256b0cf792a17))

### Performance Improvements

* optimize js bundle in development ([a29c2e3](https://github.com/samlfair/vowel/commit/a29c2e39b23dab4ebd5a4b91b553a1d15d7b4b56))
