import { lazy, type ComponentType, type LazyExoticComponent } from "react"

export interface ToolMeta {
  slug: string
  title: string
  blurb: string
  problem: string
  isHeuristic: boolean
  supportsTailwind?: boolean
}

export interface ToolComponentProps {
  meta: ToolMeta
}

export interface ToolEntry extends ToolMeta {
  component: LazyExoticComponent<ComponentType<ToolComponentProps>>
}

const LazyPlaceholderTool = lazy(() => import("./placeholder"))

export const TOOLS_REGISTRY: ToolEntry[] = [
  {
    slug: "nested-radius",
    title: "Nested radius",
    blurb: "Compute inner corner radius from outer radius, padding, and border.",
    problem:
      "Inner cards look pinched or disconnected when they share the outer card's radius instead of subtracting padding.",
    isHeuristic: false,
    supportsTailwind: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "easing-picker",
    title: "Easing picker",
    blurb: "Pick an easing curve by UI motion intent with live playback.",
    problem:
      "Generic ease-in-out feels sluggish for UI entrances and exits that need distinct deceleration.",
    isHeuristic: false,
    supportsTailwind: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "shadow-stacker",
    title: "Shadow stacker",
    blurb: "Build natural layered box-shadows that taper smoothly.",
    problem:
      "Single-layer box-shadows look muddy and flat instead of mimicking soft ambient and directional light.",
    isHeuristic: false,
    supportsTailwind: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "tap-target-checker",
    title: "Tap target checker",
    blurb: "Verify touch target dimensions against WCAG, Apple, and Material.",
    problem:
      "Small icon buttons often fail accessibility touch minimums even when their visual bounds look tidy.",
    isHeuristic: false,
    component: LazyPlaceholderTool,
  },
  {
    slug: "fluid-type-scale",
    title: "Fluid type scale",
    blurb: "Generate CSS clamp() type scales and flag 200% zoom issues.",
    problem:
      "Viewport-based clamp() formulas can accidentally block text scaling when users zoom to 200%.",
    isHeuristic: false,
    supportsTailwind: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "contrast-fixer",
    title: "Contrast fixer",
    blurb: "Nudge foreground lightness in OKLCH until contrast passes.",
    problem:
      "Arbitrary hex adjustments break hue consistency when fixing failing text contrast ratios.",
    isHeuristic: false,
    component: LazyPlaceholderTool,
  },
  {
    slug: "spacing-scale",
    title: "Spacing scale",
    blurb: "Generate a consistent 4px spacing scale and Tailwind v4 tokens.",
    problem:
      "Ad-hoc pixel gaps drift off-grid quickly without a shared base unit and step scale.",
    isHeuristic: false,
    supportsTailwind: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "line-height-measure",
    title: "Line-height and measure",
    blurb: "Balance font size, line height, and readable characters per line.",
    problem:
      "Long lines tire the eye and tight leading crowds ascenders when measure and size aren't paired.",
    isHeuristic: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "icon-text-pairing",
    title: "Icon-text pairing",
    blurb: "Size icons, stroke weights, and gaps relative to adjacent text.",
    problem:
      "Icons beside labels feel too heavy or too far away when sized without the text's line box in mind.",
    isHeuristic: true,
    component: LazyPlaceholderTool,
  },
  {
    slug: "button-padding",
    title: "Button padding",
    blurb: "Derive balanced button height, horizontal padding, and radius.",
    problem:
      "Buttons feel cramped or bloated when horizontal and vertical padding aren't proportional to line height.",
    isHeuristic: true,
    component: LazyPlaceholderTool,
  },
]

export function getToolBySlug(slug: string): ToolEntry | undefined {
  return TOOLS_REGISTRY.find((tool) => tool.slug === slug)
}
