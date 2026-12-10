// The editor's icons: Radix's (https://www.radix-ui.com/icons), and
// Eyecons' in the same style for what Radix lacks; 15 by 15, drawn in
// currentColor. Each is SVG markup for {@html}; see react-shim.js for
// how the React components become markup.
import {
  GearIcon, PlusIcon, FileIcon, FilePlusIcon, DotsHorizontalIcon, Cross2Icon,
  TextIcon, CalendarIcon, CheckboxIcon, ListBulletIcon, CodeIcon, TextAlignLeftIcon,
  Link2Icon, ImageIcon, DragHandleDots2Icon,
  ChevronDownIcon, ChevronRightIcon, TrashIcon, CopyIcon, Pencil1Icon, Pencil2Icon, ReaderIcon,
  TableIcon, ViewVerticalIcon, InfoCircledIcon, CheckCircledIcon,
  ExclamationTriangleIcon, Share1Icon, QuoteIcon, HeadingIcon, DividerHorizontalIcon,
  MixerHorizontalIcon, FrameIcon, CardStackIcon,
  ViewHorizontalIcon, QuestionMarkCircledIcon, TextNoneIcon, LockClosedIcon, CheckIcon,
  PilcrowIcon, ActivityLogIcon, DashboardIcon, SliderIcon, ColorWheelIcon, TextAlignBottomIcon, TextAlignTopIcon,
  StrikethroughIcon
} from "@radix-ui/react-icons"
import { FolderAdd, Code1, InterfaceText, Tag } from "eyecons-library"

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
const PROPS = { "aria-hidden": "true", focusable: "false", class: "vowel-icon" }
const svg = (Icon) => markup(Icon.render ? Icon.render(PROPS, null) : Icon(PROPS))

export const ICONS = {
  gear: svg(GearIcon),
  plus: svg(PlusIcon),
  file: svg(FileIcon),
  filePlus: svg(FilePlusIcon),
  folderPlus: svg(FolderAdd),
  more: svg(DotsHorizontalIcon),
  close: svg(Cross2Icon),
  text: svg(TextIcon),
  date: svg(CalendarIcon),
  boolean: svg(CheckboxIcon),
  list: svg(ListBulletIcon),
  code: svg(CodeIcon),
  long: svg(TextAlignLeftIcon),
  object: svg(ActivityLogIcon),
  objects: svg(DashboardIcon),
  tag: svg(Tag),
  slider: svg(SliderIcon),
  color: svg(ColorWheelIcon),
  paragraph: svg(PilcrowIcon),
  inlineCode: svg(Code1),
  highlight: svg(InterfaceText),
  strikethrough: svg(StrikethroughIcon),
  footnote: svg(TextAlignBottomIcon),
  definition: svg(TextAlignTopIcon),
  link: svg(Link2Icon),
  image: svg(ImageIcon),
  number: svg(FrameIcon),
  grip: svg(DragHandleDots2Icon),
  chevronDown: svg(ChevronDownIcon),
  chevronRight: svg(ChevronRightIcon),
  trash: svg(TrashIcon),
  copy: svg(CopyIcon),
  edit: svg(Pencil1Icon),
  page: svg(ReaderIcon),
  read: svg(ReaderIcon),
  editMode: svg(Pencil2Icon),
  table: svg(TableIcon),
  board: svg(ViewVerticalIcon),
  info: svg(InfoCircledIcon),
  tip: svg(CheckCircledIcon),
  warning: svg(ExclamationTriangleIcon),
  share: svg(Share1Icon),
  quote: svg(QuoteIcon),
  heading: svg(HeadingIcon),
  divider: svg(DividerHorizontalIcon),
  listing: svg(ViewHorizontalIcon),
  select: svg(MixerHorizontalIcon),
  alert: svg(CardStackIcon),
  help: svg(QuestionMarkCircledIcon),
  clear: svg(TextNoneIcon),
  lock: svg(LockClosedIcon),
  check: svg(CheckIcon)
}
