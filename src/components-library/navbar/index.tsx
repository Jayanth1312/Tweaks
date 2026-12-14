import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { PagePrototype } from "@/components/detail/page-prototype"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import { Navbar, type NavbarItem } from "@/components/ui/navbar"
import { useScreenSize } from "@/hooks/use-screen-size"
import type { ComponentShowcaseProps } from "@/components-library/registry"

const DEMO_ITEMS: NavbarItem[] = [
  {
    id: "product",
    label: "Product",
    columns: [
      {
        title: "Explore Product",
        emphasis: "primary",
        links: [
          { id: "overview", label: "Explore All" },
          { id: "motion-engine", label: "Motion Engine" },
          { id: "token-studio", label: "Token Studio" },
          { id: "squircle", label: "Squircle Primitives" },
          { id: "sound", label: "Tactile Audio" },
        ],
      },
      {
        title: "Capabilities",
        emphasis: "secondary",
        links: [
          { id: "compare", label: "Spring Presets" },
          { id: "theming", label: "Dual-Theme OKLCH" },
          { id: "a11y", label: "Reduced Motion" },
          { id: "cli", label: "Registry CLI" },
        ],
      },
      {
        title: "More from Tweak",
        emphasis: "secondary",
        links: [
          { id: "docs", label: "Documentation" },
          { id: "rules", label: "Design Rules" },
          { id: "changelog", label: "Release Notes" },
        ],
      },
    ],
  },
  {
    id: "components",
    label: "Components",
    columns: [
      {
        title: "Collections",
        emphasis: "primary",
        links: [
          { id: "all-components", label: "All Components" },
          { id: "navigation", label: "Navigation" },
          { id: "inputs", label: "Smart Inputs" },
          { id: "surfaces", label: "Surfaces" },
          { id: "feedback", label: "Feedback" },
        ],
      },
      {
        title: "Featured",
        emphasis: "secondary",
        links: [
          { id: "card-field", label: "Card Field" },
          { id: "flip-clock", label: "Flip Clock" },
          { id: "music-player", label: "Music Player" },
          { id: "file-upload", label: "File Upload" },
        ],
      },
      {
        title: "Patterns",
        emphasis: "secondary",
        links: [
          { id: "command-palette", label: "Command Palette" },
          { id: "dynamic-island", label: "Dynamic Island" },
          { id: "code-block", label: "Code Block" },
        ],
      },
    ],
  },
  {
    id: "foundations",
    label: "Foundations",
    columns: [
      {
        title: "Visual Language",
        emphasis: "primary",
        links: [
          { id: "geometry", label: "Concentric Radii" },
          { id: "spacing", label: "4px Rhythm Grid" },
          { id: "surfaces-tokens", label: "Surface Hierarchy" },
          { id: "typography", label: "Type & Tabular Figs" },
        ],
      },
      {
        title: "Motion Physics",
        emphasis: "secondary",
        links: [
          { id: "springs", label: "Interruptible Springs" },
          { id: "gestures", label: "Press & Drag Curves" },
          { id: "layout-id", label: "Shared Layout" },
        ],
      },
      {
        title: "Color & Contrast",
        emphasis: "secondary",
        links: [
          { id: "light-dark", label: "Light & Dark Modes" },
          { id: "accents", label: "Hairline Borders" },
          { id: "focus-rings", label: "Focus Indicators" },
        ],
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    columns: [
      {
        title: "Guides & Tools",
        emphasis: "primary",
        links: [
          { id: "quickstart", label: "Quickstart Guide" },
          { id: "tailwind-v4", label: "Tailwind v4 Setup" },
          { id: "figma-kit", label: "Design Tokens" },
        ],
      },
      {
        title: "Engineering",
        emphasis: "secondary",
        links: [
          { id: "typescript", label: "TypeScript Types" },
          { id: "container-queries", label: "Container Queries" },
          { id: "sound-api", label: "Web Audio Cues" },
        ],
      },
      {
        title: "Community",
        emphasis: "secondary",
        links: [
          { id: "showcase", label: "Showcase" },
          { id: "updates", label: "Changelog" },
          { id: "license", label: "MIT License" },
        ],
      },
    ],
  },
  {
    id: "pricing",
    label: "Pricing",
    href: "#pricing",
  },
  {
    id: "updates",
    label: "Updates",
    href: "#updates",
  },
]

export default function NavbarShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [viewport] = useTweakString<"auto" | "desktop" | "mobile">(
    meta.slug,
    "viewport",
    "auto"
  )
  const screenSize = useScreenSize()
  const isMobileMockup =
    viewport === "mobile" ||
    (viewport === "auto" && screenSize.lessThan("md"))
  const [activeId, setActiveId] = useState("product")

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center pt-12 sm:pt-14">
      <PagePrototype
        mobile={isMobileMockup}
        hideHeader
        topOverlay={
          <Navbar
            brand={{ ariaLabel: "Tweak" }}
            items={DEMO_ITEMS}
            activeId={activeId}
            onActiveChange={setActiveId}
          />
        }
      />
    </div>
  )
}
