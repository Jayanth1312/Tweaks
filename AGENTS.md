# AGENTS.md

Instructions and project map for AI coding agents working in `/home/jay/Projects/tweak`.

**Before creating or changing any component, page, or showcase, read and follow [DESIGN.md](./DESIGN.md).** Use its design tokens, interaction rules, registry instructions, and review checklist. Keep it current when shared patterns change. `DESIGN_RULES.md` provides historical background.

---

## 1. Runtime & Exact CLI Commands

Use **Bun** (`bun` / `bunx`) for all package management, scripts, and tooling. **Never use `npm`, `npx`, `yarn`, or `pnpm`.**

```bash
# Install dependencies (uses bun.lock)
bun install

# Start Vite dev server
bun run dev

# Typecheck + production build (client + Cloudflare worker)
bun run build

# Typecheck only (fast project-references check)
bunx tsc -b --noEmit

# Lint with oxlint
bun run lint

# Preview production build locally
bun run preview

# Generate Cloudflare Worker types
bun run cf-typegen

# Deploy to Cloudflare Workers
bun run deploy
```

> **Note:** There is no unit-test suite configured yet in `package.json`; verification relies on `bunx tsc -b --noEmit`, `bun run lint`, and `bun run build`.

---

## 2. Tech Stack & Versions

| Layer | Technology | Version (from `package.json`) |
| --- | --- | --- |
| Runtime / Pkg Manager | Bun (`bun.lock`) | Bun (never `npm`) |
| UI Framework | React + React DOM | `^19.3.1` |
| Language | TypeScript | `~7.0.2` |
| Bundler | Vite + `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` |
| Styling | Tailwind CSS v4 + `@tailwindcss/vite` + `tw-animate-css` | `^4.3.5` / `^1.4.0` |
| Animation | `motion` (`motion/react`) + `framer-motion` | `^15.0.0` / `^15.0.2` |
| Routing | `wouter` | `^3.13.0` |
| Primitives | `@base-ui/react`, `@radix-ui/react-slot`, `sonner` | `^1.9.0` / `^1.5.0` / `^2.0.8` |
| Variants / Classnames | `class-variance-authority`, `cn` | `^0.7.1` / `^0.5.2` |
| Icons | `lucide-react`, `runeicons-react` | `^1.88.0` / `^0.1.1` |
| Linting | `oxlint` (`.oxlintrc.json`) | `^1.94.0` |
| Deployment | Cloudflare Workers (`@cloudflare/vite-plugin`, `wrangler`) | `^1.72.0` / `^4.171.0` |

---

## 3. Project File & Folder Map (Non-Gitignored)

Use this map to jump directly to the file you need instead of scanning the repo.

