import type { ComponentEntry } from "@/components-library/registry"
import AuthPageShowcase from "./auth"
import BillingPageShowcase from "./billing"
import SettingsShowcase from "./settings"
import InboxShowcase from "./inbox"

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
      "Sign in or create an account with Button, Input and PasswordInput. The template defaults to a centered form. Pass a background URL to enable the split layout shown in the preview.",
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
      "Update payment details with a live card preview and billing contact fields. The scenic background is optional.",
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
      "tab-group",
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
  {
    slug: "settings",
    title: "Settings",
    category: "Settings",
    viewsLabel: "Account · Billing · Appearance · Personalization · Capabilities · Notifications · Privacy · Wellbeing · Plugins · Code",
    blurb: "Search account, billing and chat preferences in a responsive settings dialog.",
    summary: "Pass value and onChange to connect preferences to your app. Supply billing to show plan details and invoices. Use SettingsList for signed-in devices, shared chats and connected apps. The gallery uses local sample data and resets on reload.",
    usage: `import { useState } from "react"
import { SettingsPage } from "@/pages/settings"
import { defaultSettings } from "@/lib/chat-settings"

export function Preferences() {
  const [value, setValue] = useState(defaultSettings)
  return <SettingsPage value={value} onChange={setValue} hiddenSections={["Code"]} />
}`,
    props: [
      { name: "value / defaultValue", type: "SettingsValue", description: "Provide controlled or initial settings. Start with defaultSettings." },
      { name: "onChange", type: "(next: SettingsValue) => void", description: "Apply changes to your app and persist them through your own service." },
      { name: "billing", type: "BillingInfo", description: "Supply plan features, a management action and invoices to enable Billing." },
      { name: "account / privacy / plugins / report", type: "ReactNode", description: "Render your own verification, sharing, connection and activity controls." },
      { name: "hiddenSections", type: "Section[]", description: "Remove unsupported sections from navigation and search." },
      { name: "apiKeysUrl", type: "string", description: "Optional link to your developer console." },
    ],
    dependencies: [
      { name: "Avatar" },
      { name: "Button" },
      { name: "Input" },
      { name: "Switch" },
      { name: "@base-ui/react" },
      { name: "Select" },
      { name: "Textarea" },
    ],
    installPackages: ["lucide-react", "@base-ui/react"],
    registryDependencies: ["avatar", "button", "input", "select", "switch", "textarea"],
    component: SettingsShowcase,
    loadFiles: async () => [
      {
        path: "pages-library/settings/settings-page.tsx",
        content: (await import("./settings/settings-page.tsx?raw")).default,
      },
      {
        path: "lib/chat-settings.ts",
        content: (await import("@/lib/chat-settings.ts?raw")).default,
      },
    ],
  },
  {
    slug: "inbox",
    title: "Inbox",
    category: "Notifications",
    viewsLabel: "All · Unread · Archived",
    blurb: "Review notifications, mark them as read and archive finished conversations.",
    summary: "Filter workspace updates by read status, clear unread items in bulk and restore archived notifications. The preview uses local data that resets on reload.",
    usage: `import { InboxPage } from "@/pages/inbox"

export function Notifications() {
  return <InboxPage defaultItems={[
    { id: "1", kind: "comment", title: "New comment", message: "Ready for review", time: "Just now" },
  ]} />
}`,
    props: [
      { name: "defaultItems", type: "InboxItem[]", description: "Initial notifications for local state." },
      { name: "items", type: "InboxItem[]", description: "Controlled notifications supplied by your app." },
      { name: "onChange", type: "(items: InboxItem[]) => void", description: "Receive the updated list after each action." },
    ],
    dependencies: [{ name: "Button" }, { name: "Tabs" }, { name: "lucide-react" }],
    installPackages: ["lucide-react"],
    registryDependencies: ["button", "tab-group"],
    component: InboxShowcase,
    loadFiles: async () => [
      {
        path: "pages-library/inbox/inbox-page.tsx",
        content: (await import("./inbox/inbox-page.tsx?raw")).default,
      },
    ],
  },
]

export function getPageBySlug(slug: string): PageEntry | undefined {
  return PAGES_REGISTRY.find((item) => item.slug === slug)
}
