// The properties Vowel reads, offered when adding one: a page's
// frontmatter and a settings.md's. A key not listed is still the
// author's to add (it renders as a <dl> on the page).

export const PAGE_PROPERTIES = [
  { key: "description", label: "Description", kind: "long", hint: "A summary for cards, feeds and link previews" },
  { key: "date", label: "Date", kind: "date", hint: "When the page was published" },
  { key: "tags", label: "Tags", kind: "tags", hint: "Each tag gets a page listing what has it" },
  { key: "status", label: "Status", kind: "select", options: ["published", "draft", "hidden"], default: "draft", hint: "A draft isn't built; a hidden page is built but listed nowhere" },
  { key: "slogan", label: "Slogan", kind: "text", hint: "A line under the title" },
  { key: "image", label: "Image", kind: "text", hint: "A path to the page's image, for cards and link previews" },
  { key: "icon", label: "Icon", kind: "text", hint: "An emoji, or a path to an image, shown beneath the title" },
  { key: "breadcrumb", label: "Label", kind: "text", hint: "The page's name in menus and breadcrumbs" },
  { key: "aliases", label: "Aliases", kind: "tags", hint: "Other names a [[wikilink]] can find it by" },
  { key: "styles", label: "Stylesheets", kind: "tags", hint: "Stylesheets for this page alone" },
  { key: "position", label: "Position", kind: "number", hint: "Its place among its siblings" },
  { key: "html_file", label: "Publish page", kind: "boolean", default: false, hint: "Off: listed, but with no page of its own" },
  { key: "local_nav_item", label: "In the header menu", kind: "boolean", default: false },
  { key: "global_nav_item", label: "In the site menu", kind: "boolean", default: false },
  { key: "markdown_mirror", label: "Markdown copy", kind: "boolean", hint: "Also publish the page as markdown" },
  { key: "shoutout", label: "Made with Vowel", kind: "boolean", default: false }
]

export const SETTINGS_PROPERTIES = [
  { key: "name", label: "Site name", kind: "text", hint: "Shown in the header of every page (root only)" },
  { key: "domain", label: "Domain", kind: "text", hint: "Needed for the sitemap and the feed" },
  { key: "author", label: "Author", kind: "text" },
  { key: "layout", label: "Layout", kind: "select", options: ["blog", "docs", "wiki"], default: "wiki", hint: "Where the menus go" },
  { key: "theme", label: "Theme", kind: "yaml", default: { name: "default" }, hint: "default, reset or typography, or {name, colors}" },
  { key: "logo", label: "Logo", kind: "text", hint: "A path to an image" },
  { key: "wordmark", label: "Wordmark", kind: "text", hint: "A path to an image" },
  { key: "icon", label: "Favicon", kind: "text", hint: "An emoji, or a path to an image" },
  { key: "fallback_image", label: "Fallback image", kind: "text", hint: "For pages without one" },
  { key: "social_links", label: "Social links", kind: "yaml", default: [{ label: "Bluesky", url: "https://bsky.app/profile/" }] },
  { key: "styles", label: "Stylesheets", kind: "tags", hint: "Linked on every page in this folder" },
  { key: "markdown_mirror", label: "Markdown copies", kind: "boolean" },
  { key: "preview_images", label: "Preview images", kind: "boolean" },
  { key: "feed_limit", label: "Feed length", kind: "number", default: 20 },
  { key: "shoutout", label: "Made with Vowel", kind: "boolean", default: false },
  { key: "robots", label: "Robots", kind: "yaml", default: { ai: false } },
  { key: "atproto_did", label: "AT Protocol DID", kind: "text" },
  { key: "cloudflare_project", label: "Cloudflare project", kind: "text" }
]
