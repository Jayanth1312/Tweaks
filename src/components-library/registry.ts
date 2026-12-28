import type { ComponentType } from "react"
import AccordionShowcase from "./accordion"
import BadgeShowcase from "./badge"
import BreadcrumbsShowcase from "./breadcrumbs"
import ButtonShowcase from "./button"
import CheckboxShowcase from "./checkbox"
import CreditCardShowcase from "./credit-card"
import DropdownShowcase from "./dropdown"
import ExpandingAiInputShowcase from "./expanding-ai-input"
import InputShowcase from "./input"
import MascotShowcase from "./mascot"
import ProgressShowcase from "./progress"
import RadioGroupShowcase from "./radio-group"
import ScrollProgressShowcase from "./scroll-progress"
import SelectShowcase from "./select"
import SheetShowcase from "./sheet"
import SliderShowcase from "./slider"
import SmoothInputShowcase from "./smooth-input"
import SwitchShowcase from "./switch"
import TabGroupShowcase from "./tab-group"
import CodeblockShowcase from "./codeblock"
import CommandMenuShowcase from "./command-menu"
import DataTableShowcase from "./data-table"
import DatePickerShowcase from "./date-picker"
import DialogShowcase from "./dialog"
import PaginationShowcase from "./pagination"
import SpinnerShowcase from "./spinner"
import TooltipShowcase from "./tooltip"
import GooeySidebarShowcase from "./gooey-sidebar"
import SonnerShowcase from "./sonner"
import CalendarShowcase from "./calendar"
import KbdShowcase from "./kbd"
import CardFieldShowcase from "./card-field"
import FlipClockShowcase from "./flip-clock"
import FileUploadShowcase from "./file-upload"
import MusicPlayerShowcase from "./music-player"
import NavbarShowcase from "./navbar"
import SidebarShowcase from "./sidebar"
import TableShowcase from "./table"
import TextareaShowcase from "./textarea"
import OtpInputShowcase from "./otp-input"
import AlertDialogShowcase from "./alert-dialog"
import AvatarShowcase from "./avatar"
import ButtonGroupShowcase from "./button-group"
import ContextMenuShowcase from "./context-menu"
import RatingShowcase from "./rating"

export interface ComponentProp {
  name: string
  type: string
  description: string
  required?: boolean
  options?: string[]
}

export interface ComponentDependency {
  name: string
}

export interface ComponentFile {
  path: string
  content: string
}

export interface ComponentMeta {
  slug: string
  title: string
  category: string
  blurb: string
  summary: string
  dependencies?: ComponentDependency[]
  installPackages?: string[]
  interaction?: string
  props?: ComponentProp[]
  usage?: string
  hasBlueprint?: boolean
  fullStage?: boolean
  loadFiles?: () => Promise<ComponentFile[]>
}

export interface ComponentShowcaseProps {
  meta: ComponentMeta
  standalone?: boolean
  thumbnail?: boolean
}

export interface ComponentEntry extends ComponentMeta {
  component: ComponentType<ComponentShowcaseProps>
}


const EXPANDING_AI_INPUT_USAGE = `import { useState } from "react"
import { ExpandingAiInput } from "@/components/ui/expanding-ai-input"

export function Example() {
  const [value, setValue] = useState("")

  return (
    <ExpandingAiInput
      align="center"
      value={value}
      onValueChange={setValue}
      placeholder="Ask anything..."
      onSubmit={(message, options) => {
        console.log("Submitted:", message, options)
      }}
    />
  )
}`

export const COMPONENTS_REGISTRY: ComponentEntry[] = [
  {
    slug: "expanding-ai-input",
    title: "Expanding AI input",
    category: "Input",
    blurb:
      "Compact circular trigger button that expands smoothly into a capsule AI prompt bar with multi-line overlay.",
    summary:
      "A 40px rounded-full trigger button that morphs horizontally into a centered pill prompt bar with balanced controls, a + action menu for files, images, screenshots, and web search, auto-switches to a two-tier composer on line 2+ with a top-right fullscreen overlay toggle, and collapses on Escape or outside click when empty.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "class-variance-authority" },
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: [
      "@radix-ui/react-slot",
      "class-variance-authority",
      "lucide-react",
      "motion",
    ],
    interaction:
      "Click the 40px circular AI trigger button to expand horizontally into the prompt bar. Click + for file upload, image selection, screenshot capture, or web search toggle. Type across two lines (Shift+Enter) to reveal the top-right expand icon, click it to expand an overlay composer across the chat view, toggle Think for reasoning mode, or press Enter to submit.",
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled expanded state.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "Initial expanded state for uncontrolled usage.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Fired whenever the input expands or collapses.",
      },
      {
        name: "value",
        type: "string",
        description: "Controlled textarea value.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "Initial value for uncontrolled usage.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Called with the new string on every textarea change.",
      },
      {
        name: "onSubmit",
        type: "(value: string, options?: ExpandingAiInputSubmitOptions) => void",
        description:
          "Fired when submitting a non-empty message or attachment, passing thinking, webSearch, and files.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        description:
          "Horizontal alignment and expansion origin (default 'center').",
        options: ["start", "center", "end"],
      },
      {
        name: "overlayScope",
        type: '"container" | "viewport"',
        description:
          "Bounds the multi-line expanded editor overlay to the nearest positioned container or the full viewport (default 'viewport').",
        options: ["container", "viewport"],
      },
      {
        name: "placeholder",
        type: "string",
        description: "Placeholder shown inside the expanded textarea.",
      },
      {
        name: "showPlusButton",
        type: "boolean",
        description: "Shows the leading + action button (default true).",
      },
      {
        name: "onPlusClick",
        type: "() => void",
        description:
          "Optional custom click handler for +, replacing the built-in action menu.",
      },
      {
        name: "showThinkToggle",
        type: "boolean",
        description: "Shows the Think reasoning pill toggle (default true).",
      },
      {
        name: "thinking",
        type: "boolean",
        description: "Controlled reasoning toggle state.",
      },
      {
        name: "onThinkingChange",
        type: "(thinking: boolean) => void",
        description: "Fired when the Think toggle is clicked.",
      },
      {
        name: "webSearch",
        type: "boolean",
        description: "Controlled web search toggle state from the + menu.",
      },
      {
        name: "defaultWebSearch",
        type: "boolean",
        description: "Initial web search toggle state for uncontrolled usage.",
      },
      {
        name: "onWebSearchChange",
        type: "(webSearch: boolean) => void",
        description: "Fired when the Web search menu option is toggled.",
      },
      {
        name: "files",
        type: "File[]",
        description: "Controlled list of attached files.",
      },
      {
        name: "onFilesChange",
        type: "(files: File[]) => void",
        description: "Fired when files are attached or removed.",
      },
      {
        name: "onTakeScreenshot",
        type: "() => void",
        description:
          "Optional custom handler for the Take a screenshot menu action.",
      },
      {
        name: "minHeight",
        type: "number",
        description: "Collapsed and single-line height in px (default 40).",
      },
      {
        name: "maxHeight",
        type: "number",
        description:
          "Maximum inline auto-grow height for the textarea in px before scroll (default 132).",
      },
      {
        name: "disabled",
        type: "boolean",
        description: "Disables opening, editing, and submitting.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional additional classes on the outer dock container.",
      },
    ],
    usage: EXPANDING_AI_INPUT_USAGE,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: componentSource }, { default: soundSource }] =
        await Promise.all([
          import("@/components/ui/expanding-ai-input.tsx?raw"),
          import("@/lib/sound.ts?raw"),
        ])
      return [
        {
          path: "components/ui/expanding-ai-input.tsx",
          content: componentSource,
        },
        {
          path: "lib/sound.ts",
          content: soundSource,
        },
      ]
    },
    component: ExpandingAiInputShowcase,
  },
  {
    slug: "button",
    title: "Button",
    category: "Actions",
    blurb:
      "Squircle-cornered action button with spring press physics, loading morph, and tactile sound cues.",
    summary:
      "Built on continuous squircle geometry (corner-shape: squircle) with six variants (solid, soft, outline, ghost, link, destructive), proportional sizes derived from line-height, a width-preserving loading indicator, and spring-animated pointer press and settle.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "class-variance-authority" },
      { name: "motion" },
    ],
    installPackages: ["@radix-ui/react-slot", "class-variance-authority", "motion"],
    interaction:
      "Press and hold to feel the spring compression (scale 0.97, y +1px) and release settle. Click 'Click to load' to preview width-locked loading state.",
    props: [
      {
        name: "variant",
        type: '"solid" | "soft" | "outline" | "ghost" | "link" | "destructive"',
        description: "Visual style variant (default 'solid').",
        options: ["solid", "soft", "outline", "ghost", "link", "destructive"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "icon-sm" | "icon" | "icon-lg"',
        description: "Proportional button size (default 'md').",
        options: ["sm", "md", "lg", "icon-sm", "icon", "icon-lg"],
      },
      {
        name: "loading",
        type: "boolean",
        description: "Replaces label with a centered spinner while preserving button width.",
      },
      {
        name: "asChild",
        type: "boolean",
        description: "Merges button props onto a single child element via Radix Slot.",
      },
    ],
    usage: `import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <div className="flex gap-2">
      <Button variant="solid">Continue</Button>
      <Button variant="soft">Secondary</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: buttonSource }, { default: motionSource }, { default: soundSource }] =
        await Promise.all([
          import("@/components/ui/button.tsx?raw"),
          import("@/lib/motion-tokens.ts?raw"),
          import("@/lib/sound.ts?raw"),
        ])
      return [
        { path: "components/ui/button.tsx", content: buttonSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: ButtonShowcase,
  },
  {
    slug: "badge",
    title: "Badge",
    category: "Feedback",
    blurb:
      "Compact squircle status pill with semantic variants, optional leading icon, and live pulse dot.",
    summary:
      "Concentric squircle badge supporting seven semantic variants (default, secondary, soft, outline, accent, success, destructive), three sizes, leading icons, and an optional status indicator dot with a reduced-motion-safe pulse halo.",
    dependencies: [{ name: "class-variance-authority" }, { name: "react" }],
    installPackages: ["class-variance-authority"],
    interaction:
      "Compare semantic variants, status dot indicators, and small/medium/large proportions.",
    props: [
      {
        name: "variant",
        type: '"default" | "secondary" | "soft" | "outline" | "accent" | "success" | "destructive"',
        description: "Semantic surface and ink treatment (default 'outline').",
        options: ["default", "secondary", "soft", "outline", "accent", "success", "destructive"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Compactness scale (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "dot",
        type: "boolean",
        description: "Renders a 6px status dot before the label.",
      },
      {
        name: "pulse",
        type: "boolean",
        description: "Adds an animated ping halo to the status dot.",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "Optional leading icon element.",
      },
    ],
    usage: `import { Badge } from "@/components/ui/badge"

export function Example() {
  return (
    <div className="flex gap-2">
      <Badge variant="success" dot pulse>Live</Badge>
      <Badge variant="accent">Beta</Badge>
      <Badge variant="outline">v2.4.0</Badge>
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/badge.tsx?raw")
      return [{ path: "components/ui/badge.tsx", content: source }]
    },
    component: BadgeShowcase,
  },
  {
    slug: "input",
    title: "Input",
    category: "Input",
    blurb:
      "Squircle text field with clearable search, password visibility eye toggle, and live client-side email validation.",
    summary:
      "Includes three composable primitives: Input (with label, hint, error, leading icon, and clear button), PasswordInput (with an accessible eye open/closed toggle and 44px hit target), and EmailInput (which validates email syntax client-side and reveals inline error or valid feedback).",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "class-variance-authority" },
    ],
    installPackages: ["lucide-react", "motion", "class-variance-authority"],
    interaction:
      "Edit the Email field to see immediate client-side validation error and valid checkmark states. Click the eye icon on the Password field to toggle visibility.",
    props: [
      {
        name: "label",
        type: "string",
        description: "Accessible label linked to the input element.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message shown below the input with aria-invalid.",
      },
      {
        name: "hint",
        type: "string",
        description: "Helper text displayed when no error is active.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Control height and radius scale (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "clearable",
        type: "boolean",
        description: "Shows a clear button when the input has a value.",
      },
      {
        name: "validateOnChange",
        type: "boolean",
        description: "EmailInput only: validates on every keystroke instead of waiting for blur.",
      },
    ],
    usage: `import { Input, PasswordInput, EmailInput } from "@/components/ui/input"

export function Example() {
  return (
    <div className="flex flex-col gap-4">
      <Input label="Display name" placeholder="Type something..." clearable />
      <EmailInput label="Email" placeholder="you@domain.com" validateOnChange />
      <PasswordInput label="Password" placeholder="••••••••" />
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: inputSource }, { default: motionSource }] =
        await Promise.all([
          import("@/components/ui/input.tsx?raw"),
          import("@/lib/motion-tokens.ts?raw"),
        ])
      return [
        { path: "components/ui/input.tsx", content: inputSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
      ]
    },
    component: InputShowcase,
  },
  {
    slug: "smooth-input",
    title: "Smooth input",
    category: "Input",
    blurb:
      "Zero-reflow gliding caret input measured via offscreen Canvas with adaptive repeat tracking and native text selection.",
    summary:
      "Keeps the native <input> surface intact for instant text rendering, IME composition, and ::selection highlights while driving a GPU-composited rAF spring caret from a cached offscreen Canvas text-width measurement. Automatically switches to tight exponential catch-up during held-key repeats and yields immediately to native selection on drag or Shift+Arrow.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "class-variance-authority" },
    ],
    installPackages: ["lucide-react", "motion", "class-variance-authority"],
    interaction:
      "Compare typing and moving the cursor between Smooth input (top) and Normal input (bottom). Hold arrow keys or Backspace for tight tracking, or drag-select / Shift+Arrow for native highlights.",
    props: [
      {
        name: "label",
        type: "string",
        description: "Accessible label linked to the input element.",
      },
      {
        name: "caretVariant",
        type: '"default" | "accent"',
        description: "Caret ink color (default 'default').",
        options: ["default", "accent"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Control height and radius scale (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "leadingIcon",
        type: "ReactNode",
        description: "Optional icon anchored before the text field.",
      },
      {
        name: "trailingElement",
        type: "ReactNode",
        description: "Optional slot placed after the clear button.",
      },
      {
        name: "clearable",
        type: "boolean",
        description: "Shows a bouncy clear button when the input has a value.",
      },
      {
        name: "hint",
        type: "string",
        description: "Helper text displayed when no error is active.",
      },
      {
        name: "error",
        type: "string",
        description: "Error message shown below the input with aria-invalid.",
      },
    ],
    usage: `import { useState } from "react"
