import { useCallback } from "react"
import { usePreviewControl } from "./preview-controls"

export interface TweakOption {
  value: string
  label: string
}

export interface SegmentedTweakControl {
  kind: "segmented"
  key: string
  label: string
  defaultValue: string
  options: readonly (TweakOption & { updates?: Readonly<Record<string, string>> })[]
}

export interface SelectTweakControl {
  kind: "select"
  key: string
  label: string
  defaultValue: string
  options: readonly TweakOption[]
}

export interface ToggleTweakControl {
  kind: "toggle"
  key: string
  label: string
  defaultValue: boolean
}

export interface SliderTweakControl {
  kind: "slider"
  key: string
  label: string
  defaultValue: number
  min: number
  max: number
  step?: number
  unit?: string
}

export interface TextTweakControl {
  kind: "text"
  key: string
  label: string
  defaultValue: string
  placeholder?: string
  maxLength?: number
}

export interface MascotShapeTweakControl {
  kind: "mascot-shape"
  key: string
  label: string
  defaultValue: string
  options: readonly TweakOption[]
}

export interface ColorSwatchesTweakControl {
  kind: "color-swatches"
  key: string
  label: string
  defaultValue: string
  options: readonly TweakOption[]
}

export type TweakControl =
  | SegmentedTweakControl
  | SelectTweakControl
  | ToggleTweakControl
  | SliderTweakControl
  | TextTweakControl
  | MascotShapeTweakControl
  | ColorSwatchesTweakControl

const SPINNER_VARIANT_OPTIONS: readonly TweakOption[] = [
  { value: "featured", label: "Featured (4)" },
  { value: "default", label: "Default" },
  { value: "orbital", label: "Orbital" },
  { value: "aperture", label: "Aperture" },
  { value: "helix", label: "Helix" },
  { value: "tesseract", label: "Tesseract" },
  { value: "pendulum", label: "Pendulum" },
  { value: "matrix", label: "Matrix" },
  { value: "perimeter", label: "Perimeter" },
  { value: "crosshair", label: "Crosshair" },
  { value: "braille", label: "Braille" },
  { value: "cipher", label: "Cipher" },
  { value: "equalizer", label: "Equalizer" },
  { value: "gooey", label: "Gooey" },
  { value: "sonar", label: "Sonar" },
  { value: "infinity", label: "Infinity" },
  { value: "magnetic-dots", label: "Magnetic Dots" },
  { value: "infinity-ribbon", label: "Infinity Ribbon" },
  { value: "dna-helix", label: "DNA Helix" },
  { value: "origami-fold", label: "Origami Fold" },
  { value: "morphing-polygon", label: "Morphing Polygon" },
  { value: "quantum-grid", label: "Quantum Grid" },
  { value: "newton-cradle", label: "Newton Cradle" },
  { value: "pendulum-wave", label: "Pendulum Wave" },
  { value: "kinetic-bars", label: "Kinetic Bars" },
  { value: "orbital-eclipse", label: "Orbital Eclipse" },
  { value: "radar-sonar", label: "Radar Sonar" },
  { value: "segmented-arc", label: "Segmented Arc" },
]

