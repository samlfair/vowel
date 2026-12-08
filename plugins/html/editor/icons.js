// The editor's icons: Radix's (https://www.radix-ui.com/icons), 15 by
// 15, drawn in currentColor. Each is SVG markup for {@html}; see
// react-shim.js for how the React components become markup.
import {
  GearIcon, PlusIcon, FileIcon, FilePlusIcon, DotsHorizontalIcon, Cross2Icon,
  TextIcon, CalendarIcon, CheckboxIcon, ListBulletIcon, CodeIcon, TextAlignLeftIcon,
  ComponentInstanceIcon, Link2Icon, ImageIcon, ValueIcon, DragHandleDots2Icon,
  ChevronDownIcon, ChevronRightIcon, TrashIcon, CopyIcon, Pencil1Icon, ReaderIcon,
  ArchiveIcon, TableIcon, ViewVerticalIcon, InfoCircledIcon, CheckCircledIcon,
  ExclamationTriangleIcon, Share1Icon, QuoteIcon, HeadingIcon, DividerHorizontalIcon,
  LayoutIcon, MixerHorizontalIcon
} from "@radix-ui/react-icons"

const ATTRIBUTES = { fillRule: "fill-rule", clipRule: "clip-rule", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin" }
const escapeAttribute = (value) => String(value).replaceAll("&", "&amp;").replaceAll("\"", "&quot;")

function markup(node) {
  if (node === null || node === undefined || node === false) return ""
  if (typeof node !== "object") return String(node)
  if (Array.isArray(node)) return node.map(markup).join("")
  const attributes = Object.entries(node.props)
    .filter(([name, value]) => name !== "ref" && name !== "children" && value !== undefined && value !== null)
    .map(([name, value]) => ` ${ATTRIBUTES[name] ?? name}="${escapeAttribute(value)}"`)
    .join("")
  return `<${node.tag}${attributes}>${markup(node.children)}</${node.tag}>`
}

/** An icon's SVG: decorative, so hidden from assistive technology. */
const svg = (Icon) => markup(Icon.render({ "aria-hidden": "true", focusable: "false", class: "vowel-icon" }, null))

export const ICONS = {
  gear: svg(GearIcon),
  plus: svg(PlusIcon),
  file: svg(FileIcon),
  filePlus: svg(FilePlusIcon),
  folderPlus: svg(ArchiveIcon),
  more: svg(DotsHorizontalIcon),
  close: svg(Cross2Icon),
  text: svg(TextIcon),
  date: svg(CalendarIcon),
  boolean: svg(CheckboxIcon),
  list: svg(ListBulletIcon),
  code: svg(CodeIcon),
  long: svg(TextAlignLeftIcon),
  object: svg(ComponentInstanceIcon),
  link: svg(Link2Icon),
  image: svg(ImageIcon),
  number: svg(ValueIcon),
  grip: svg(DragHandleDots2Icon),
  chevronDown: svg(ChevronDownIcon),
  chevronRight: svg(ChevronRightIcon),
  trash: svg(TrashIcon),
  copy: svg(CopyIcon),
  edit: svg(Pencil1Icon),
  page: svg(ReaderIcon),
  table: svg(TableIcon),
  board: svg(ViewVerticalIcon),
  info: svg(InfoCircledIcon),
  tip: svg(CheckCircledIcon),
  warning: svg(ExclamationTriangleIcon),
  share: svg(Share1Icon),
  quote: svg(QuoteIcon),
  heading: svg(HeadingIcon),
  divider: svg(DividerHorizontalIcon),
  listing: svg(LayoutIcon),
  select: svg(MixerHorizontalIcon)
}
