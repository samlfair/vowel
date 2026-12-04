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
