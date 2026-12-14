import type { ComponentEntry } from "@/components-library/registry"
import AuthPageShowcase from "./auth"

export interface PageEntry extends ComponentEntry {
  registryDependencies?: string[]
  viewsLabel?: string
}

export const PAGES_REGISTRY: PageEntry[] = [
  {
    slug: "auth",
    title: "Auth",
    category: "Authentication",
    viewsLabel: "Sign In · Sign Up",
    blurb:
      "Split-screen sign in and sign up flow with simple inputs, a frosted see-through component preview on desktop, and a bottom-sheet layout on mobile.",
    summary:
      "A complete Sign In and Sign Up page built from Tweak UI primitives (Button, Input, and PasswordInput). Desktop displays a minimal split-screen layout with a frosted glass component preview over a scenic sunset backdrop; mobile adapts into a top scenic banner with a rounded bottom sheet.",
    dependencies: [{ name: "Button" }, { name: "Input" }],
    registryDependencies: ["button", "input"],
    component: AuthPageShowcase,
    loadFiles: async () => [
      {
        path: "pages-library/auth/auth-page.tsx",
        content: (await import("./auth/auth-page.tsx?raw")).default,
      },
    ],
  },
]

export function getPageBySlug(slug: string): PageEntry | undefined {
  return PAGES_REGISTRY.find((item) => item.slug === slug)
}
