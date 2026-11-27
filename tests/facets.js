import test from "node:test"
import assert from "node:assert/strict"
import { toHtml } from "hast-util-to-html"
import { richText } from "../plugins/atproto/facets.js"

/**
 * A record's facets (plugins/atproto/facets.js): used only when every
 * one is reliable (per Sam, Nov 27). Offsets are UTF-8 bytes, as the
 * protocol counts them, so each test builds them with Buffer.byteLength.
 */

/** A facet over `part` in `text`, with these features. */
function facetOver(text, part, ...features) {
  const at = text.indexOf(part)
  const byteStart = Buffer.byteLength(text.slice(0, at))
  return { index: { byteStart, byteEnd: byteStart + Buffer.byteLength(part) }, features }
}

const link = (uri, type = "app.bsky.richtext.facet#link") => ({ $type: type, uri })
const html = ({ nodes }) => toHtml({ type: "root", children: nodes })

test("facets: a link becomes a link, with the text around it kept", () => {
  const text = "Read vowel.cc/blog/hello-w... today"
  const result = richText(text, [facetOver(text, "vowel.cc/blog/hello-w...", link("https://vowel.cc/blog/hello-world"))])
  assert.equal(result.faceted, true)
  assert.equal(html(result), '<p>Read <a href="https://vowel.cc/blog/hello-world" target="_blank" rel="external noopener noreferrer">vowel.cc/blog/hello-w...</a> today</p>')
})

test("facets: offsets are bytes, so text after an emoji or an accented letter is cut in the right place", () => {
  const text = "Café 🎉 at example.com, ✓"
  const result = richText(text, [facetOver(text, "example.com", link("https://example.com"))])
  assert.equal(html(result), '<p>Café 🎉 at <a href="https://example.com" target="_blank" rel="external noopener noreferrer">example.com</a>, ✓</p>')
})

test("facets: a feature is read by its name, in any lexicon; a mention links the account, from any lexicon", () => {
  const text = "Hi @someone and @other, see notes #design"
  const result = richText(text, [
    facetOver(text, "@someone", { $type: "app.bsky.richtext.facet#mention", did: "did:plc:someone" }),
    facetOver(text, "@other", { $type: "pub.leaflet.richtext.facet#mention", did: "did:plc:other" }),
    facetOver(text, "notes", link("https://notes.example", "pub.leaflet.richtext.facet#link")),
    facetOver(text, "#design", { $type: "app.bsky.richtext.facet#tag", tag: "design" })
  ])
  assert.equal(html(result), '<p>Hi <a href="https://bsky.app/profile/did:plc:someone" target="_blank" rel="external noopener noreferrer">@someone</a> and <a href="https://bsky.app/profile/did:plc:other" target="_blank" rel="external noopener noreferrer">@other</a>, see <a href="https://notes.example" target="_blank" rel="external noopener noreferrer">notes</a> #design</p>')
})

test("facets: only a web address is linked", () => {
  const text = "click me"
  assert.equal(html(richText(text, [facetOver(text, "click", link("javascript:alert(1)"))])), "<p>click me</p>")
  assert.equal(html(richText(text, [facetOver(text, "click", link("at://did:plc:x/app.bsky.feed.post/1"))])), "<p>click me</p>")
})

test("facets: one unreliable facet and none are used - the plain text instead", () => {
  const text = "A 🎉 party at example.com"
  const good = facetOver(text, "example.com", link("https://example.com"))
  const emoji = Buffer.byteLength("A ")
  const cases = {
    "a range that splits an emoji": { index: { byteStart: emoji + 1, byteEnd: emoji + 3 }, features: [link("https://x.example")] },
    "a range past the end": { index: { byteStart: 2, byteEnd: 999 }, features: [link("https://x.example")] },
    "an empty range": { index: { byteStart: 4, byteEnd: 4 }, features: [link("https://x.example")] },
    "a range that isn't whole numbers": { index: { byteStart: 1.5, byteEnd: 3 }, features: [link("https://x.example")] },
    "overlapping ranges": { index: { byteStart: good.index.byteStart + 2, byteEnd: good.index.byteEnd }, features: [link("https://x.example")] },
    "no features": { index: { byteStart: 0, byteEnd: 1 }, features: [] },
    "a feature with no $type": { index: { byteStart: 0, byteEnd: 1 }, features: [{ uri: "https://x.example" }] }
  }
  for (const [name, bad] of Object.entries(cases)) {
    const result = richText(text, [good, bad])
    assert.equal(result.faceted, false, name)
    assert.equal(html(result), "<p>A 🎉 party at example.com</p>", name)
  }
  assert.equal(richText(text, "not a list").faceted, false)
})

test("facets: paragraphs and line breaks survive, around and between links", () => {
  const text = "First line\nsecond line\n\nThird, with example.com\n\n\nFourth"
  const result = richText(text, [facetOver(text, "example.com", link("https://example.com"))])
  assert.equal(html(result), '<p>First line<br>second line</p><p>Third, with <a href="https://example.com" target="_blank" rel="external noopener noreferrer">example.com</a></p><p>Fourth</p>')
  assert.equal(html(richText("Plain\n\nText", undefined)), "<p>Plain</p><p>Text</p>")
})

test("facets: facets given out of order are used in order", () => {
  const text = "one two"
  const result = richText(text, [facetOver(text, "two", link("https://two.example")), facetOver(text, "one", link("https://one.example"))])
  assert.equal(result.faceted, true)
  assert.match(html(result), /^<p><a href="https:\/\/one\.example"[^>]*>one<\/a> <a href="https:\/\/two\.example"[^>]*>two<\/a><\/p>$/)
})
