import { h } from "hastscript"
import { imageSizes } from "../../utils.js"
import { imageURL } from "./image.js"
import { isExternalURL, externalProperties } from "./externalLinks.js"

/**
 * Social links, from the `social_links` setting:
 *
 *   social_links:
 *     - label: GitHub
 *       url: https://github.com/samlfair
 *       icon: /icons/github.svg
 *     - label: Bluesky
 *       url: https://bsky.app/profile/littlefair.ca
 *
 * `icon` is a URL path from the root (`/x.svg`; `x.svg` means the same);
 * `./x.svg` is the settings file's own folder. Resolved at read, in
 * plugins/markdown/frontmatter.js, like `logo` and `icon`.
 *
 * A leaf overrides: the nearest folder that declares the label supplies
 * the whole list, and nothing above it contributes. That is the one
 * resolution `settings.lastNonNull()` cannot give for an array-valued
 * label - it would hand back the last *link* at the deciding level -
 * so the deciding slot is found from the raw sequence.
 *
 * No built-in icons, by decision: an author who wants one drops the SVG
 * in the project and names it. With an icon the label is the image's
 * alt text; without one it is the link text. The icon's <img> carries
 * its own url as `--url-source`, as every image Vowel places does,
 * so the stylesheet can mask it in `currentColor`.
 * `rel="me"` is the identity-link convention (IndieAuth, Mastodon
 * verification) and costs nothing.
 */

const LABEL = "fm_social_links"

/**
 * The nearest folder's whole list, or [].
 * @param {any} settings - the folder-scoped view
 * @returns {Array<{label?: string, url?: string, icon?: string}>}
 */
function socialLinks(settings) {
  const slots = settings?.raw?.(LABEL) ?? []
  const decided = slots.findLast(slot => slot?.length)
  return (decided ?? []).filter(link => link && typeof link === "object" && link.url)
}

/**
 * A `<nav>` of the links, for the footer, or null when there are none.
 * @param {any} settings
 * @param {import("votive").PluginAPI} api
 */
function socialLinksNav(settings, api) {
  const list = socialLinksList(settings, api)
  return list && h("nav", { "aria-label": "Social links" }, list)
}

/**
 * A `<ul>` of the links, labeled "Social links", or null when there are
 * none. The header's is in the local nav (per Sam, Dec 7), so they are in
 * the menu wherever a layout makes the nav one.
 * @param {any} settings
 * @param {import("votive").PluginAPI} api
 * @param {object} [properties] - the list's own, such as its label
 */
function socialLinksList(settings, api, properties = {}) {
  const links = socialLinks(settings)
  if (!links.length) return null
  const domain = settings?.lastNonNull?.("fm_domain")

  return h("ul", properties, links.map(({ label, url, icon }) => {
    const text = label ?? url
    // A URL path from the root, resolved at read (frontmatter.js); a
    // png or jpeg's smallest derivative, since the original is not
    // published (image.js).
    const iconURL = icon ? imageURL(String(icon), api, imageSizes[0]) : null
    const image = iconURL && h("img", { src: iconURL, alt: text, style: `--url-source: url("${iconURL}")` })
    const linkProperties = { href: url, rel: "me" }
    return h("li", h("a", isExternalURL(url, domain) ? externalProperties(linkProperties) : linkProperties, image || text))
  }))
}

export { socialLinks, socialLinksNav, socialLinksList }