import { SmoothInput } from "@/components/ui/smooth-input"

export function Example() {
  const [value, setValue] = useState("")

  return (
    <SmoothInput
      label="Smooth input"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onClear={() => setValue("")}
      placeholder="Type fast, hold arrows, or select..."
      clearable
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: componentSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/smooth-input.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/smooth-input.tsx", content: componentSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: SmoothInputShowcase,
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    category: "Selection",
    blurb:
      "Squircle checkbox with path-drawn SVG checkmark, indeterminate state, and 44px touch target.",
    summary:
      "A 20px squircle-cornered checkbox expanded to a 44×44px pointer hit area, featuring spring-drawn SVG check and indeterminate paths, optional label and description, and error state.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Toggle individual items to see the parent checkbox transition smoothly between unchecked, indeterminate, and checked states.",
    props: [
      {
        name: "checked",
        type: "boolean",
        description: "Controlled checked state.",
      },
      {
        name: "indeterminate",
        type: "boolean",
        description: "Displays a mixed horizontal dash and sets aria-checked='mixed'.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "Callback fired when toggled.",
      },
      {
        name: "label",
        type: "ReactNode",
        description: "Primary label paired with the checkbox.",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "Secondary helper text under the label.",
      },
    ],
    usage: `import { Checkbox } from "@/components/ui/checkbox"

export function Example() {
  return (
    <Checkbox
      defaultChecked
      label="Squircle geometry"
      description="Apply continuous superellipse corners."
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/checkbox.tsx?raw")
      return [{ path: "components/ui/checkbox.tsx", content: source }]
    },
    component: CheckboxShowcase,
  },
  {
    slug: "radio-group",
    title: "Radio group",
    category: "Selection",
    blurb:
      "Accessible radio group with inline and squircle card variants plus arrow-key navigation.",
    summary:
      "Supports both standard inline radio rows and selectable squircle cards (variant='card') with spring-scaled inner indicator dots, full ArrowUp/Down/Left/Right keyboard navigation, and 44px hit targets.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Click any card or inline radio, or focus an option and use arrow keys to move selection.",
    props: [
      {
        name: "value",
        type: "string",
        description: "Controlled selected option value.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "Initial selected value for uncontrolled usage.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Fired when the selected value changes.",
      },
      {
        name: "variant",
        type: '"default" | "card"',
        description: "Renders standard rows or squircle bordered cards (default 'default').",
        options: ["default", "card"],
      },
      {
        name: "orientation",
        type: '"vertical" | "horizontal"',
        description: "Layout direction (default 'vertical').",
        options: ["vertical", "horizontal"],
      },
    ],
    usage: `import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function Example() {
  return (
    <RadioGroup variant="card" defaultValue="pro">
      <RadioGroupItem value="starter" label="Starter" description="Core primitives" />
      <RadioGroupItem value="pro" label="Studio" description="Full motion & blueprints" />
    </RadioGroup>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/radio-group.tsx?raw")
      return [{ path: "components/ui/radio-group.tsx", content: source }]
    },
    component: RadioGroupShowcase,
  },
  {
    slug: "switch",
    title: "Switch",
    category: "Selection",
    blurb:
      "Bouncy hardware-inspired toggle with press-stretch thumb and spring overshoot.",
    summary:
      "A sleek recessed-rail toggle featuring a bouncy spring travel curve, horizontal thumb squish-and-stretch on pointer down, an animated inner detent dot, and small/medium/large scales.",
    dependencies: [{ name: "cn" }, { name: "react" }],
    installPackages: ["cn"],
    interaction:
      "Press and hold to see the hollow or solid thumb stretch toward the opposite edge while the inner dot squishes, then release for a 460ms overshoot bounce.",
    props: [
      {
        name: "checked",
        type: "boolean",
        description: "Controlled on/off state.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "Fired when toggled.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Track dimensions (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "label",
        type: "ReactNode",
        description: "Primary label paired with the switch.",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "Secondary helper text under the label.",
      },
    ],
    usage: `import { Switch } from "@/components/ui/switch"

export function Example() {
  return (
    <Switch
      defaultChecked
      label="Bouncy spring detent"
      description="Thumb stretches on press and overshoots on release."
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: source }, { default: soundSource }] = await Promise.all([
        import("@/components/ui/switch.tsx?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/switch.tsx", content: source },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: SwitchShowcase,
  },
  {
    slug: "accordion",
    title: "Accordion",
    category: "Disclosure",
    blurb:
      "Squircle disclosure panels with smooth spring height reveal and 45° rotating plus indicator.",
    summary:
      "Supports single or multiple expanded items, separated squircle cards or flush hairline dividers, smooth AnimatePresence height/opacity transitions, and full aria-expanded/aria-controls wiring.",
    dependencies: [{ name: "lucide-react" }, { name: "motion" }],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Click any header to expand or collapse its panel with a spring reveal and rotating + icon.",
    props: [
      {
        name: "type",
        type: '"single" | "multiple"',
        description: "Whether one or many items can be open simultaneously (default 'single').",
        options: ["single", "multiple"],
      },
      {
        name: "collapsible",
        type: "boolean",
        description: "Allows closing the active item when type='single' (default true).",
      },
      {
        name: "variant",
        type: '"separated" | "flush"',
        description: "Squircle card stack or hairline-divided list (default 'separated').",
        options: ["separated", "flush"],
      },
    ],
    usage: `import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"

export function Example() {
  return (
    <Accordion type="single" collapsible defaultValue="item-1">
      <AccordionItem value="item-1">
        <AccordionTrigger>Concentric geometry</AccordionTrigger>
        <AccordionContent>Inner radius = outer radius - padding.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/accordion.tsx?raw")
      return [{ path: "components/ui/accordion.tsx", content: source }]
    },
    component: AccordionShowcase,
  },
  {
    slug: "breadcrumbs",
    title: "Breadcrumbs",
    category: "Navigation",
    blurb:
      "Hierarchical trail with chevron or slash separators, squircle pill bar, and expandable ellipsis.",
    summary:
      "Accessible breadcrumb navigation supporting minimal or squircle-pill containers, built-in chevron or slash separator variants, custom separators, 44px link hit areas, and automatic middle-item collapsing via maxItems.",
    dependencies: [{ name: "lucide-react" }, { name: "react" }],
    installPackages: ["lucide-react"],
    interaction:
      "Hover or click any breadcrumb segment to preview the subtle surface fill and press bounce across both chevron and slash separators.",
    props: [
      {
        name: "variant",
        type: '"minimal" | "pill"',
        description: "Bare trail or squircle surface bar (default 'minimal').",
        options: ["minimal", "pill"],
      },
      {
        name: "separatorVariant",
        type: '"chevron" | "slash"',
        description: "Built-in separator icon style (default 'chevron').",
        options: ["chevron", "slash"],
      },
      {
        name: "maxItems",
        type: "number",
        description: "Collapses middle items into an expandable ellipsis when exceeded.",
      },
      {
        name: "separator",
        type: "ReactNode",
        description: "Custom separator element between items (overrides separatorVariant).",
      },
    ],
    usage: `import { Breadcrumbs, BreadcrumbLink, BreadcrumbItem } from "@/components/ui/breadcrumbs"

export function Example() {
  return (
    <Breadcrumbs separatorVariant="slash">
      <BreadcrumbLink href="/">Home</BreadcrumbLink>
      <BreadcrumbLink href="/components">Components</BreadcrumbLink>
      <BreadcrumbItem current>Breadcrumbs</BreadcrumbItem>
    </Breadcrumbs>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/breadcrumbs.tsx?raw")
      return [{ path: "components/ui/breadcrumbs.tsx", content: source }]
    },
    component: BreadcrumbsShowcase,
  },
  {
    slug: "tab-group",
    title: "Tab group",
    category: "Navigation",
    blurb:
      "Concentric squircle segmented tabs with shared layoutId spring indicator and keyboard navigation.",
    summary:
      "A 14px squircle track with 4px padding and a 10px concentric active indicator that glides between tabs via Framer Motion layoutId. Includes segmented, underline, and pills variants plus ArrowLeft/ArrowRight/Home/End support.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Switch between Segmented, Underline, and Pills styles, and use arrow keys or clicks to glide the active indicator.",
    props: [
      {
        name: "variant",
        type: '"segmented" | "underline" | "pills"',
        description: "Visual tab list style (default 'segmented').",
        options: ["segmented", "underline", "pills"],
      },
      {
        name: "size",
        type: '"sm" | "md"',
        description: "Tab trigger height and typography scale (default 'md').",
        options: ["sm", "md"],
      },
      {
        name: "value",
        type: "string",
        description: "Controlled active tab value.",
      },
    ],
    usage: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

export function Example() {
  return (
    <Tabs defaultValue="tokens" variant="segmented">
      <TabsList>
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="motion">Motion</TabsTrigger>
      </TabsList>
      <TabsContent value="tokens">Design tokens panel</TabsContent>
      <TabsContent value="motion">Motion springs panel</TabsContent>
    </Tabs>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/tabs.tsx?raw")
      return [{ path: "components/ui/tabs.tsx", content: source }]
    },
    component: TabGroupShowcase,
  },
  {
    slug: "dropdown",
    title: "Dropdown",
    category: "Overlay",
    blurb:
      "Concentric squircle action menu with keyboard navigation, shortcuts, and checkbox items.",
    summary:
      "A floating 16px squircle menu with 6px padding and 10px concentric items, spring enter/exit transitions, keyboard ArrowUp/Down/Home/End/Escape handling, leading icons, shortcut hints, destructive items, and toggleable checkbox items.",
    dependencies: [{ name: "lucide-react" }, { name: "motion" }],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Open the menu to trigger actions, toggle checkbox items, or navigate with ArrowUp, ArrowDown, and Escape.",
    props: [
      {
        name: "align",
        type: '"start" | "center" | "end"',
        description: "Horizontal alignment of DropdownContent relative to trigger.",
        options: ["start", "center", "end"],
      },
      {
        name: "side",
        type: '"bottom" | "top"',
        description: "Preferred vertical placement (default 'bottom').",
        options: ["bottom", "top"],
      },
      {
        name: "destructive",
        type: "boolean",
        description: "DropdownItem: styles the item in error ink.",
      },
    ],
    usage: `import {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
} from "@/components/ui/dropdown"

export function Example() {
  return (
    <Dropdown>
      <DropdownTrigger>Actions</DropdownTrigger>
      <DropdownContent>
        <DropdownItem shortcut="⌘D">Duplicate</DropdownItem>
        <DropdownItem destructive>Delete</DropdownItem>
      </DropdownContent>
    </Dropdown>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/dropdown.tsx?raw")
      return [{ path: "components/ui/dropdown.tsx", content: source }]
    },
    component: DropdownShowcase,
  },
  {
    slug: "select",
    title: "Select",
    category: "Input",
    blurb:
      "Searchable squircle combobox with grouped options, keyboard navigation, and animated checkmarks.",
    summary:
      "A concentric squircle select control (12px trigger, 16px floating listbox, 10px option rows) supporting grouped options, optional inline search filtering, full keyboard navigation, and error state.",
    dependencies: [{ name: "lucide-react" }, { name: "motion" }],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Open the select, type to filter curves, or navigate options with ArrowUp/ArrowDown and Enter.",
    props: [
      {
        name: "value",
        type: "string",
        description: "Controlled selected value.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Fired when an option is chosen.",
      },
      {
        name: "searchable",
        type: "boolean",
        description: "SelectContent: renders a live filter input at the top of the listbox.",
      },
      {
        name: "error",
        type: "boolean",
        description: "Applies error border and aria-invalid to the trigger.",
      },
    ],
    usage: `import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

export function Example() {
  return (
    <Select defaultValue="fast">
      <SelectTrigger>
        <SelectValue placeholder="Choose..." />
      </SelectTrigger>
      <SelectContent searchable>
        <SelectItem value="fast">Fast Spring</SelectItem>
        <SelectItem value="settle">Settle Spring</SelectItem>
      </SelectContent>
    </Select>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/select.tsx?raw")
      return [{ path: "components/ui/select.tsx", content: source }]
    },
    component: SelectShowcase,
  },
  {
    slug: "mascot",
    title: "Mascot",
    category: "Brand",
    blurb:
      "Expressive monochrome character mark available in eight silhouettes with choreographed blink, peek, and wink animations.",
    summary:
      "Renders a crisp monochrome silhouette across eight distinct shapes (circle, pebble, squircle, capsule, triangle, hexagon, cloud, droplet) with cutout eyes that run an idle blink, peek, and wink loop at rest and settle cleanly forward on hover.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Watch each shape run its idle blink, look-around, and wink animations, hover any mascot to settle its gaze, and click a tile to select that shape.",
    props: [
      {
        name: "shape",
        type: '"circle" | "pebble" | "squircle" | "capsule" | "triangle" | "hexagon" | "cloud" | "droplet"',
        description: "Silhouette geometry (default 'squircle').",
        options: [
          "circle",
          "pebble",
          "squircle",
          "capsule",
          "triangle",
          "hexagon",
          "cloud",
          "droplet",
        ],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "xl"',
        description: "Proportional scale for icons or hero marks (default 'lg').",
        options: ["sm", "md", "lg", "xl"],
      },
      {
        name: "hovered",
        type: "boolean",
        description: "Externally controls the settled hover pose.",
      },
      {
        name: "animated",
        type: "boolean",
        description: "Enables the choreographed idle blink, peek, and wink loop (default true).",
      },
      {
        name: "followCursor",
        type: "boolean",
        description: "Moves face and eye gaze toward nearby cursor position (default true).",
      },
      {
        name: "proximity",
        type: "number",
        description: "Extra pixel margin around the mascot that tracks cursor movement (default 144).",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible aria-label when rendered standalone with role='img'.",
      },
    ],
    usage: `import { Mascot } from "@/components/ui/mascot"

export function Example() {
  return (
    <div className="flex items-center gap-4">
      <Mascot shape="squircle" label="Squircle mascot" />
      <Mascot shape="triangle" label="Triangle mascot" />
      <Mascot shape="droplet" label="Droplet mascot" />
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/mascot.tsx?raw")
      return [{ path: "components/ui/mascot.tsx", content: source }]
    },
    component: MascotShowcase,
  },
  {
    slug: "credit-card",
    title: "Credit card",
    category: "Display",
    blurb:
      "3D perspective credit card that tracks cursor movement on and around the card with bouncy spring physics and specular glare.",
    summary:
      "ISO 7810 proportioned squircle credit card with proximity-aware 3D tilt, floating inner content depth, dynamic specular sheen, tactile spring press feedback, and swappable network vendor marks (Visa default).",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Move the cursor over or around the card to steer its 3D tilt and specular highlight; move away to watch it bounce back to rest, or click to feel the spring press.",
    props: [
      {
        name: "vendor",
        type: '"visa" | "mastercard" | "amex" | "discover"',
        description: "Card network badge rendered at the bottom-right corner (default 'visa').",
        options: ["visa", "mastercard", "amex", "discover"],
      },
      {
        name: "issuer",
        type: "string",
        description: "Issuer or brand title shown at the top-left corner (default 'Untitled.').",
      },
      {
        name: "holderName",
        type: "string",
        description: "Cardholder name shown above the card number (default 'JOHN DOE').",
      },
      {
        name: "expiry",
        type: "string",
        description: "Expiration date in MM/YY format (default '06/28').",
      },
      {
        name: "cardNumber",
        type: "string",
        description: "Formatted card number string (default '1234 1234 1234 1234').",
      },
      {
        name: "maxTilt",
        type: "number",
        description: "Maximum 3D tilt angle in degrees along X and Y axes (default 14).",
      },
      {
        name: "proximity",
        type: "number",
        description: "Extra pixel margin around the card that still responds to cursor movement (default 140).",
      },
      {
        name: "trackingRef",
        type: "React.RefObject<HTMLElement | null>",
        description: "Optional external container ref used as the cursor-tracking zone.",
      },
      {
        name: "contactless",
        type: "boolean",
        description: "Shows the contactless NFC wave icon at the top-right corner (default true).",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables hover and tap sound cues (default true).",
      },
    ],
    usage: `import { CreditCard } from "@/components/ui/credit-card"

export function Example() {
  return (
    <CreditCard
      vendor="visa"
      issuer="Untitled."
      holderName="JOHN DOE"
      expiry="06/28"
      cardNumber="1234 1234 1234 1234"
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: cardSource }, { default: motionSource }, { default: soundSource }] =
        await Promise.all([
          import("@/components/ui/credit-card.tsx?raw"),
          import("@/lib/motion-tokens.ts?raw"),
          import("@/lib/sound.ts?raw"),
        ])
      return [
        { path: "components/ui/credit-card.tsx", content: cardSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: CreditCardShowcase,
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    category: "Overlay",
    blurb:
      "Simple squircle tooltip with warm-up delay skipping, viewport edge flipping, and keyboard shortcut cap.",
    summary:
      "A clean 10px squircle tooltip rendered in a body portal with TooltipProvider warm-up (350ms initial delay, instant sibling switching), automatic viewport boundary flipping, Escape dismissal, and inverted or soft surface variants.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["@radix-ui/react-slot", "motion"],
    interaction:
      "Hover across the toolbar icons to feel the warm-up transition snap to instant switching, or compare directional placement and surface variants below.",
    props: [
      {
        name: "content",
        type: "ReactNode",
        description: "Optional shorthand tooltip content when wrapping a single trigger child.",
      },
      {
        name: "side",
        type: '"top" | "bottom" | "left" | "right"',
        description: "Preferred placement side, auto-flipped near viewport edges (default 'top').",
        options: ["top", "bottom", "left", "right"],
      },
      {
        name: "variant",
        type: '"inverted" | "surface"',
        description: "High-contrast inverted pill or elevated hairline panel (default 'inverted').",
        options: ["inverted", "surface"],
      },
      {
        name: "shortcut",
        type: "string",
        description: "Optional monospaced keycap hint rendered next to the label.",
      },
      {
        name: "delayDuration",
        type: "number",
        description: "Hover/focus open delay in ms before warm-up kicks in (default 350).",
      },
    ],
    usage: `import { Tooltip, TooltipProvider } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <TooltipProvider>
      <Tooltip content="Duplicate layer" shortcut="⌘D">
        <Button variant="outline">Duplicate</Button>
      </Tooltip>
    </TooltipProvider>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/tooltip.tsx?raw")
      return [{ path: "components/ui/tooltip.tsx", content: source }]
    },
    component: TooltipShowcase,
  },
  {
    slug: "progress",
    title: "Progress",
    category: "Feedback",
    blurb:
      "Comet progress bar with a multi-pass recessed-apex wake glow and solid variant.",
    summary:
      "Uses a three-pass conic-gradient CometWake (mask-inside-blur) for a luminous leading tip without halo clipping, supporting determinate smooth transitions, indeterminate sweeps, and adaptive/cool/accent color models.",
    dependencies: [{ name: "react" }],
    installPackages: [],
    interaction:
      "Inspect the accent comet progress bar directly in the preview canvas or toggle Blueprint view.",
    props: [
      {
        name: "value",
        type: "number",
        description: "Progress value from 0 to 100 (default 0).",
      },
      {
        name: "variant",
        type: '"comet" | "solid"',
        description: "Luminous leading comet wake or clean flat fill (default 'comet').",
        options: ["comet", "solid"],
      },
      {
        name: "glow",
        type: '"adaptive" | "cool" | "accent"',
        description: "Color and wake glow model (default 'cool').",
        options: ["adaptive", "cool", "accent"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Track height: 3px, 5px, or 7px (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "indeterminate",
        type: "boolean",
        description: "Sweeps a continuous comet beam across the track.",
      },
      {
        name: "smooth",
        type: "boolean",
        description: "Animates width between value changes (default true).",
      },
    ],
    usage: `import { Progress } from "@/components/ui/progress"

export function Example() {
  return <Progress value={68} size="md" variant="comet" glow="accent" />
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/progress.tsx?raw")
      return [{ path: "components/ui/progress.tsx", content: source }]
    },
    component: ProgressShowcase,
  },
  {
    slug: "slider",
    title: "Slider",
    category: "Input",
    blurb:
      "Knobless pill slider that bulges 2× on press, tracks 1:1, and springs back with a bounce on release.",
    summary:
      "Shares the crisp track geometry of Progress without a separate thumb—pressing expands the bar vertically 2× with bouncy spring physics, scrubbing tracks 1:1 with step tick sounds, and releasing settles smoothly back to rest.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Click or drag anywhere along the bar to expand it 2× and scrub 1:1 with step ticks; release to bounce back. Focus with Tab and adjust via Arrow, PageUp/Down, Home, and End keys.",
    props: [
      {
        name: "value",
        type: "number",
        description: "Controlled slider value.",
      },
      {
        name: "defaultValue",
        type: "number",
        description: "Initial value for uncontrolled usage (default 50).",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description: "Fired on every step change during drag or keyboard input.",
      },
      {
        name: "min",
        type: "number",
        description: "Minimum value (default 0).",
      },
      {
        name: "max",
        type: "number",
        description: "Maximum value (default 100).",
      },
      {
        name: "step",
        type: "number",
        description: "Discrete increment step (default 1).",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Track bar thickness proportion (default 'md').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "label",
        type: "ReactNode",
        description: "Accessible label displayed above the slider track.",
      },
      {
        name: "showValue",
        type: "boolean",
        description: "Displays a tabular-nums value readout beside the label.",
      },
    ],
    usage: `import { useState } from "react"
import { Slider } from "@/components/ui/slider"

export function Example() {
  const [value, setValue] = useState(64)

  return (
    <Slider
      label="Hold and pull"
      value={value}
      onValueChange={setValue}
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: sliderSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/slider.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/slider.tsx", content: sliderSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: SliderShowcase,
  },
  {
    slug: "scroll-progress",
    title: "Scroll progress",
    category: "Navigation",
    blurb:
      "Top-of-page scroll progress bar powered by our Progress primitive with spring-smoothed window or container tracking.",
    summary:
      "Binds our comet/solid Progress component directly to window or scrollable-container scroll ratio via requestAnimationFrame and Motion springs, pinning cleanly to the top edge of the page.",
    dependencies: [{ name: "motion" }, { name: "react" }],
    installPackages: ["motion"],
    interaction:
      "Scroll down through the full-page sections until the top progress bar reaches 100%, then scroll back up to watch it smoothly rewind.",
    props: [
      {
        name: "target",
        type: "React.RefObject<HTMLElement | null>",
        description: "Optional scrollable container ref. Tracks window scroll when omitted.",
      },
      {
        name: "variant",
        type: '"comet" | "solid"',
        description: "Progress fill style forwarded to Progress (default 'comet').",
        options: ["comet", "solid"],
      },
      {
        name: "glow",
        type: '"adaptive" | "cool" | "accent"',
        description: "Color and wake glow model forwarded to Progress (default 'accent').",
        options: ["adaptive", "cool", "accent"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Track thickness forwarded to Progress (default 'sm').",
        options: ["sm", "md", "lg"],
      },
      {
        name: "fixed",
        type: "boolean",
        description: "Pins the bar along the top edge of the viewport (default true).",
      },
      {
        name: "showPercentage",
        type: "boolean",
        description: "Displays the live tabular-nums percentage readout (default false).",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible label (also shown visibly when showLabel is true).",
      },
    ],
    usage: `import { ScrollProgress } from "@/components/ui/scroll-progress"

export function Example() {
  return (
    <main className="min-h-[300vh]">
      <ScrollProgress variant="comet" glow="accent" />
      <section className="flex h-screen items-center justify-center">
        Scroll down ↓
      </section>
    </main>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: source }, { default: progressSource }] = await Promise.all([
        import("@/components/ui/scroll-progress.tsx?raw"),
        import("@/components/ui/progress.tsx?raw"),
      ])
      return [
        { path: "components/ui/scroll-progress.tsx", content: source },
        { path: "components/ui/progress.tsx", content: progressSource },
      ]
    },
    component: ScrollProgressShowcase,
  },
  {
    slug: "sheet",
    title: "Sheet",
    category: "Overlay",
    blurb:
      "Floating 24px squircle drawer with bouncy spring entrance, rubber-band drag-to-dismiss, and focus trap.",
    summary:
      "Portal-rendered modal sheet supporting all four edges (right, left, bottom, top) in floating or edge-flush squircle framing, lively overshoot entrance physics, snappy exit settle, swipe/flick dismissal, scroll locking, and focus restoration.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "lucide-react" },
      { name: "motion" },
    ],
    installPackages: ["@radix-ui/react-slot", "lucide-react", "motion"],
    interaction:
      "Open sheets from any edge, toggle Floating Squircle vs Edge Flush framing, and drag or flick along the entry axis to dismiss with rubber-banding.",
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled open state.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Fired when the sheet opens or closes.",
      },
      {
        name: "side",
        type: '"right" | "left" | "bottom" | "top"',
        description: "SheetContent: viewport edge for entrance and drag-to-dismiss (default 'right').",
        options: ["right", "left", "bottom", "top"],
      },
      {
        name: "floating",
        type: "boolean",
        description: "SheetContent: insets the panel 12px so all four 24px squircle corners remain visible (default true).",
      },
      {
        name: "dismissible",
        type: "boolean",
        description: "SheetContent: enables drag/flick dismissal along the sheet axis (default true).",
      },
    ],
    usage: `import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Open sheet</Button>
      </SheetTrigger>
      <SheetContent side="right" floating>
        <SheetHeader>
          <SheetTitle>Inspector</SheetTitle>
          <SheetDescription>Configure continuous squircle tokens.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: sheetSource },
        { default: overlaySource },
        { default: mountedSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/sheet.tsx?raw"),
        import("@/hooks/use-overlay.ts?raw"),
        import("@/hooks/use-mounted.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/sheet.tsx", content: sheetSource },
        { path: "hooks/use-overlay.ts", content: overlaySource },
        { path: "hooks/use-mounted.ts", content: mountedSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: SheetShowcase,
  },
  {
    slug: "data-table",
    title: "Data table",
    category: "Display",
    blurb:
      "Sortable, searchable squircle data table with sparklines, signal badges, row actions, and floating bulk bar.",
    summary:
      "Follows the unified squircle design system with built-in column sorting, live search filtering, indeterminate select-all checkboxes, hover-revealed row actions, DataTableSparkline, DataTableSignalBadge, and an animated floating selection bar.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Click column headers to sort, type in the search bar to filter, toggle rows or select-all to reveal the floating bulk action bar, and hover any row for quick actions.",
    props: [
      {
        name: "data",
        type: "TData[]",
        required: true,
        description: "Array of row items rendered in the table.",
      },
      {
        name: "columns",
        type: "DataTableColumn<TData>[]",
        required: true,
        description: "Column definitions with header, sortValue, align, and cell renderer.",
      },
      {
        name: "selectable",
        type: "boolean",
        description: "Enables row selection checkboxes and the floating bulk bar (default true).",
      },
      {
        name: "searchable",
        type: "boolean",
        description: "Renders the inline search input in the toolbar (default true).",
      },
      {
        name: "selectionActions",
        type: "DataTableSelectionAction<TData>[]",
        description: "Actions shown inside the floating bottom selection bar.",
      },
      {
        name: "renderRowActions",
        type: "(row: TData) => ReactNode",
        description: "Hover/focus-revealed action buttons at the end of each row.",
      },
    ],
    usage: `import {
  DataTable,
  DataTableSignalBadge,
  DataTableSparkline,
} from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"

export function Example({ leads }) {
  return (
    <DataTable
      data={leads}
      selectionLabel="leads"
      columns={[
        { id: "name", header: "Lead", sortable: true, cell: (r) => r.name },
        { id: "status", header: "Status", cell: (r) => <Badge>{r.status}</Badge> },
        { id: "trend", header: "Interest", cell: (r) => <DataTableSparkline values={r.interest} /> },
        { id: "prob", header: "Probability", cell: (r) => <DataTableSignalBadge level={r.probability} /> },
      ]}
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: tableSource },
        { default: checkboxSource },
        { default: inputSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/data-table.tsx?raw"),
        import("@/components/ui/checkbox.tsx?raw"),
        import("@/components/ui/input.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/data-table.tsx", content: tableSource },
        { path: "components/ui/checkbox.tsx", content: checkboxSource },
        { path: "components/ui/input.tsx", content: inputSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: DataTableShowcase,
  },
  {
    slug: "date-picker",
    title: "Date picker",
    category: "Input",
    blurb:
      "Compact single-month squircle date picker with accent day selection, tabular DD/MM/YYYY trigger, and bouncy clicks.",
    summary:
      "Portal-rendered single-month squircle calendar anchored above a clean DD/MM/YYYY trigger bar, featuring Sunday-first grid alignment, subtle today highlight, accent-filled selected day squircles without glow shadows, and spring-bouncy click feedback.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "class-variance-authority" },
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["@radix-ui/react-slot", "class-variance-authority", "lucide-react", "motion"],
    interaction:
      "Click the date trigger bar to open the single-month squircle calendar, click Month or Year in the header to pick from a scrollable menu, or drag the handle to top/bottom edges to see automatic upward/downward placement.",
    props: [
      {
        name: "value",
        type: "Date",
        description: "Controlled selected Date.",
      },
      {
        name: "defaultValue",
        type: "Date",
        description: "Initial selected Date for uncontrolled usage.",
      },
      {
        name: "onValueChange",
        type: "(date: Date | undefined) => void",
        description: "Fired when a day is clicked.",
      },
      {
        name: "side",
        type: '"top" | "bottom"',
        description: "Preferred vertical placement of the calendar popover (default 'top').",
        options: ["top", "bottom"],
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        description: "Horizontal alignment relative to the trigger (default 'start').",
        options: ["start", "center", "end"],
      },
      {
        name: "closeOnSelect",
        type: "boolean",
        description: "Closes the popover shortly after selecting a date (default true).",
      },
      {
        name: "placeholder",
        type: "string",
        description: "Placeholder shown when no date is selected (default 'DD/MM/YYYY').",
      },
    ],
    usage: `import { useState } from "react"
import { DatePicker } from "@/components/ui/date-picker"

export function Example() {
  const [date, setDate] = useState<Date | undefined>(() => new Date(2026, 11, 16))

  return <DatePicker value={date} onValueChange={setDate} />
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: pickerSource },
        { default: buttonSource },
        { default: mountedSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/date-picker.tsx?raw"),
        import("@/components/ui/button.tsx?raw"),
        import("@/hooks/use-mounted.ts?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/date-picker.tsx", content: pickerSource },
        { path: "components/ui/button.tsx", content: buttonSource },
        { path: "hooks/use-mounted.ts", content: mountedSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: DatePickerShowcase,
  },
  {
    slug: "dialog",
    title: "Dialog",
    category: "Overlay",
    blurb:
      "Centered 24px squircle modal with bouncy spring entrance, focus trap, scroll lock, and Escape dismissal.",
    summary:
      "Accessible portal-rendered dialog with composable Header, Title, Description, Body, and Footer primitives, four size variants (sm, md, lg, xl), lively overshoot entrance physics, backdrop-reject nudge when non-dismissible, and focus restoration.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "class-variance-authority" },
      { name: "lucide-react" },
      { name: "motion" },
    ],
    installPackages: [
      "@radix-ui/react-slot",
      "class-variance-authority",
      "lucide-react",
      "motion",
    ],
    interaction:
      "Click 'Open dialog' to trigger the bouncy centered modal, navigate controls with Tab, or dismiss via Escape, backdrop click, or the squircle close button.",
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled open state.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "Initial open state for uncontrolled usage.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Fired whenever the dialog opens or closes.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg" | "xl"',
        description: "DialogContent: maximum panel width (default 'md').",
        options: ["sm", "md", "lg", "xl"],
      },
      {
        name: "closeOnBackdropClick",
        type: "boolean",
        description: "DialogContent: closes on backdrop click, or nudges when false (default true).",
      },
      {
        name: "role",
        type: '"dialog" | "alertdialog"',
        description: "DialogContent: ARIA dialog role (default 'dialog').",
        options: ["dialog", "alertdialog"],
      },
    ],
    usage: `import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Confirm action</DialogTitle>
          <DialogDescription>Changes take effect immediately.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Confirm</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: dialogSource },
        { default: overlaySource },
        { default: mountedSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/dialog.tsx?raw"),
        import("@/hooks/use-overlay.ts?raw"),
        import("@/hooks/use-mounted.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/dialog.tsx", content: dialogSource },
        { path: "hooks/use-overlay.ts", content: overlaySource },
        { path: "hooks/use-mounted.ts", content: mountedSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: DialogShowcase,
  },
  {
    slug: "pagination",
    title: "Pagination",
    category: "Navigation",
    blurb:
      "Concentric squircle capsule pagination with gliding layoutId indicator, ellipsis jumps, and bouncy press.",
    summary:
      "An 18px squircle capsule with 6px padding and 12px concentric page tiles, featuring a spring-gliding active page indicator, tactile bounce-squish on press, tabular-nums page numbers, smart ellipsis range collapsing, and ArrowLeft/ArrowRight/Home/End keyboard navigation.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Click page numbers, chevrons, or ellipsis dots—or focus the bar and press ArrowLeft/ArrowRight—to glide the active squircle indicator.",
    props: [
      {
        name: "totalPages",
        type: "number",
        required: true,
        description: "Total number of available pages.",
      },
      {
        name: "page",
        type: "number",
        description: "Controlled active page (1-indexed).",
      },
      {
        name: "defaultPage",
        type: "number",
        description: "Initial active page for uncontrolled usage (default 1).",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        description: "Fired when the active page changes.",
      },
      {
        name: "variant",
        type: '"capsule" | "minimal"',
        description: "Outer squircle capsule framing or bare controls (default 'capsule').",
        options: ["capsule", "minimal"],
      },
      {
        name: "size",
        type: '"sm" | "md"',
        description: "Button and capsule scale (default 'md').",
        options: ["sm", "md"],
      },
      {
        name: "siblingCount",
        type: "number",
        description: "Pages displayed adjacent to the active page (default 1).",
      },
    ],
    usage: `import { useState } from "react"
import { Pagination } from "@/components/ui/pagination"

export function Example() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} totalPages={12} onPageChange={setPage} />
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: paginationSource }, { default: soundSource }] =
        await Promise.all([
          import("@/components/ui/pagination.tsx?raw"),
          import("@/lib/sound.ts?raw"),
        ])
      return [
        { path: "components/ui/pagination.tsx", content: paginationSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: PaginationShowcase,
  },
  {
    slug: "codeblock",
    title: "Codeblock",
    category: "Display",
    blurb:
      "Multi-file syntax-highlighted squircle code viewer powered by Tab group with animated copy morph.",
    summary:
      "Pairs our concentric Tabs segmented control in the header bar with a zero-dependency multi-language syntax highlighter (TS/TSX, CSS, Bash), optional tabular-nums line numbers and line highlights, an animated Copy-to-Check morph button, and optional file download.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Switch between file tabs using clicks or Arrow keys to watch the constrained Tab group indicator glide smoothly, or click Copy for the Check morph animation.",
    props: [
      {
        name: "files",
        type: "CodeblockFile[]",
        description: "Array of file objects ({ filename, language, code, icon }) rendered as tabs.",
      },
      {
        name: "code",
        type: "string",
        description: "Shorthand code string for single-file usage.",
      },
      {
        name: "filename",
        type: "string",
        description: "Tab label in single-file mode (default 'snippet.ts').",
      },
      {
        name: "showLineNumbers",
        type: "boolean",
        description: "Displays tabular-nums line numbers along the left gutter (default false).",
      },
      {
        name: "highlightLines",
        type: "number[]",
        description: "1-indexed line numbers softly highlighted in accent tint.",
      },
      {
        name: "copyable",
        type: "boolean",
        description: "Shows the copy-to-clipboard button in the header (default true).",
      },
      {
        name: "downloadable",
        type: "boolean",
        description: "Shows a download button beside copy (default false).",
      },
    ],
    usage: `import { Codeblock } from "@/components/ui/codeblock"

export function Example() {
  return (
    <Codeblock
      files={[
        { filename: "theme.ts", language: "ts", code: "export const accent = '#dc2626'" },
        { filename: "styles.css", language: "css", code: ".card { corner-shape: squircle; }" },
      ]}
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: codeblockSource },
        { default: tabsSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/codeblock.tsx?raw"),
        import("@/components/ui/tabs.tsx?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/codeblock.tsx", content: codeblockSource },
        { path: "components/ui/tabs.tsx", content: tabsSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: CodeblockShowcase,
  },
  {
    slug: "command-menu",
    title: "Command menu",
    category: "Navigation",
    blurb:
      "Searchable command menu with a shared sliding highlight, FLIP-animated filtering, and CSS Custom Highlight matching.",
    summary:
      "Composable combobox command palette supporting panel, floating, and compact variants. Features ResizeObserver-driven height transitions, a single sliding row highlight with execution flash, Web Animations FLIP transitions as rows filter, and zero-layout-shift character highlighting via the CSS Custom Highlight API.",
    dependencies: [
      { name: "class-variance-authority" },
      { name: "lucide-react" },
      { name: "react" },
    ],
    installPackages: ["class-variance-authority", "lucide-react"],
    interaction:
      "Type to filter commands and watch matching characters highlight without shifting layout while surviving rows slide via FLIP. Use Arrow keys, Home/End, or pointer hover to glide the shared highlight, press Enter to run an action, or press Escape to clear the query and dismiss.",
    props: [
      {
        name: "variant",
        type: '"panel" | "floating" | "compact"',
        description:
          "Surface elevation and density preset (default 'panel').",
        options: ["panel", "floating", "compact"],
      },
      {
        name: "value",
        type: "string",
        description: "Controlled search query string.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "Initial search query for uncontrolled usage.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Fired whenever the search query updates.",
      },
      {
        name: "onDismiss",
        type: "() => void",
        description:
          "Called when Escape is pressed with an empty query to close a surrounding modal.",
      },
      {
        name: "label",
        type: "string",
        description:
          "Accessible label applied to the combobox input and listbox (default 'Commands').",
      },
      {
        name: "sound",
        type: "boolean",
        description:
          "Enables subtle hover and selection audio cues (default true).",
      },
    ],
    usage: `import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuGroupLabel,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuShortcut,
} from "@/components/ui/command-menu"

export function Example() {
  return (
    <CommandMenu variant="floating" className="w-full max-w-md">
      <CommandMenuInput placeholder="Search commands…" />
      <CommandMenuList>
        <CommandMenuEmpty>Try a different keyword.</CommandMenuEmpty>
        <CommandMenuGroup>
          <CommandMenuGroupLabel>Actions</CommandMenuGroupLabel>
          <CommandMenuItem value="Copy tokens" onSelect={() => {}}>
            <span>Copy tokens</span>
            <CommandMenuShortcut>⌘ C</CommandMenuShortcut>
          </CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
      <CommandMenuFooter />
    </CommandMenu>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: commandMenuSource },
        { default: searchMatchSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/command-menu.tsx?raw"),
        import("@/lib/search-match.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/command-menu.tsx", content: commandMenuSource },
        { path: "lib/search-match.ts", content: searchMatchSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: CommandMenuShowcase,
  },
  {
    slug: "spinner",
    title: "Spinner",
    category: "Feedback",
    blurb:
      "26-variant kinetic & minimal loader collection with interactive shortlist selection and dual-tone color tokens.",
    summary:
      "Self-contained status spinner exporting Spinner (and Loader alias) with 26 variants across two collections—12 kinetic/sculptural loaders (magnetic-dots, infinity-ribbon, dna-helix, origami-fold, morphing-polygon, quantum-grid, newton-cradle, pendulum-wave, kinetic-bars, orbital-eclipse, radar-sonar, segmented-arc) and 14 minimal/geometric loaders (orbital, aperture, helix, tesseract, pendulum, matrix, perimeter, crosshair, braille, cipher, equalizer, gooey, sonar, infinity)—with preset or pixel sizes, custom primary/secondary colors, preset or numeric speeds, and reduced-motion safety.",
    dependencies: [{ name: "cn" }, { name: "react" }],
    installPackages: ["cn"],
    interaction:
      "Preview the featured helix, newton-cradle, cipher, and Default loaders side by side at XL scale, or toggle Blueprint view.",
    props: [
      {
        name: "variant",
        type: '"default" | "orbital" | "aperture" | "helix" | "tesseract" | "pendulum" | "matrix" | "perimeter" | "crosshair" | "braille" | "cipher" | "equalizer" | "gooey" | "sonar" | "infinity" | "magnetic-dots" | "infinity-ribbon" | "dna-helix" | "origami-fold" | "morphing-polygon" | "quantum-grid" | "newton-cradle" | "pendulum-wave" | "kinetic-bars" | "orbital-eclipse" | "radar-sonar" | "segmented-arc"',
        description: "Visual animation style (default 'default').",
        options: [
          "default",
          "orbital",
          "aperture",
          "helix",
          "tesseract",
          "pendulum",
          "matrix",
          "perimeter",
          "crosshair",
          "braille",
          "cipher",
          "equalizer",
          "gooey",
          "sonar",
          "infinity",
          "magnetic-dots",
          "infinity-ribbon",
          "dna-helix",
          "origami-fold",
          "morphing-polygon",
          "quantum-grid",
          "newton-cradle",
          "pendulum-wave",
          "kinetic-bars",
          "orbital-eclipse",
          "radar-sonar",
          "segmented-arc",
        ],
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl" | number',
        description: "Preset scale (14, 18, 24, 36, 48px) or explicit pixel number (default 'md').",
        options: ["xs", "sm", "md", "lg", "xl"],
      },
      {
        name: "color",
        type: "string",
        description: "Primary ink color (default 'currentColor').",
      },
      {
        name: "secondaryColor",
        type: "string",
        description: "Secondary accent or track color for dual-tone kinetic variants.",
      },
      {
        name: "speed",
        type: '"slow" | "normal" | "fast" | number',
        description: "Playback speed preset or explicit duration in seconds (default 'normal').",
        options: ["slow", "normal", "fast"],
      },
      {
        name: "label",
        type: "string",
        description: "Accessible status text for role='status' and screen readers (default 'Loading').",
      },
    ],
    usage: `import { Spinner } from "@/components/ui/spinner"

export function Example() {
  return (
    <div className="flex items-center gap-4">
      <Spinner variant="helix" size="xl" />
      <Spinner variant="newton-cradle" size="xl" />
      <Spinner variant="cipher" size="xl" />
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const { default: source } = await import("@/components/ui/spinner.tsx?raw")
      return [{ path: "components/ui/spinner.tsx", content: source }]
    },
    component: SpinnerShowcase,
  },
  {
    slug: "gooey-sidebar",
    title: "Gooey sidebar",
    fullStage: true,
    category: "Navigation",
    blurb:
      "Liquid water-drop sidebar toggle that stretches and blooms with spring bounce into a connected sidebar panel.",
    summary:
      "Pairs an SVG feGaussianBlur + feColorMatrix gooey silhouette layer with an un-filtered interactive overlay so the circular trigger drop fuses seamlessly into the expanding sidebar via concave liquid fillets while keeping icons, labels, and navigation items razor-sharp.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["@radix-ui/react-slot", "lucide-react", "motion"],
    interaction:
      "Click the circular drop or press Ctrl+B to expand the gooey sidebar with spring bounce. Hover the trigger button to inspect the Tooltip shortcut, drag and place the trigger anywhere on screen so the sidebar automatically opens into its best visible direction and size, search navigation items live, and glide across rows for the sliding hover pill.",
    props: [
      {
        name: "open",
        type: "boolean",
        description: "Controlled expanded state.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        description: "Initial expanded state for uncontrolled usage.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Fired when the sidebar expands or collapses.",
      },
      {
        name: "side",
        type: '"left" | "right"',
        description: "Horizontal anchor side from which the sidebar expands (default 'left').",
        options: ["left", "right"],
      },
      {
        name: "verticalSide",
        type: '"top" | "bottom"',
        description: "Vertical anchor side; 'bottom' expands the sidebar upward (default 'top').",
        options: ["top", "bottom"],
      },
      {
        name: "variant",
        type: '"surface" | "inverted"',
        description: "Token-driven surface drop or inverted contrast drop (default 'surface').",
        options: ["surface", "inverted"],
      },
      {
        name: "width",
        type: "number",
        description: "Expanded sidebar panel width in px (default 272).",
      },
      {
        name: "height",
        type: 'number | "auto"',
        description: "Expanded sidebar panel height in px or 'auto' to fit content (default 496).",
      },
      {
        name: "triggerSize",
        type: "number",
        description: "Circular trigger button diameter in px (default 48).",
      },
      {
        name: "triggerWidth",
        type: "number",
        description: "Trigger button width in px when it differs from triggerSize (default triggerSize).",
      },
      {
        name: "panelAlign",
        type: '"start" | "center"',
        description: "Anchors the expanded panel to the trigger corner or centers it on the trigger (default 'start').",
        options: ["start", "center"],
      },
      {
        name: "panelRadius",
        type: "number",
        description: "Corner radius of the expanded panel in px (default 20).",
      },
      {
        name: "tooltip",
        type: "ReactNode",
        description: "Optional Tooltip label shown when hovering the circular trigger button.",
      },
      {
        name: "tooltipShortcut",
        type: "string",
        description: "Optional keyboard shortcut pill rendered inside the trigger tooltip.",
      },
      {
        name: "gooeyStdDeviation",
        type: "number",
        description: "SVG Gaussian blur radius controlling the liquid meniscus size (default 5).",
      },
      {
        name: "closeOnEscape",
        type: "boolean",
        description: "Closes the sidebar and restores trigger focus on Escape (default true).",
      },
      {
        name: "closeOnOutsideClick",
        type: "boolean",
        description: "Closes the sidebar when clicking outside (default true).",
      },
    ],
    usage: `import {
  GooeySidebar,
  GooeySidebarContent,
  GooeySidebarFooter,
  GooeySidebarGroup,
  GooeySidebarHeader,
  GooeySidebarItem,
  GooeySidebarSeparator,
} from "@/components/ui/gooey-sidebar"
import { LayoutGrid, Layers, Settings } from "lucide-react"

export function Example() {
  return (
    <GooeySidebar side="left" variant="surface">
      <GooeySidebarHeader>
        <span className="text-[13px]">Acme Inc.</span>
      </GooeySidebarHeader>
      <GooeySidebarContent>
        <GooeySidebarGroup label="Platform">
          <GooeySidebarItem active icon={<LayoutGrid className="size-4" />}>
            Dashboard
          </GooeySidebarItem>
          <GooeySidebarItem icon={<Layers className="size-4" />} badge="12">
            Projects
          </GooeySidebarItem>
        </GooeySidebarGroup>
        <GooeySidebarSeparator />
      </GooeySidebarContent>
      <GooeySidebarFooter>
        <GooeySidebarItem icon={<Settings className="size-4" />}>
          Settings
        </GooeySidebarItem>
      </GooeySidebarFooter>
    </GooeySidebar>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: componentSource },
        { default: tooltipSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/gooey-sidebar.tsx?raw"),
        import("@/components/ui/tooltip.tsx?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/gooey-sidebar.tsx", content: componentSource },
        { path: "components/ui/tooltip.tsx", content: tooltipSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: GooeySidebarShowcase,
  },
  {
    slug: "sonner",
    title: "Sonner",
    fullStage: true,
    category: "Feedback",
    blurb:
      "Stacked squircle toast notifications built on Sonner with blur-to-crisp spring transitions, animated Motion icons, and Web Audio chimes.",
    summary:
      "Wraps shadcn/Sonner with semantic surface tokens, squircle corners, spring-eased stacking and hover expansion, animated SVG status icons (draw-in checkmark, micro-shake error, pulsing warning, spinner), automatic DOM theme syncing, and distinct Web Audio feedback chimes per toast variant.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
      { name: "sonner" },
    ],
    installPackages: ["sonner", "lucide-react", "motion"],
    interaction:
      "Trigger any toast variant to hear its distinct Web Audio chime and see the blur-to-crisp spring entrance. Fire a Promise toast to watch loading morph into success/error, or trigger a Stack burst and hover the stack to expand.",
    props: [
      {
        name: "position",
        type: "'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'",
        description: "Viewport corner or edge where toasts anchor (default 'bottom-right').",
        options: ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"],
      },
      {
        name: "sound",
        type: "boolean",
        description: "Plays Web Audio chimes when toasts appear or change status (default true).",
      },
      {
        name: "expand",
        type: "boolean",
        description: "Renders stacked toasts fanned out by default instead of on hover (default false).",
      },
      {
        name: "closeButton",
        type: "boolean",
        description: "Shows a dismiss button on each toast (default false).",
      },
      {
        name: "duration",
        type: "number",
        description: "Auto-dismiss delay in milliseconds (default 4000).",
      },
      {
        name: "theme",
        type: "'light' | 'dark' | 'system'",
        description: "Overrides automatic DOM dark-mode detection.",
        options: ["light", "dark", "system"],
      },
    ],
    usage: `import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/sonner"

export function Example() {
  return (
    <>
      <Toaster position="bottom-right" closeButton />
      <Button
        onClick={() =>
          toast.success("Deployment complete", {
            description: "Production bundle live in 1.4s.",
          })
        }
      >
        Show toast
      </Button>
    </>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: sonnerSource },
        { default: mountedSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/sonner.tsx?raw"),
        import("@/hooks/use-mounted.ts?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/sonner.tsx", content: sonnerSource },
        { path: "hooks/use-mounted.ts", content: mountedSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: SonnerShowcase,
  },
  {
    slug: "calendar",
    title: "Calendar",
    category: "Input",
    blurb:
      "Two-tier Period & Date Range picker with natural-language time parsing, connected range selection, and manual Start/End HH:MM editing.",
    summary:
      "Combines a typeable Period selector (presets like Last 7 Days plus natural-language relative & fixed expressions like 45m, 10d, or Jan 1 - Jan 2) with a portal-rendered Monday-first date range calendar, scrollable Month/Year dropdowns, connected week-row range bands, today highlight, and editable Start/End date and HH:MM time inputs that dynamically surface times in the trigger when modified from 00:00 / 23:59.",
    dependencies: [
      { name: "@radix-ui/react-slot" },
      { name: "class-variance-authority" },
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["@radix-ui/react-slot", "class-variance-authority", "lucide-react", "motion"],
    interaction:
      "Click Select Period to choose a preset or type relative/fixed expressions (45m, 10d, yesterday, Jan 1 - Jan 2) and press Enter. Click Select Date Range to pick start and end dates on the calendar, edit Start/End dates or 24-hour HH:MM times (notice the trigger adds timestamps automatically when changed from 00:00–23:59), then click Apply.",
    props: [
      {
        name: "value",
        type: "DateRangeValue",
        description: "Controlled range object ({ from: Date, to: Date, periodLabel?: string }).",
      },
      {
        name: "defaultValue",
        type: "DateRangeValue",
        description: "Initial range for uncontrolled usage.",
      },
      {
        name: "onValueChange",
        type: "(range: DateRangeValue | undefined) => void",
        description: "Fired whenever the selected range, preset, or time interval changes.",
      },
      {
        name: "onApply",
        type: "(range: DateRangeValue | undefined) => void",
        description: "Fired when Apply or Enter is pressed in the calendar popover.",
      },
      {
        name: "presets",
        type: "PeriodPreset[]",
        description: "Custom preset entries for the Period dropdown.",
      },
      {
        name: "side",
        type: "'top' | 'bottom'",
        description: "Preferred vertical popover placement (default 'bottom').",
        options: ["top", "bottom"],
      },
      {
        name: "align",
        type: "'start' | 'center' | 'end'",
        description: "Horizontal popover alignment relative to the trigger (default 'start').",
        options: ["start", "center", "end"],
      },
      {
        name: "disabled",
        type: "boolean",
        description: "Disables both Period and Date Range triggers.",
      },
    ],
    usage: `import { useState } from "react"
import { Calendar, type DateRangeValue } from "@/components/ui/calendar"

export function Example() {
  const [range, setRange] = useState<DateRangeValue | undefined>(undefined)

  return <Calendar value={range} onValueChange={setRange} />
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: calendarSource },
        { default: buttonSource },
        { default: mountedSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/calendar.tsx?raw"),
        import("@/components/ui/button.tsx?raw"),
        import("@/hooks/use-mounted.ts?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/calendar.tsx", content: calendarSource },
        { path: "components/ui/button.tsx", content: buttonSource },
        { path: "hooks/use-mounted.ts", content: mountedSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: CalendarShowcase,
  },
  {
    slug: "kbd",
    title: "Kbd",
    category: "Display",
    blurb:
      "Hard-edged squircle keyboard shortcut indicator and group helpers.",
    summary:
      "Static squircle keycap indicator (<kbd>) with three surface variants (default, outline, ghost), three compact sizes, and composable KbdGroup and KbdSeparator helpers for crisp shortcut displays.",
    dependencies: [
      { name: "class-variance-authority" },
      { name: "react" },
    ],
    installPackages: ["class-variance-authority"],
    interaction:
      "Displays a static squircle keyboard shortcut pairing (Toggle theme · Ctrl + D).",
    props: [
      {
        name: "variant",
        type: '"default" | "outline" | "ghost"',
        description: "Visual keycap surface style (default 'default').",
        options: ["default", "outline", "ghost"],
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        description: "Keycap height and typography scale (default 'md').",
        options: ["sm", "md", "lg"],
      },
    ],
    usage: "import { Kbd, KbdGroup, KbdSeparator } from \"@/components/ui/kbd\"\n\nexport function Example() {\n  return (\n    <KbdGroup>\n      <Kbd>Ctrl</Kbd>\n      <KbdSeparator>+</KbdSeparator>\n      <Kbd>D</Kbd>\n    </KbdGroup>\n  )\n}",
    hasBlueprint: true,
    loadFiles: async () => {
      const [{ default: kbdSource }] = await Promise.all([
        import("@/components/ui/kbd.tsx?raw"),
      ])
      return [{ path: "components/ui/kbd.tsx", content: kbdSource }]
    },
    component: KbdShowcase,
  },
  {
    slug: "card-field",
    title: "Card field",
    category: "Input",
    blurb:
      "Single-row checkout card input that auto-detects card networks, validates Luhn digits, and slides away to reveal MM/YY and CVC inline.",
    summary:
      "Crafted payment card field built on squircle surfaces and bouncy overshoot springs. Formats Visa, Mastercard, Amex, and Discover numbers with ghost digit guides, shakes on Luhn failure, and smoothly collapses to the last 4 digits upon completion so expiry and security code can be typed in the same row.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Type a card number or click 'Use test card' to watch brand detection and the automatic spring collapse into MM / YY and CVC. Click the last 4 digits or press Backspace from an empty expiry to re-expand the card number.",
    props: [
      {
        name: "amount",
        type: "number",
        description: "Charge amount shown in the Pay button (default 48).",
      },
      {
        name: "currency",
        type: "string",
        description: "Currency symbol prefix (default '$').",
      },
      {
        name: "onPay",
        type: "(card: CardDetails) => Promise<void> | void",
        description: "Payment handler invoked when submitting a valid card.",
      },
      {
        name: "testMode",
        type: "boolean",
        description: "Displays the 'Use test card' auto-fill trigger (default true).",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables tactile ticks, click cues, and status chimes (default true).",
      },
    ],
    usage: `import { CardField } from "@/components/ui/card-field"

export function Example() {
  return (
    <CardField
      amount={48}
      onPay={async (card) => {
        console.log("Charging", card)
      }}
    />
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: cardFieldSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/card-field.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/card-field.tsx", content: cardFieldSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: CardFieldShowcase,
  },
  {
    slug: "flip-clock",
    title: "Flip clock",
    category: "Display",
    blurb:
      "Oversized 3D split-flap timer, clock, and stopwatch tiles with mechanical spring hinge physics and interactive controls.",
    summary:
      "Mechanical split-flap display supporting three modes (timer, clock, and stopwatch) across two tile sizes. Features true 3D top-fold and bottom-unfold flap transitions with spring settle, split horizontal hinge line, preset durations, per-tile steppers, and tactile tick audio.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Pick a preset (1m, 5m, 10m, 25m) or hover a tile to adjust minutes and seconds with + / - steppers, then press Start to watch the 3D split-flap countdown.",
    props: [
      {
        name: "variant",
        type: '"clock" | "timer" | "stopwatch"',
        description: "Switches between live time, countdown timer, and count-up stopwatch (default 'clock').",
        options: ["clock", "timer", "stopwatch"],
      },
      {
        name: "size",
        type: '"md" | "lg"',
        description: "Controls tile dimensions and digit scale (default 'lg').",
        options: ["md", "lg"],
      },
      {
        name: "hour12",
        type: "boolean",
        description: "Uses 12-hour format with AM/PM badge in clock mode (default true).",
      },
      {
        name: "showSeconds",
        type: "boolean",
        description: "Renders a third seconds tile in clock mode (default false).",
      },
      {
        name: "defaultTimerSeconds",
        type: "number",
        description: "Initial countdown duration in seconds for timer mode (default 300).",
      },
      {
        name: "autoStart",
        type: "boolean",
        description: "Starts timer or stopwatch automatically on mount (default false).",
      },
      {
        name: "onComplete",
        type: "() => void",
        description: "Callback fired when timer mode reaches 00:00.",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables mechanical flip ticks and completion chimes (default true).",
      },
    ],
    usage: `import { FlipClock } from "@/components/ui/flip-clock"

export function Example() {
  return (
    <div className="flex flex-col items-center gap-8">
      <FlipClock variant="timer" defaultTimerSeconds={300} />
      {/* Also supports variant="clock" and variant="stopwatch" */}
    </div>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: flipClockSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/flip-clock.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/flip-clock.tsx", content: flipClockSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: FlipClockShowcase,
  },
  {
    slug: "file-upload",
    title: "File upload",
    category: "Input",
    blurb:
      "Dashed squircle dropzone that transitions into an animated file queue with image thumbnails, size validation, and live upload progress.",
    summary:
      "Drag-and-drop and click-to-browse file uploader styled with concentric squircle surfaces and spring transitions. Enforces max file count and size limits, previews image thumbnails, animates per-file upload progress bars, and supports single-item removal or clearing the queue.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Drag files over the dashed dropzone or click 'Select files' to queue items, inspect live progress bars and image previews, add more files, or remove individual items or all at once.",
    props: [
      {
        name: "maxFiles",
        type: "number",
        description: "Maximum number of queued files allowed (default 6).",
      },
      {
        name: "maxSizeBytes",
        type: "number",
        description: "Per-file size limit in bytes before marking an error (default 5MB).",
      },
      {
        name: "accept",
        type: "string",
        description: "Optional file input accept filter (e.g. 'image/*').",
      },
      {
        name: "onUpload",
        type: "(file: File, onProgress: (pct: number) => void) => Promise<void>",
        description: "Optional async uploader; falls back to simulated progress when omitted.",
      },
      {
        name: "onFilesChange",
        type: "(files: UploadFileItem[]) => void",
        description: "Fired whenever files are added, updated, or removed.",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables upload, click, and status sound cues (default true).",
      },
    ],
    usage: `import { FileUpload } from "@/components/ui/file-upload"

export function Example() {
  return <FileUpload maxFiles={6} maxSizeBytes={5 * 1024 * 1024} />
}`,
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: fileUploadSource },
        { default: buttonSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/file-upload.tsx?raw"),
        import("@/components/ui/button.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/file-upload.tsx", content: fileUploadSource },
        { path: "components/ui/button.tsx", content: buttonSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: FileUploadShowcase,
  },
  {
    slug: "music-player",
    title: "Music player",
    category: "Display",
    blurb:
      "Square album cover with a hover-revealed spinning vinyl disc and bottom-overlay track title, artist, and prev/next icons.",
    summary:
      "Interactive vinyl music player featuring a squircle album sleeve that slides out a spinning record at 0.75 rev/s (songs) or 0.55 rev/s (albums), pausing at the exact angle. Clicking the cover toggles playback, while hovering reveals the track title, artist, and clean Previous / Next icon controls inside the bottom edge.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: ["lucide-react", "motion"],
    interaction:
      "Hover the album cover to slide out the vinyl and reveal track name, artist, and Prev/Next icons inside the bottom edge; click the cover to play or pause; use Prev/Next to cycle tracks.",
    props: [
      {
        name: "tracks",
        type: "MusicTrack[]",
        description:
          "Optional playlist array ({ id?, artist, music, albumArt, audioSrc?, isSong? }) cycled by the Previous and Next icons.",
      },
      {
        name: "artist",
        type: "string",
        description: "Artist name when rendering a single track without tracks.",
      },
      {
        name: "music",
        type: "string",
        description: "Track or album title when rendering a single track.",
      },
      {
        name: "albumArt",
        type: "string",
        description: "Cover artwork URL for single-track mode.",
      },
      {
        name: "audioSrc",
        type: "string",
        description: "Audio file or stream URL played when clicking the cover.",
      },
      {
        name: "isSong",
        type: "boolean",
        description:
          "Controls vinyl spin speed: 0.75 rev/s for songs vs 0.55 rev/s for albums (default true).",
      },
      {
        name: "playing",
        type: "boolean",
        description: "Controlled play/pause state.",
      },
      {
        name: "defaultPlaying",
        type: "boolean",
        description: "Initial play state when uncontrolled (default false).",
      },
      {
        name: "onPlayingChange",
        type: "(playing: boolean) => void",
        description: "Called when play/pause toggles.",
      },
      {
        name: "isLoading",
        type: "boolean",
        description: "Displays animated skeleton placeholder while loading.",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables tactile click sound cues (default true).",
      },
    ],
    usage: "import { MusicPlayer } from \"@/components/ui/music-player\"\n\nexport function Example() {\n  return (\n    <MusicPlayer\n      artist=\"Nils Frahm\"\n      music=\"All Melody\"\n      albumArt=\"/cover.jpg\"\n      audioSrc=\"/track.mp3\"\n      isSong\n    />\n  )\n}",
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: musicPlayerSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/music-player.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/music-player.tsx", content: musicPlayerSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: MusicPlayerShowcase,
  },
  {
    slug: "navbar",
    title: "Navbar",
    category: "Navigation",
    blurb:
      "Height-expanding squircle navigation bar with a shared spring pill and multi-column editorial menu.",
    summary:
      "Navigation bar built as a single continuous concentric squircle surface. Hovering top-level items glides a shared layoutId pill behind labels and smoothly expands the entire navbar container height downward via ResizeObserver to reveal a 3-column editorial menu with sibling hover dimming and direction-aware horizontal crossfades. Collapses below @xl into an inline morphing accordion drawer.",
    dependencies: [
      { name: "lucide-react" },
      { name: "motion" },
      { name: "react" },
    ],
    installPackages: [
      "lucide-react",
      "motion",
    ],
    interaction:
      "Hover across Product, Components, Foundations, and Resources to watch the entire navbar expand in height and crossfade between 3-column menus; hover links in the primary column to dim siblings; use ArrowLeft/ArrowRight/Escape for keyboard navigation.",
    props: [
      {
        name: "items",
        type: "NavbarItem[]",
        description: "Top-level navigation links, each optionally expanding into multi-column editorial menus.",
        required: true,
      },
      {
        name: "brand",
        type: "NavbarBrand",
        description: "Optional leading brand mark, label, or link.",
      },
      {
        name: "trailing",
        type: "ReactNode",
        description: "Optional trailing slot when embedding custom controls beside the menu.",
      },
      {
        name: "activeId",
        type: "string",
        description: "Controlled active navigation item id.",
      },
      {
        name: "defaultActiveId",
        type: "string",
        description: "Initial active navigation item id when uncontrolled.",
      },
      {
        name: "onActiveChange",
        type: "(id: string) => void",
        description: "Called when a navigation link or submenu link is selected.",
      },
      {
        name: "sound",
        type: "boolean",
        description: "Enables subtle click and hover tick audio cues (default true).",
      },
    ],
    usage: "import { Navbar } from \"@/components/ui/navbar\"\n\nexport function Example() {\n  return (\n    <Navbar\n      brand={{ ariaLabel: \"Home\" }}\n      items={[\n        {\n          id: \"product\",\n          label: \"Product\",\n          columns: [\n            {\n              title: \"Explore\",\n              emphasis: \"primary\",\n              links: [\n                { label: \"Overview\", href: \"#overview\" },\n                { label: \"Motion Engine\", href: \"#motion\" },\n              ],\n            },\n            {\n              title: \"More\",\n              emphasis: \"secondary\",\n              links: [{ label: \"Docs\", href: \"#docs\" }],\n            },\n          ],\n        },\n        { id: \"pricing\", label: \"Pricing\", href: \"/pricing\" },\n      ]}\n    />\n  )\n}",
    hasBlueprint: true,
    loadFiles: async () => {
      const [
        { default: navbarSource },
        { default: motionSource },
        { default: soundSource },
      ] = await Promise.all([
        import("@/components/ui/navbar.tsx?raw"),
        import("@/lib/motion-tokens.ts?raw"),
        import("@/lib/sound.ts?raw"),
      ])
      return [
        { path: "components/ui/navbar.tsx", content: navbarSource },
        { path: "lib/motion-tokens.ts", content: motionSource },
        { path: "lib/sound.ts", content: soundSource },
      ]
    },
    component: NavbarShowcase,
  },
  {
    slug: "sidebar",
    title: "Sidebar",
    category: "Navigation",
    blurb: "Classic and split sidebars with compact and fully closed states.",
    summary:
      "Classic navigation expands folders inline. Split navigation keeps a persistent icon rail beside the selected section. Both layouts support search, pinned utilities and a custom footer.",
    interaction: "Drag the right edge to resize an expanded desktop sidebar. Double-click to reset. Try Split in Controls to see the Settings panel. Collapse it with the toggle beside its title, then select a rail icon to open that section.",
    dependencies: [
      { name: "motion" },
      { name: "lucide-react" },
      { name: "cn" },
      { name: "class-variance-authority" },
      { name: "@radix-ui/react-slot" },
    ],
    installPackages: [
      "motion",
      "lucide-react",
      "cn",
      "class-variance-authority",
      "@radix-ui/react-slot",
    ],
    props: [
      {
        name: "items",
        type: "SidebarItem[]",
        description: "Navigation entries with optional counts and children.",
      },
      { name: "side", type: '"left" | "right"', description: "Anchor navigation to the left (default) or right edge." },
      { name: "variant", type: '"classic" | "split"', description: "Show children inline or in a section panel." },
      { name: "mode", type: "SidebarMode", description: "Expanded, compact or closed." },
      { name: "utilities", type: "SidebarItem[]", description: "Navigation pinned above the footer." },
      { name: "defaultSection", type: "string", description: "Initially expanded section label." },
      { name: "searchable", type: "boolean", description: "Show the search field." },
      { name: "children", type: "ReactNode", description: "Page content displayed beside the sidebar inside a shared frame." },
      {
        name: "onModeChange",
        type: "(mode: SidebarMode) => void",
        description: "Updates the layout.",
      },
      {
        name: "collapseTo",
        type: '"compact" | "closed"',
        description: "Target of the collapse button.",
      },
    ],
    usage: `import { useState } from "react"
import { Sidebar, type SidebarMode } from "@/components/ui/sidebar"
import { Folder, House } from "lucide-react"

export function Example() {
  const [mode, setMode] = useState<SidebarMode>("expanded")
  const [active, setActive] = useState("Home")
  return (
    <div className="h-[28rem] w-full max-w-[700px]">
      <Sidebar
        brand="Studio"
        variant="classic"
        items={[
          { label: "Home", icon: <House /> },
          { label: "Folders", icon: <Folder />, children: ["Recent", "Shared"] },
        ]}
        active={active}
        onSelect={setActive}
        mode={mode}
        onModeChange={setMode}
      >
        <h2 className="p-4 text-lg font-semibold">{active}</h2>
      </Sidebar>
    </div>
  )
}`,
    hasBlueprint: true,
    fullStage: true,
    loadFiles: async () => [
      {
        path: "components/ui/sidebar.tsx",
        content: (await import("@/components/ui/sidebar.tsx?raw")).default,
      },
      {
        path: "components/ui/sidebar-resizer.tsx",
        content: (await import("@/components/ui/sidebar-resizer.tsx?raw")).default,
      },
      {
        path: "components/ui/sidebar-toggle-icon.tsx",
        content: (await import("@/components/ui/sidebar-toggle-icon.tsx?raw")).default,
      },
      {
        path: "components/ui/tooltip.tsx",
        content: (await import("@/components/ui/tooltip.tsx?raw")).default,
      },
      {
        path: "hooks/use-mounted.ts",
        content: (await import("@/hooks/use-mounted.ts?raw")).default,
      },
      {
        path: "components/ui/button.tsx",
        content: (await import("@/components/ui/button.tsx?raw")).default,
      },
      {
        path: "components/ui/input.tsx",
        content: (await import("@/components/ui/input.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
      {
        path: "lib/motion-tokens.ts",
        content: (await import("@/lib/motion-tokens.ts?raw")).default,
      },
      { path: "lib/sound.ts", content: (await import("@/lib/sound.ts?raw")).default },
    ],
    component: SidebarShowcase,
  },
  {
    slug: "table",
    title: "Table",
    category: "Display",
    blurb: "A simple table for structured text and numbers.",
    summary: "Display rows with column headers, subtle dividers and an optional footer.",
    interaction: "Hover or press a track to see its row highlight.",
    dependencies: [{ name: "cn" }],
    installPackages: ["cn"],
    props: [
      { name: "children", type: "ReactNode", description: "Native table sections and rows." },
      { name: "className", type: "string", description: "Additional styles for the table." },
    ],
    usage: `import { Table } from "@/components/ui/table"

export function Example() {
  return (
    <Table aria-label="Playlist">
      <thead><tr><th scope="col">Track</th><th scope="col">Artist</th></tr></thead>
      <tbody><tr><th scope="row">Window Seat</th><td>Mira Lane</td></tr></tbody>
    </Table>
  )
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/table.tsx",
        content: (await import("@/components/ui/table.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
    ],
    component: TableShowcase,
  },
  {
    slug: "textarea",
    title: "Textarea",
    category: "Input",
    blurb: "A multiline text field with optional automatic resizing.",
    summary:
      "Use a native textarea with a resize handle or let it grow with the message up to a fixed height.",
    interaction: "Type a message to see the field grow and the character count update.",
    dependencies: [{ name: "cn" }],
    installPackages: ["cn"],
    props: [
      { name: "autoGrow", type: "boolean", description: "Grow vertically as text wraps." },
      { name: "rows", type: "number", description: "Initial height in lines." },
    ],
    usage: `import { Textarea } from "@/components/ui/textarea"

export function Example() {
  return <Textarea autoGrow placeholder="Write a message…" aria-label="Message" />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/textarea.tsx",
        content: (await import("@/components/ui/textarea.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
    ],
    component: TextareaShowcase,
  },
  {
    slug: "otp-input",
    title: "OTP input",
    category: "Input",
    blurb: "One-time codes in a single row or two groups of three.",
    summary:
      "Enter a four-digit code or a six-digit code split into two groups. The field supports paste, autofill and masking.",
    interaction: "Type or paste a numeric code. Turn on masking to hide each digit.",
    dependencies: [{ name: "@base-ui/react" }],
    installPackages: ["@base-ui/react"],
    props: [
      {
        name: "variant",
        type: '"single" | "double"',
        description: "Four or six numeric slots.",
      },
      { name: "mask", type: "boolean", description: "Hide entered digits." },
      {
        name: "onValueComplete",
        type: "(code: string) => void",
        description: "Called when all slots are filled.",
      },
    ],
    usage: `import { OtpInput } from "@/components/ui/otp-input"

export function Example() {
  return <OtpInput variant="double" aria-label="Verification code" />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/otp-input.tsx",
        content: (await import("@/components/ui/otp-input.tsx?raw")).default,
      },
    ],
    component: OtpInputShowcase,
  },
  {
    slug: "alert-dialog",
    title: "Alert dialog",
    category: "Overlay",
    blurb: "Focused alerts for errors, confirmations and successful actions.",
    summary:
      "Show a compact success message, an error with an acknowledgment button or a warning with a cancel action.",
    interaction: "Open the alert and dismiss it with its controls or Escape.",
    dependencies: [
      { name: "@base-ui/react" },
      { name: "motion" },
      { name: "lucide-react" },
      { name: "cn" },
      { name: "class-variance-authority" },
      { name: "@radix-ui/react-slot" },
    ],
    installPackages: [
      "@base-ui/react",
      "motion",
      "lucide-react",
      "cn",
      "class-variance-authority",
      "@radix-ui/react-slot",
    ],
    props: [
      {
        name: "variant",
        type: '"success" | "error" | "warning"',
        description: "Alert tone and layout.",
      },
      { name: "trigger", type: "ReactElement", description: "Control that opens the dialog." },
      { name: "onConfirm", type: "() => void", description: "Runs on the primary action." },
    ],
    usage: `import { AlertDialog } from "@/components/ui/alert-dialog"

export function Example() {
  return <AlertDialog trigger={<button>Show alert</button>} title="Changes saved" description="Your profile is up to date." variant="success" />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/alert-dialog.tsx",
        content: (await import("@/components/ui/alert-dialog.tsx?raw")).default,
      },
      {
        path: "components/ui/button.tsx",
        content: (await import("@/components/ui/button.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
      {
        path: "lib/motion-tokens.ts",
        content: (await import("@/lib/motion-tokens.ts?raw")).default,
      },
    ],
    component: AlertDialogShowcase,
  },
  {
    slug: "avatar",
    title: "Avatar",
    category: "Display",
    blurb: "Profile photos with presence indicators and overlapping groups.",
    summary:
      "Display a photo with initials as a fallback. Add a presence indicator or stack several profiles with an overflow count.",
    interaction: "Choose a presence status or switch to a group with an overflow count.",
    dependencies: [{ name: "@base-ui/react" }],
    installPackages: ["@base-ui/react"],
    props: [
      { name: "name", type: "string", description: "Accessible name and fallback initials." },
      { name: "src", type: "string", description: "Portrait URL." },
      { name: "status", type: "string", description: "Optional presence indicator." },
      { name: "size", type: "number", description: "Diameter in pixels." },
    ],
    usage: `import { Avatar } from "@/components/ui/avatar"

export function Example() {
  return <Avatar name="Aria Wells" status="online" />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/avatar.tsx",
        content: (await import("@/components/ui/avatar.tsx?raw")).default,
      },
    ],
    component: AvatarShowcase,
  },
  {
    slug: "button-group",
    title: "Button group",
    category: "Actions",
    blurb: "Joined, split and expanding action toolbars.",
    summary:
      "Group actions in a single row or reveal labels as focus moves. Actions can confirm in place after an asynchronous operation.",
    interaction:
      "Hover or use arrow keys to reveal labels. Tap a collapsed action twice to activate it.",
    dependencies: [
      { name: "motion" },
      { name: "lucide-react" },
      { name: "cn" },
      { name: "class-variance-authority" },
      { name: "@radix-ui/react-slot" },
    ],
    installPackages: ["motion", "lucide-react", "cn", "class-variance-authority", "@radix-ui/react-slot"],
    props: [
      {
        name: "items",
        type: "ButtonGroupItem[]",
        description: "Actions with optional confirmations and async handlers.",
      },
      {
        name: "expanding",
        type: "boolean",
        description: "Reveal a label on hover, focus or touch.",
      },
      {
        name: "confirmDuration",
        type: "number",
        description: "Confirmation duration in milliseconds.",
      },
    ],
    usage: `import { ButtonGroup } from "@/components/ui/button-group"

export function Example() {
  return <ButtonGroup label="Messages" expanding items={[{ id: "save", icon: "↓", label: "Save" }]} />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/button-group.tsx",
        content: (await import("@/components/ui/button-group.tsx?raw")).default,
      },
      {
        path: "components/ui/button.tsx",
        content: (await import("@/components/ui/button.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
      {
        path: "lib/motion-tokens.ts",
        content: (await import("@/lib/motion-tokens.ts?raw")).default,
      },
    ],
    component: ButtonGroupShowcase,
  },
  {
    slug: "context-menu",
    title: "Context menu",
    category: "Overlay",
    blurb: "A pointer-positioned menu with nested actions.",
    summary:
      "Attach actions to a region and group related commands in submenus. The menu adjusts its position near viewport edges.",
    interaction: "Right-click, touch and hold, or focus the area and press Shift+F10.",
    dependencies: [{ name: "@base-ui/react" }, { name: "lucide-react" }],
    installPackages: ["@base-ui/react", "lucide-react"],
    props: [
      {
        name: "items",
        type: "ContextAction[]",
        description: "Actions with optional icons, separators and nested menus.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "Content that opens the context menu.",
      },
    ],
    usage: `import { Copy } from "lucide-react"
import { ContextMenu } from "@/components/ui/context-menu"

export function Example() {
  return <ContextMenu items={[{ label: "Copy", icon: <Copy />, onSelect: () => { void navigator.clipboard.writeText("Notes") } }]}>Notes</ContextMenu>
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/context-menu.tsx",
        content: (await import("@/components/ui/context-menu.tsx?raw")).default,
      },
    ],
    component: ContextMenuShowcase,
  },
  {
    slug: "rating",
    title: "Rating",
    category: "Selection",
    blurb: "Choose a score from one to five stars.",
    summary: "A group of native radio buttons with a star for each score. Hover to preview a rating or use the arrow keys to change it.",
    interaction: "Select a star or focus the group and use the arrow keys.",
    dependencies: [{ name: "lucide-react" }, { name: "motion" }, { name: "cn" }],
    installPackages: ["lucide-react", "motion", "cn"],
    props: [
      { name: "value", type: "number", description: "Controlled score from 1 to 5, or 0 for no selection." },
      { name: "defaultValue", type: "number", description: "Initial uncontrolled score. Defaults to 0." },
      { name: "onValueChange", type: "(value: number) => void", description: "Called when a score is selected." },
      { name: "size", type: '"sm" | "md" | "lg"', description: "Star size. Defaults to medium." },
      { name: "name", type: "string", description: "Field name for form submission." },
      { name: "disabled", type: "boolean", description: "Disables all five options." },
    ],
    usage: `import { Rating } from "@/components/ui/rating"

export function Example() {
  return <Rating name="experience" aria-label="Your experience" defaultValue={4} />
}`,
    hasBlueprint: true,
    loadFiles: async () => [
      {
        path: "components/ui/rating.tsx",
        content: (await import("@/components/ui/rating.tsx?raw")).default,
      },
      { path: "lib/utils.ts", content: (await import("@/lib/utils.ts?raw")).default },
      {
        path: "lib/motion-tokens.ts",
        content: (await import("@/lib/motion-tokens.ts?raw")).default,
      },
    ],
    component: RatingShowcase,
  },
]

export function getComponentBySlug(slug: string): ComponentEntry | undefined {
  return COMPONENTS_REGISTRY.find((item) => item.slug === slug)
}

function cmpLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

export function compareComponentsById(
  a: ComponentMeta,
  b: ComponentMeta
): number {
  return cmpLex(a.slug, b.slug)
}

export function compareComponentsByCategory(
  a: ComponentMeta,
  b: ComponentMeta
): number {
  const byCat = cmpLex(a.category.toLowerCase(), b.category.toLowerCase())
  if (byCat !== 0) return byCat
  return cmpLex(a.slug, b.slug)
}

export function formatComponentLabel(index: number, title: string): string {
  const prefix = index < 10 ? `0${index}` : `${index}`
  return `${prefix} ${title}`
}

export interface ComponentCategoryGroup<T extends ComponentMeta = ComponentMeta> {
  category: string
  items: T[]
}

export function groupComponentsByCategory<T extends ComponentMeta>(
  items: T[]
): ComponentCategoryGroup<T>[] {
  const sorted = [...items].sort(compareComponentsByCategory)
  const map = new Map<string, T[]>()
  for (const item of sorted) {
    const existing = map.get(item.category)
    if (existing) {
      existing.push(item)
    } else {
      map.set(item.category, [item])
    }
  }
  return Array.from(map.entries()).map(([category, groupItems]) => ({
    category,
    items: groupItems,
  }))
}
