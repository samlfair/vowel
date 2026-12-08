// The properties Vowel reads, for the editor: how each is edited (its
// kind), what a new one starts as (`default`) and what Vowel does when
// it isn't set (`fallback`, shown but not written). A key's label is
// its name in sentence case (`labelFor`). A `description`, where one is
// written here, shows under the key's field; none is written yet.
//
// Root-only settings (`root`) aren't offered in a folder's settings.md.

export const PAGE_PROPERTIES = [
  { key: "description", kind: "long" },
  { key: "date", kind: "date" },
  { key: "tags", kind: "tags" },
  { key: "status", kind: "select", options: ["published", "draft", "hidden"], default: "draft" },
  { key: "slogan", kind: "text" },
  { key: "image", kind: "text" },
  { key: "image_alt", kind: "text" },
  { key: "icon", kind: "text" },
  { key: "breadcrumb", kind: "text" },
  { key: "aliases", kind: "tags" },
  { key: "styles", kind: "tags" },
  { key: "position", kind: "number" },
  { key: "html_file", kind: "boolean", default: false },
  { key: "local_nav_item", kind: "boolean", default: false },
  { key: "global_nav_item", kind: "boolean", default: false },
  { key: "rss_item", kind: "boolean", default: false },
  { key: "sitemap_item", kind: "boolean", default: false },
  { key: "markdown_mirror", kind: "boolean", default: true },
  { key: "shoutout", kind: "boolean", default: false }
]

export const SETTINGS_PROPERTIES = [
  { key: "name", kind: "text", root: true },
  { key: "domain", kind: "text", root: true },
  { key: "author", kind: "text" },
  { key: "layout", kind: "select", options: ["blog", "docs", "wiki"], fallback: "blog" },
  { key: "theme", kind: "theme", fallback: "default" },
  { key: "logo", kind: "text" },
  { key: "wordmark", kind: "text" },
  { key: "icon", kind: "text" },
  { key: "fallback_image", kind: "text" },
  { key: "social_links", kind: "objects", properties: [{ key: "label", kind: "text" }, { key: "url", kind: "text" }, { key: "icon", kind: "text" }] },
  { key: "styles", kind: "tags" },
  { key: "shoutout", kind: "boolean", fallback: true },
  { key: "markdown_mirror", kind: "boolean", fallback: false, root: true },
  { key: "preview_images", kind: "boolean", fallback: false, root: true },
  { key: "feed_limit", kind: "number", fallback: 20, root: true },
  { key: "robots", kind: "object", root: true, properties: [{ key: "ai", kind: "boolean", fallback: false }, { key: "images", kind: "boolean", fallback: false }, { key: "search", kind: "boolean", fallback: true }, { key: "all", kind: "boolean", fallback: true }] },
  { key: "atproto_did", kind: "text", root: true },
  { key: "atproto_pds", kind: "text", root: true },
  { key: "atproto_lexicon", kind: "text" },
  { key: "atproto_content", kind: "text" },
  { key: "atproto_interactions", kind: "tags", root: true },
  { key: "atproto_hide", kind: "tags", root: true },
  { key: "atproto_publication", kind: "object", root: true, properties: [{ key: "description", kind: "long" }, { key: "icon", kind: "text" }] },
  { key: "cloudflare_project", kind: "text", root: true }
]

/** The theme's names, for its `name`. */
export const THEMES = ["default", "reset", "typography"]

/**
 * A key's label: its name in sentence case, `html_file` "Html file".
 * @param {string} key
 */
export function labelFor(key) {
  const words = String(key).replace(/[_-]+/g, " ").trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}
