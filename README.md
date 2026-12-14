# Tweaks

A collection of crafted React UI components with spring-driven motion, squircle geometry, dual-theme tokens, and an interactive component studio.

![Tweaks Home](./src/assets/home.png)

![Components Gallery](./src/assets/components-list.png)

## Features

- **Interactive Studio (`/components/:slug`)**: Live component preview with real-time **Controls (Tweaks)**, element spacing **Inspector**, **Source Code** drawer, and **Standalone Preview** (`/preview/:slug`).
- **Tactile Motion & Micro-interactions**: Built with `motion/react` spring physics, vertical sponge-squish button feedback, and Web Audio cues.
- **Responsive & Dual-Theme**: Full light and dark mode support via CSS custom properties, plus container-query-driven components (`Navbar`, `PagePrototype`).
- **Copy-Ready Primitives**: Clean, self-contained components in `src/components/ui/` with props documentation and install commands.

## Tech Stack

- **Runtime & Package Manager**: [Bun](https://bun.sh/)
- **Framework**: React 19 + TypeScript
- **Bundler**: Vite + Cloudflare Workers (`@cloudflare/vite-plugin`, Wrangler)
- **Styling**: Tailwind CSS v4 + `tw-animate-css`
- **Motion & Primitives**: `motion/react`, `@base-ui/react`, `@radix-ui/react-slot`, `lucide-react`, `sonner`
- **Routing**: `wouter`

## Getting Started

```bash
# Install dependencies
bun install

# Start the development server
bun run dev

# Typecheck
bunx tsc -b --noEmit

# Lint
bun run lint

# Build for production
bun run build
```

---

## Upcoming Components

- Sidebar
- Table
- Textarea
- OTP Input
- Alert Dialog
- Avatar
- Button Group
- Context Menu
- Graphs

## Pages (Upcoming)

A new **Pages** section featuring prebuilt, production-ready page templates:

- Payment Page
- Landing Page
- Email
- Dashboard
- Sign Up / Sign In Page
- ...and many more