### Root Config & Entry
- `index.html` — HTML shell entry
- `package.json` / `bun.lock` — Dependencies & scripts
- `vite.config.ts` — Vite + Tailwind + Cloudflare plugin config
- `wrangler.jsonc` — Cloudflare Workers config
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` / `tsconfig.worker.json` — TypeScript project references
- `components.json` — shadcn/registry configuration
- `.oxlintrc.json` — Oxlint rules
- `worker/index.ts` — Cloudflare Worker entry

### Pages (`src/pages/`)
- `src/App.tsx` — Top-level `wouter` routes (`/`, `/components`, `/components/:slug`, `/preview/:slug`, `/pages`, `/pages/:slug`)
- `src/main.tsx` — React root mount
- `src/index.css` — Global CSS variables (`--color-bg`, `--color-fg`, `--color-surface`, `--color-border`, etc.), squircle utilities, Tailwind theme tokens
- `src/pages/Home.tsx` — Landing page
- `src/pages/Components.tsx` — Component gallery (`/components`) with sticky gradual-blur header, search, sort by id/category
- `src/pages/ComponentPage.tsx` — Component detail page (`/components/:slug`)
- `src/pages/PreviewPage.tsx` — Standalone full-screen preview (`/preview/:slug`) with `<- Back` and theme toggle
- `src/pages/Pages.tsx` / `src/pages/PageDetail.tsx` — Page gallery and individual template studios
- `src/pages/NotFound.tsx` — 404 page

### Layout & Shared Chrome (`src/components/layout/`, `src/components/showcase/`, `src/components/`)
- `src/components/layout/Layout.tsx` — App shell wrapper (skips header/footer on studio/preview routes)
- `src/components/layout/Header.tsx` / `Footer.tsx` / `CitySkyline.tsx` / `citySkylineData.ts` — Site header and animated skyline footer
- `src/components/layout/BackLink.tsx` — Animated chevron-to-arrow back link (`<- Home`, `<- Components`, `<- Back`)
- `src/components/layout/BrandMascot.tsx` — Brand mascot
- `src/components/ComponentCollection.tsx` — Component cards grid on `/components`
- `src/components/PageCollection.tsx` — Live page thumbnails on `/pages`
- `src/components/ThemeToggleButton.tsx` — Light/dark theme dot toggle (uses `Button`, shortcut `T`)
- `src/components/CopyButton.tsx` — Copy-to-clipboard button
- `src/components/showcase/AnimatedTitle.tsx` — Animated page/section title
- `src/components/showcase/ComponentSearchModal.tsx` — Command-menu search modal (`Cmd+K`)
- `src/components/showcase/AnatomyLicenseNotice.tsx` — License popover on `/components`
- `src/components/showcase/BlueprintSheet.tsx` — Blueprint sheet viewer

### Detail Studio & Controls (`src/components/detail/`)
- `src/components/detail/detail-shell.tsx` — Detail page layout, `PreviewBottomBar` (Reset, Inspect, Tweaks), keyboard shortcuts (`I`, `F`, `C`, `P`, `M`, `Esc`)
- `src/components/detail/description-panel.tsx` — Slide-over docs panel + `DetailToolbar` (Panel toggle, Standalone preview, Code toggle, Sound toggle, Theme toggle) + `Breadcrumbs`
- `src/components/detail/sidebar.tsx` / `sidebar-provider.tsx` — Component navigation sidebar (`< Components` back link, Sort toggle, hover blueprint preview, `playSidebarHoverSound()`)
- `src/components/detail/tweaks-panel.tsx` — Floating Controls/Tweaks popover (`SegmentedRow`, `SelectRow`, `SliderRow`, `ToggleRow`, `TextRow`, `MascotShapeRow`, `ColorSwatchesRow`, `Reset tweaks`)
- `src/components/detail/tweaks-config.ts` — Declarative tweak schemas per component slug + `useTweakString`, `useTweakBoolean`, `useTweakNumber`
- `src/components/detail/preview-controls.tsx` — Context/state store for preview controls & reset nonces
- `src/components/detail/page-prototype.tsx` — Browser mockup (`acme.app`) with `mobile`, `topOverlay`, `hideHeader`
- `src/components/detail/bottom-bar-button.ts` — Shared classes for bottom-bar icon buttons
- `src/components/detail/detail-layout.css` — Detail page CSS vars & `.detail-toolbar-btn` styles
- `src/components/detail/code-drawer.tsx` / `code-block.tsx` / `code-snippet.tsx` — Source code drawer & syntax viewer
- `src/components/detail/install-command-box.tsx` — `npx shadcn@latest add ...` / `bunx` install bar
- `src/components/detail/inspect-overlay.tsx` — Element spacing/box-model inspector overlay
- `src/components/detail/props-table.tsx` / `dependency-pill.tsx` / `tooltip.tsx` — Docs props table, dep pills, studio tooltip

### Blueprints (`src/components/blueprint/`)
- `src/components/blueprint/ComponentBlueprints.tsx` — Blueprint illustrations for each component
- `src/components/blueprint/BlueprintParts.tsx` / `DraftPrimitives.tsx` / `ExtraBlueprints.tsx` — Shared blueprint SVG primitives and illustrations

### Component and Page Libraries (`src/components/ui/`, `src/components-library/`, `src/pages-library/`)
- `src/components-library/registry.ts` — Master `COMPONENTS_REGISTRY` (metadata, props, dependencies, showcase component, raw source loaders)
- `src/components-library/<slug>/index.tsx` — Demo/showcase wrapper for each component (reads tweaks via `useTweak*`, renders `src/components/ui/<slug>.tsx`)
- `src/components/ui/<component>.tsx` — Reusable UI component implementations (`button.tsx`, `breadcrumbs.tsx`, `navbar.tsx`, `flip-clock.tsx`, `calendar.tsx`, `date-picker.tsx`, `dialog.tsx`, `dropdown.tsx`, `input.tsx`, `slider.tsx`, `switch.tsx`, `tabs.tsx`, etc.)
- `src/pages-library/registry.ts` & `src/pages-library/<slug>/` — Page metadata, showcase wrappers, and reusable templates

### Hooks & Utilities (`src/hooks/`, `src/lib/`)
- `src/hooks/use-screen-size.ts` — Responsive breakpoint hook (`lessThan("md")`, etc.)
- `src/hooks/use-viewport-bounds.ts` / `use-inspect-element.ts` / `use-overlay.ts` / `use-click-outside.ts` / `use-mounted.ts`
- `src/lib/motion-tokens.ts` — Shared spring presets (`springs.fast`, `springs.press`, `springs.overshoot`, etc.)
- `src/lib/sound.ts` — Web Audio cues (`playSidebarHoverSound`; other UI sounds are silenced on `/components*` and `/preview*`)
- `src/lib/theme.ts` — Light/dark theme state & persistence
- `src/lib/utils.ts` — `cn()` helper
- `src/lib/search-match.ts` — Fuzzy search matching

### Static Assets (`public/`, `src/assets/`)
- `public/favicon.svg`, `public/icons.svg`, `public/fonts/UncutSans-Variable.ttf`
- `src/assets/` — SVG/PNG static assets

---

## 4. Three-Tier Boundaries

### Always do
- Use `bun` / `bunx` for all commands (`bun run build`, `bun run lint`, `bunx tsc -b --noEmit`).
- Reuse existing UI primitives from `src/components/ui/` (e.g., `Button`, `Breadcrumbs`, `Tooltip`) across app chrome and pages so interactive feel stays consistent.
- Use CSS custom properties (`--color-bg`, `--color-fg`, `--color-surface`, `--color-border`, `--color-muted`) so both light and dark modes work automatically.
- Run `bun run build` (and `bun run lint` when touching logic) after edits and report only observed results.

### Ask first
- Adding new npm/bun dependencies to `package.json`.
- Changing routes in `src/App.tsx` or modifying `wrangler.jsonc` / `worker/index.ts`.
- Removing or renaming component slugs in `src/components-library/registry.ts` (breaks URLs and `tweaks-config.ts` keys).

### Never do
- Never run `npm`, `npx`, `yarn`, or `pnpm`, and never recreate `package-lock.json`.
- Never edit or commit `.env*`, `.dev.vars*`, `dist/`, `.wrangler/`, `node_modules/`, or `example/`.
- Never re-enable click/hover/tick sounds on `/components`, `/components/*`, or `/preview/*` (only `playSidebarHoverSound()` in `sidebar.tsx` is allowed there).
- Never bypass `tsc -b` errors or relax TypeScript strictness to make a build pass.

---

## 5. Testing & "Definition of Done"

A task is complete only when:
1. All requested UI/behavior changes work in both light and dark themes and on both mobile (`< 768px`) and desktop viewports.
2. `bunx tsc -b --noEmit` passes with zero errors.
3. `bun run lint` passes without new lint errors.
4. `bun run build` succeeds cleanly.

---

## 6. Code Snippets Over Prose

### Bouncy UI Button (vertical sponge squish)
Use `<Button>` from `@/components/ui/button` (all variants/sizes use `{ scaleX: 1.025, scaleY: 0.935, y: 1 }` with `springs.press` and `springs.overshoot`):
```tsx
import { Button } from "@/components/ui/button"

<Button variant="ghost" size="icon" hoverSound={false} onClick={handleAction}>
  <Icon className="size-4" />
</Button>
```

### Adding Component Tweaks
Register controls in `src/components/detail/tweaks-config.ts` and read them in `src/components-library/<slug>/index.tsx`:
```tsx
// tweaks-config.ts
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
]

// src/components-library/navbar/index.tsx
const [viewport] = useTweakString<"auto" | "desktop" | "mobile">(meta.slug, "viewport", "auto")
```

---

## 7. Git & PR Workflows

- **Branches:** `feat/<short-topic>`, `fix/<short-topic>`, `chore/<short-topic>`.
- **Commits:** Conventional Commits (`feat: ...`, `fix: ...`, `refactor: ...`, `chore: ...`).
- **Before opening a PR:**
  - Confirm `git status` has no unintended files (`package-lock.json`, `example/`, `dist/`, `.env*`).
  - Confirm `bun run lint` and `bun run build` pass.
  - Note any visual/interactive changes tested across mobile and desktop + light/dark mode.

---

## 8. Repo "Gotchas"

1. **`.detail-toolbar-btn` overrides `Button` spring bounce:** In `src/components/detail/detail-layout.css`, `.detail-page .detail-toolbar-btn:active` applies `transform: scale(0.96)` and a CSS `transition: transform`. Never put `detail-toolbar-btn` on `<Button>` instances or it will cancel the `motion/react` sponge-squish animation.
2. **Component-page sound silencing:** `src/lib/sound.ts` suppresses `playClickSound`, `playHoverSound`, `playTickSound`, `playBounceSound`, and `playToastSound` on `/components*` and `/preview*`. Only `playSidebarHoverSound()` (used in `src/components/detail/sidebar.tsx`) plays on component pages.
3. **`example/` is an unrelated nested repo:** Do not import from, edit, or search inside `example/` unless explicitly asked for reference.
4. **Container queries in `Navbar`:** `src/components/ui/navbar.tsx` uses `@container` (`@xl:...`) rather than viewport media queries, so resizing a parent container (like `PagePrototype` with `max-w-[390px]`) automatically switches it to mobile layout.
5. **Tailwind v4 `bg-linear-to-*` & CSS var syntax:** This project uses Tailwind CSS v4 (`bg-linear-to-b`, `bg-(--color-bg)`, `text-(--color-fg)`), not v3 `bg-gradient-to-b` or `bg-[var(--color-bg)]`.