export const COMPONENT_TWEAKS: Record<string, readonly TweakControl[]> = {
  sidebar: [
    {
      kind: "segmented",
      key: "side",
      label: "Side",
      defaultValue: "left",
      options: [
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
      ],
    },
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "classic",
      options: [
        { value: "classic", label: "Classic", updates: { mode: "expanded" } },
        { value: "split", label: "Split", updates: { mode: "expanded" } },
      ],
    },
    {
      kind: "select",
      key: "mode",
      label: "State",
      defaultValue: "expanded",
      options: [
        { value: "expanded", label: "Expanded" },
        { value: "compact", label: "Compact" },
        { value: "closed", label: "Closed" },
      ],
    },
    {
      kind: "segmented",
      key: "collapse",
      label: "Collapse to",
      defaultValue: "compact",
      options: [
        { value: "compact", label: "Compact", updates: { mode: "compact" } },
        { value: "closed", label: "Closed", updates: { mode: "closed" } },
      ],
    },
    { kind: "toggle", key: "search", label: "Search", defaultValue: false },
  ],
  textarea: [
    { kind: "toggle", key: "grow", label: "Auto grow", defaultValue: true },
    { kind: "toggle", key: "disabled", label: "Disabled", defaultValue: false },
    {
      kind: "text",
      key: "placeholder",
      label: "Placeholder",
      defaultValue: "Write a message…",
    },
  ],
  "otp-input": [
    {
      kind: "segmented",
      key: "variant",
      label: "Layout",
      defaultValue: "single",
      options: [
        { value: "single", label: "Single" },
        { value: "double", label: "Double" },
      ],
    },
    { kind: "toggle", key: "mask", label: "Mask digits", defaultValue: false },
    { kind: "toggle", key: "disabled", label: "Disabled", defaultValue: false },
  ],
  "alert-dialog": [
    {
      kind: "select",
      key: "variant",
      label: "Variant",
      defaultValue: "error",
      options: [
        { value: "error", label: "Error" },
        { value: "success", label: "Success" },
        { value: "warning", label: "Warning" },
      ],
    },
  ],
  avatar: [
    {
      kind: "segmented",
      key: "variant",
      label: "Layout",
      defaultValue: "single",
      options: [
        { value: "single", label: "Single" },
        { value: "group", label: "Group" },
      ],
    },
    {
      kind: "select",
      key: "status",
      label: "Presence",
      defaultValue: "online",
      options: [
        { value: "online", label: "Online" },
        { value: "offline", label: "Offline" },
        { value: "away", label: "Away" },
        { value: "busy", label: "Busy" },
        { value: "none", label: "None" },
      ],
    },
    { kind: "slider", key: "size", label: "Size", defaultValue: 64, min: 32, max: 64, step: 4 },
  ],
  "button-group": [
    {
      kind: "select",
      key: "variant",
      label: "Layout",
      defaultValue: "expanding",
      options: [
        { value: "expanding", label: "Expanding" },
        { value: "joined", label: "Joined" },
        { value: "split", label: "Split" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
  ],
  "context-menu": [{ kind: "toggle", key: "nested", label: "Submenu", defaultValue: true }],
  rating: [
    {
      kind: "segmented",
      key: "size",
      label: "Star size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "Small" },
        { value: "md", label: "Medium" },
        { value: "lg", label: "Large" },
      ],
    },
    { kind: "toggle", key: "disabled", label: "Disabled", defaultValue: false },
  ],
  button: [
    {
      kind: "select",
      key: "variant",
      label: "Variant",
      defaultValue: "solid",
      options: [
        { value: "solid", label: "Solid" },
        { value: "soft", label: "Soft" },
        { value: "outline", label: "Outline" },
        { value: "ghost", label: "Ghost" },
        { value: "link", label: "Link" },
        { value: "destructive", label: "Destructive" },
      ],
    },
    {
      kind: "select",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "Small (sm)" },
        { value: "md", label: "Medium (md)" },
        { value: "lg", label: "Large (lg)" },
        { value: "icon-sm", label: "Icon Small" },
        { value: "icon", label: "Icon Medium" },
        { value: "icon-lg", label: "Icon Large" },
      ],
    },
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Button",
      placeholder: "Button label...",
      maxLength: 32,
    },
    {
      kind: "toggle",
      key: "loading",
      label: "Loading",
      defaultValue: false,
    },
  ],

  badge: [
    {
      kind: "select",
      key: "variant",
      label: "Variant",
      defaultValue: "outline",
      options: [
        { value: "default", label: "Default" },
        { value: "secondary", label: "Secondary" },
        { value: "soft", label: "Soft" },
        { value: "outline", label: "Outline" },
        { value: "accent", label: "Accent" },
        { value: "success", label: "Success" },
        { value: "destructive", label: "Destructive" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Badge",
      placeholder: "Badge text...",
      maxLength: 28,
    },
    {
      kind: "toggle",
      key: "dot",
      label: "Status dot",
      defaultValue: false,
    },
    {
      kind: "toggle",
      key: "pulse",
      label: "Pulse dot",
      defaultValue: false,
    },
  ],

  input: [
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Display name",
      placeholder: "Field label...",
      maxLength: 36,
    },
    {
      kind: "text",
      key: "placeholder",
      label: "Placeholder",
      defaultValue: "Type something...",
      placeholder: "Placeholder...",
      maxLength: 48,
    },
    {
      kind: "toggle",
      key: "clearable",
      label: "Clearable",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "error",
      label: "Error state",
      defaultValue: false,
    },
  ],

  "smooth-input": [
    {
      kind: "segmented",
      key: "caretVariant",
      label: "Caret",
      defaultValue: "default",
      options: [
        { value: "default", label: "Default" },
        { value: "accent", label: "Accent" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Smooth input",
      placeholder: "Field label...",
      maxLength: 36,
    },
    {
      kind: "text",
      key: "placeholder",
      label: "Placeholder",
      defaultValue: "Type something...",
      placeholder: "Placeholder...",
      maxLength: 48,
    },
    {
      kind: "toggle",
      key: "clearable",
      label: "Clearable",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "error",
      label: "Error state",
      defaultValue: false,
    },
  ],

  checkbox: [
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Accept terms and conditions",
      placeholder: "Label...",
      maxLength: 48,
    },
    {
      kind: "text",
      key: "description",
      label: "Description",
      defaultValue: "",
      placeholder: "Optional helper text...",
      maxLength: 72,
    },
    {
      kind: "toggle",
      key: "indeterminate",
      label: "Indeterminate",
      defaultValue: false,
    },
    {
      kind: "toggle",
      key: "disabled",
      label: "Disabled",
      defaultValue: false,
    },
  ],

  "radio-group": [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "default",
      options: [
        { value: "default", label: "Default" },
        { value: "card", label: "Card" },
      ],
    },
    {
      kind: "segmented",
      key: "orientation",
      label: "Layout",
      defaultValue: "horizontal",
      options: [
        { value: "horizontal", label: "Row" },
        { value: "vertical", label: "Stack" },
      ],
    },
  ],

  switch: [
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "text",
      key: "label",
      label: "Label",
      defaultValue: "Bouncy detent",
      placeholder: "Switch label...",
      maxLength: 40,
    },
    {
      kind: "text",
      key: "description",
      label: "Description",
      defaultValue: "",
      placeholder: "Optional description...",
      maxLength: 72,
    },
    {
      kind: "toggle",
      key: "disabled",
      label: "Disabled",
      defaultValue: false,
    },
  ],

  accordion: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "flush",
      options: [
        { value: "flush", label: "Flush" },
        { value: "separated", label: "Separated" },
      ],
    },
    {
      kind: "segmented",
      key: "type",
      label: "Selection",
      defaultValue: "single",
      options: [
        { value: "single", label: "Single" },
        { value: "multiple", label: "Multiple" },
      ],
    },
    {
      kind: "toggle",
      key: "collapsible",
      label: "Collapsible",
      defaultValue: true,
    },
  ],

  breadcrumbs: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "minimal",
      options: [
        { value: "minimal", label: "Minimal" },
        { value: "pill", label: "Pill" },
      ],
    },
    {
      kind: "segmented",
      key: "separatorVariant",
      label: "Separator",
      defaultValue: "chevron",
      options: [
        { value: "chevron", label: "Chevron" },
        { value: "slash", label: "Slash" },
      ],
    },
    {
      kind: "segmented",
      key: "maxItems",
      label: "Max items",
      defaultValue: "all",
      options: [
        { value: "all", label: "All" },
        { value: "3", label: "3" },
        { value: "2", label: "2" },
      ],
    },
  ],

  "tab-group": [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "segmented",
      options: [
        { value: "segmented", label: "Segmented" },
        { value: "underline", label: "Underline" },
        { value: "pills", label: "Pills" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
      ],
    },
  ],

  dropdown: [
    {
      kind: "segmented",
      key: "side",
      label: "Side",
      defaultValue: "bottom",
      options: [
        { value: "bottom", label: "Bottom" },
        { value: "top", label: "Top" },
      ],
    },
    {
      kind: "segmented",
      key: "align",
      label: "Align",
      defaultValue: "center",
      options: [
        { value: "start", label: "Start" },
        { value: "center", label: "Center" },
        { value: "end", label: "End" },
      ],
    },
  ],

  select: [
    {
      kind: "text",
      key: "placeholder",
      label: "Placeholder",
      defaultValue: "Select an option...",
      placeholder: "Placeholder...",
      maxLength: 40,
    },
    {
      kind: "toggle",
      key: "searchable",
      label: "Searchable",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "error",
      label: "Error state",
      defaultValue: false,
    },
  ],

  mascot: [
    {
      kind: "mascot-shape",
      key: "shape",
      label: "Shape",
      defaultValue: "squircle",
      options: [
        { value: "circle", label: "Circle" },
        { value: "pebble", label: "Pebble" },
        { value: "squircle", label: "Squircle" },
        { value: "capsule", label: "Capsule" },
        { value: "triangle", label: "Triangle" },
        { value: "hexagon", label: "Hexagon" },
        { value: "cloud", label: "Cloud" },
        { value: "droplet", label: "Droplet" },
      ],
    },
    {
      kind: "color-swatches",
      key: "color",
      label: "Colour",
      defaultValue: "#EFECE4",
      options: [
        { value: "#0D0E12", label: "Black" },
        { value: "#855836", label: "Brown" },
        { value: "#E54837", label: "Red" },
        { value: "#EC8426", label: "Orange" },
        { value: "#EEB128", label: "Yellow" },
        { value: "#38C67D", label: "Green" },
        { value: "#30BC98", label: "Teal" },
        { value: "#3791EC", label: "Blue" },
        { value: "#8558F1", label: "Purple" },
        { value: "#E052A6", label: "Pink" },
        { value: "#9C9C9E", label: "Grey" },
        { value: "#EFECE4", label: "Cream" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "xl",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
        { value: "xl", label: "XL" },
      ],
    },
    {
      kind: "slider",
      key: "proximity",
      label: "Proximity",
      defaultValue: 144,
      min: 0,
      max: 240,
      step: 12,
      unit: "px",
    },
    {
      kind: "toggle",
      key: "animated",
      label: "Idle blink",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "followCursor",
      label: "Follow cursor",
      defaultValue: true,
    },
  ],

  "credit-card": [
    {
      kind: "select",
      key: "vendor",
      label: "Network",
      defaultValue: "visa",
      options: [
        { value: "visa", label: "Visa" },
        { value: "mastercard", label: "Mastercard" },
        { value: "amex", label: "Amex" },
        { value: "discover", label: "Discover" },
      ],
    },
    {
      kind: "text",
      key: "issuer",
      label: "Issuer",
      defaultValue: "Untitled.",
      placeholder: "Issuer name...",
      maxLength: 24,
    },
    {
      kind: "text",
      key: "holderName",
      label: "Holder",
      defaultValue: "JOHN DOE",
      placeholder: "Cardholder...",
      maxLength: 28,
    },
    {
      kind: "slider",
      key: "maxTilt",
      label: "Max tilt",
      defaultValue: 14,
      min: 4,
      max: 24,
      step: 1,
      unit: "°",
    },
    {
      kind: "toggle",
      key: "contactless",
      label: "Contactless",
      defaultValue: true,
    },
  ],

  tooltip: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "inverted",
      options: [
        { value: "inverted", label: "Inverted" },
        { value: "surface", label: "Surface" },
      ],
    },
    {
      kind: "segmented",
      key: "side",
      label: "Side",
      defaultValue: "top",
      options: [
        { value: "top", label: "Top" },
        { value: "right", label: "Right" },
        { value: "bottom", label: "Bottom" },
        { value: "left", label: "Left" },
      ],
    },
    {
      kind: "slider",
      key: "delayDuration",
      label: "Delay",
      defaultValue: 350,
      min: 0,
      max: 600,
      step: 50,
      unit: "ms",
    },
    {
      kind: "text",
      key: "shortcut",
      label: "Shortcut",
      defaultValue: "⌘D",
      placeholder: "None",
      maxLength: 10,
    },
  ],

  progress: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "comet",
      options: [
        { value: "comet", label: "Comet" },
        { value: "solid", label: "Solid" },
      ],
    },
    {
      kind: "segmented",
      key: "glow",
      label: "Glow",
      defaultValue: "accent",
      options: [
        { value: "accent", label: "Accent" },
        { value: "adaptive", label: "Adaptive" },
        { value: "cool", label: "Cool" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "slider",
      key: "value",
      label: "Value",
      defaultValue: 68,
      min: 0,
      max: 100,
      step: 1,
      unit: "%",
    },
    {
      kind: "toggle",
      key: "indeterminate",
      label: "Indeterminate",
      defaultValue: false,
    },
  ],

  slider: [
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "segmented",
      key: "step",
      label: "Step",
      defaultValue: "1",
      options: [
        { value: "1", label: "1" },
        { value: "5", label: "5" },
        { value: "10", label: "10" },
        { value: "25", label: "25" },
      ],
    },
    {
      kind: "toggle",
      key: "showValue",
      label: "Show value",
      defaultValue: false,
    },
    {
      kind: "toggle",
      key: "disabled",
      label: "Disabled",
      defaultValue: false,
    },
  ],

  "scroll-progress": [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "comet",
      options: [
        { value: "comet", label: "Comet" },
        { value: "solid", label: "Solid" },
      ],
    },
    {
      kind: "segmented",
      key: "glow",
      label: "Glow",
      defaultValue: "accent",
      options: [
        { value: "accent", label: "Accent" },
        { value: "adaptive", label: "Adaptive" },
        { value: "cool", label: "Cool" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "sm",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "toggle",
      key: "showPercentage",
      label: "Show percent",
      defaultValue: false,
    },
  ],

  sheet: [
    {
      kind: "toggle",
      key: "floating",
      label: "Floating inset",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "dismissible",
      label: "Swipe to dismiss",
      defaultValue: true,
    },
  ],

  dialog: [
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "sm",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
        { value: "xl", label: "XL" },
      ],
    },
    {
      kind: "segmented",
      key: "role",
      label: "Role",
      defaultValue: "dialog",
      options: [
        { value: "dialog", label: "Dialog" },
        { value: "alertdialog", label: "Alert" },
      ],
    },
    {
      kind: "toggle",
      key: "closeOnBackdropClick",
      label: "Backdrop close",
      defaultValue: true,
    },
  ],

  pagination: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "capsule",
      options: [
        { value: "capsule", label: "Capsule" },
        { value: "minimal", label: "Minimal" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
      ],
    },
    {
      kind: "slider",
      key: "totalPages",
      label: "Pages",
      defaultValue: 12,
      min: 4,
      max: 24,
      step: 1,
    },
    {
      kind: "slider",
      key: "siblingCount",
      label: "Siblings",
      defaultValue: 1,
      min: 0,
      max: 2,
      step: 1,
    },
  ],

  codeblock: [
    {
      kind: "toggle",
      key: "showLineNumbers",
      label: "Line numbers",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "copyable",
      label: "Copy button",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "downloadable",
      label: "Download button",
      defaultValue: false,
    },
  ],

  "command-menu": [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "floating",
      options: [
        { value: "floating", label: "Floating" },
        { value: "panel", label: "Panel" },
        { value: "compact", label: "Compact" },
      ],
    },
  ],

  spinner: [
    {
      kind: "select",
      key: "variant",
      label: "Variant",
      defaultValue: "featured",
      options: SPINNER_VARIANT_OPTIONS,
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "xl",
      options: [
        { value: "xs", label: "XS" },
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
        { value: "xl", label: "XL" },
      ],
    },
    {
      kind: "segmented",
      key: "speed",
      label: "Speed",
      defaultValue: "normal",
      options: [
        { value: "slow", label: "Slow" },
        { value: "normal", label: "Normal" },
        { value: "fast", label: "Fast" },
      ],
    },
  ],

  "gooey-sidebar": [
    {
      kind: "segmented",
      key: "variant",
      label: "Surface",
      defaultValue: "surface",
      options: [
        { value: "surface", label: "Surface" },
        { value: "inverted", label: "Inverted" },
      ],
    },
    {
      kind: "slider",
      key: "width",
      label: "Width",
      defaultValue: 272,
      min: 200,
      max: 320,
      step: 8,
      unit: "px",
    },
    {
      kind: "slider",
      key: "panelRadius",
      label: "Radius",
      defaultValue: 20,
      min: 12,
      max: 28,
      step: 2,
      unit: "px",
    },
    {
      kind: "slider",
      key: "gooeyStdDeviation",
      label: "Gooey blur",
      defaultValue: 5,
      min: 2,
      max: 14,
      step: 1,
    },
  ],

  kbd: [
    {
      kind: "segmented",
      key: "variant",
      label: "Variant",
      defaultValue: "default",
      options: [
        { value: "default", label: "Default" },
        { value: "outline", label: "Outline" },
        { value: "ghost", label: "Ghost" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "md",
      options: [
        { value: "sm", label: "SM" },
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
  ],

  "flip-clock": [
    {
      kind: "segmented",
      key: "variant",
      label: "Mode",
      defaultValue: "clock",
      options: [
        { value: "timer", label: "Timer" },
        { value: "clock", label: "Clock" },
        { value: "stopwatch", label: "Stopwatch" },
      ],
    },
    {
      kind: "segmented",
      key: "size",
      label: "Size",
      defaultValue: "lg",
      options: [
        { value: "md", label: "MD" },
        { value: "lg", label: "LG" },
      ],
    },
    {
      kind: "toggle",
      key: "hour12",
      label: "12-hour clock",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "showSeconds",
      label: "Show seconds",
      defaultValue: true,
    },
  ],

  "expanding-ai-input": [
    {
      kind: "segmented",
      key: "align",
      label: "Origin",
      defaultValue: "center",
      options: [
        { value: "start", label: "Start" },
        { value: "center", label: "Center" },
        { value: "end", label: "End" },
      ],
    },
    {
      kind: "text",
      key: "placeholder",
      label: "Placeholder",
      defaultValue: "Ask anything...",
      placeholder: "Placeholder...",
      maxLength: 48,
    },
    {
      kind: "toggle",
      key: "showPlusButton",
      label: "Plus menu",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "showThinkToggle",
      label: "Think pill",
      defaultValue: true,
    },
  ],

  sonner: [
    {
      kind: "select",
      key: "variant",
      label: "Variant",
      defaultValue: "default",
      options: [
        { value: "default", label: "Default" },
        { value: "success", label: "Success" },
        { value: "info", label: "Info" },
        { value: "warning", label: "Warning" },
        { value: "error", label: "Error" },
        { value: "action", label: "With action" },
        { value: "promise", label: "Promise" },
        { value: "burst", label: "Stack burst" },
      ],
    },
    {
      kind: "select",
      key: "position",
      label: "Position",
      defaultValue: "bottom-right",
      options: [
        { value: "bottom-right", label: "Bottom right" },
        { value: "bottom-center", label: "Bottom center" },
        { value: "bottom-left", label: "Bottom left" },
        { value: "top-right", label: "Top right" },
        { value: "top-center", label: "Top center" },
        { value: "top-left", label: "Top left" },
      ],
    },
    {
      kind: "toggle",
      key: "expand",
      label: "Expand stack",
      defaultValue: false,
    },
    {
      kind: "toggle",
      key: "closeButton",
      label: "Close button",
      defaultValue: true,
    },
    {
      kind: "toggle",
      key: "sound",
      label: "Sound chimes",
      defaultValue: true,
    },
  ],
  navbar: [
    {
      kind: "segmented",
      key: "viewport",
      label: "Layout",
      defaultValue: "auto",
      options: [
        { value: "auto", label: "Auto" },
        { value: "desktop", label: "Desktop" },
        { value: "mobile", label: "Mobile" },
      ],
    },
  ],
}

export function getComponentTweaks(slug: string): readonly TweakControl[] {
  return COMPONENT_TWEAKS[slug] ?? []
}

export function hasComponentTweaks(slug: string): boolean {
  return (COMPONENT_TWEAKS[slug]?.length ?? 0) > 0
}

export function tweakControlKey(slug: string, key: string): string {
  return `${slug}-tweak-${key}`
}

export function useTweakString<T extends string = string>(
  slug: string,
  key: string,
  defaultValue: T
): [T, (value: T) => void] {
  const [raw, setRaw] = usePreviewControl(
    tweakControlKey(slug, key),
    defaultValue
  )
  return [raw as T, setRaw as (value: T) => void]
}

export function useTweakBoolean(
  slug: string,
  key: string,
  defaultValue: boolean
): [boolean, (value: boolean) => void] {
  const [raw, setRaw] = usePreviewControl(
    tweakControlKey(slug, key),
    defaultValue ? "true" : "false"
  )
  const setBool = useCallback(
    (next: boolean) => setRaw(next ? "true" : "false"),
    [setRaw]
  )
  return [raw === "true", setBool]
}

export function useTweakNumber(
  slug: string,
  key: string,
  defaultValue: number
): [number, (value: number) => void] {
  const [raw, setRaw] = usePreviewControl(
    tweakControlKey(slug, key),
    String(defaultValue)
  )
  const parsed = Number(raw)
  const value = Number.isFinite(parsed) ? parsed : defaultValue
  const setNum = useCallback(
    (next: number) => setRaw(String(next)),
    [setRaw]
  )
  return [value, setNum]
}
