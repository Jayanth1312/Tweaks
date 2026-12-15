import type { ComponentEntry } from "@/components-library/registry"
import AuthPageShowcase from "./auth"
import BillingPageShowcase from "./billing"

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
  {
    slug: "billing",
    title: "Billing & Payment",
    category: "Billing & Payment",
    viewsLabel: "Credit Card · PayPal · Apple Pay",
    blurb:
      "Focused payment method updater with a Credit card / PayPal / Apple Pay switcher, live 3D card preview over a scenic backdrop, and clean billing contact fields.",
    summary:
      "A clean, two-column Billing & Payment page composed from Tweak UI primitives (CardField, Tabs, RadioGroup, Switch, Checkbox, Input, EmailInput, Button, Badge, and Sonner) with annual/monthly pricing, promo code support (TWEAK20), inline validation, and Credit card / PayPal / Apple Pay tabs.",
    dependencies: [
      { name: "CardField" },
      { name: "Tabs" },
      { name: "RadioGroup" },
      { name: "Switch" },
      { name: "Checkbox" },
      { name: "Input" },
      { name: "Button" },
      { name: "Badge" },
      { name: "Sonner" },
    ],
    registryDependencies: [
      "card-field",
      "tabs",
      "radio-group",
      "switch",
      "checkbox",
      "input",
      "button",
      "badge",
      "sonner",
    ],
    component: BillingPageShowcase,
    loadFiles: async () => [
      {
        path: "pages-library/billing/billing-page.tsx",
        content: (await import("./billing/billing-page.tsx?raw")).default,
      },
    ],
  },
]

export function getPageBySlug(slug: string): PageEntry | undefined {
  return PAGES_REGISTRY.find((item) => item.slug === slug)
}
