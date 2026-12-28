# Tweak design system

Use this guide when choosing a component, composing a page, or contributing to the library. It defines the defaults for new work. Existing examples may vary. [DESIGN_RULES.md](./DESIGN_RULES.md) contains the original design studies and engineering rationale.

## What makes a screen feel like Tweak

- **Make the task obvious.** Give each view a clear heading and one prominent next action. Use short, sentence-case labels such as “Save changes” and “Invite member”. Keep secondary actions close to what they affect.
- **Use a neutral canvas.** Let type, spacing and surface changes establish hierarchy. Reserve red for small points of emphasis such as a focus ring or a blueprint measurement. The primary button uses the foreground color.
- **Show how things work.** Component cards use technical line drawings. Page cards show the working layout at a smaller scale. In the studio, keep the example central and move explanation, code and tweaks into the surrounding controls.
- **Give each view one distinctive detail.** Auth pairs a quiet form with scenic artwork. Billing uses a live card preview to reflect the form. A page can also rely entirely on typography and interaction. Keep essential actions usable if artwork or animation is absent.

## Foundations

### Color and depth

Use [src/index.css](./src/index.css) for token values and [theme.ts](./src/lib/theme.ts) for theme state. Apply the same semantic role in both themes. The values below are visual references. Use the variables in code.

| Role | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| Canvas and primary text | `--color-bg`, `--color-fg` | white, black | black, white |
| Group and nested surface | `--color-surface`, `--color-surface-2` | #f5f5f5, #ededed | #0a0a0a, #141414 |
| Panel and floating panel | `--color-panel`, `--color-panel-float` | #ffffff, #fafafa | #000000, #0f0f0f |
| Showcase card and hover | `--color-showcase-card`, `--color-showcase-card-hover` | #f5f4f3, #fcfcfc | #121212, #161616 |
| Supporting text | `--color-muted` | #666666 | #a3a3a3 |
| Brand accent | `--color-accent` | #dc2626 | #f87171 |

- Use Tailwind v4 forms such as `bg-(--color-surface)`, `text-(--color-fg)` and `border-(--color-border)`. The generic `bg-accent` utility maps to a neutral surface. Use the explicit brand variable for red.
- Use `--color-border` for quiet separators and `--color-border-strong` for stronger edges. Prefer space between related groups before adding a box. For floating surfaces, combine a small contact shadow with a softer shadow. In dark mode, use a lighter surface and a visible edge.
- Pair `--color-error` and `--color-success` with clear text or icons. Keep `--color-inspect*` for inspector graphics. Reserve `--color-subtle` for nonessential details.
- Measure contrast against the rendered background in both themes. Target 4.5:1 for normal text and 3:1 for large text, essential control shapes and focus indicators. Add a scrim behind text on variable imagery and check the brightest crop.

### Type and copy

Use Uncut Sans for the interface and Google Sans Code for code, commands and technical identifiers. Start with these combinations and inherit the surrounding pattern when extending a view.

| Use | Tailwind starting point |
| --- | --- |
| Page title | `text-2xl font-medium tracking-tight text-balance` |
| Section heading | `text-lg font-medium tracking-tight` |
| Body and form instructions | `text-sm leading-6` or `text-base leading-6` |
| Control or row label | `text-sm font-medium` |
| Caption or supporting metadata | `text-xs text-(--color-muted)` |
| Code or component ID | `font-mono text-xs` or `font-mono text-sm` |

Keep prose around 60–75 characters per line. Use `tabular-nums` for changing amounts and counts. Let errors and instructions wrap. For compact rows use `min-w-0` on the flex child and truncate only if users can access the full value. Avoid changing font weight on hover.

### Space, shape and icons

- Use a 4px spacing scale. Start with 4–8px between an icon and label or a label and field, 16–20px between fields, 24px for panel padding and 32–48px between sections. Reserve 1–2px adjustments for strokes and optical alignment.
- Use `squircle-corners` with an explicit radius for continuous corners and a rounded fallback. Gallery cards use `rounded-2xl`. For an inset surface use `max(0, outer radius − padding − border width)`. A 24px card with 8px padding and a 1px border gives a 15px inside radius.
- Keep pills for compact groups and rounded indicators. Match the adjacent icon family and stroke weight. Start with a 16px icon beside 14px text. Hide decorative icons from assistive technology and give icon-only controls accessible names.

## Composing a screen

### Choose the right frame

| Context | Layout and behavior |
| --- | --- |
| Home | Center the introduction in `max-w-2xl`. Keep the mascot and skyline in the site frame. |
| Catalog | Reuse [Layout](./src/components/layout/Layout.tsx), BackLink, CatalogHeaderTabs with the Pills variant and HeaderControls. The wide frame uses `max-w-325 px-4 sm:px-6 md:px-12`. Keep the sticky header readable over scrolling content with the existing gradual blur. |
| Gallery grid | Use `.components-grid` with 16px gaps. One column below 640px, two from 640px and three from 56rem. Keep each card a single focusable link. |
| Detail studio | Use DetailShell. Let users resize desktop navigation with SidebarResizer by dragging or using the arrow keys. Double-click or press Enter to reset the width. Keep navigation, reset, inspector, tweaks and code outside the example. Check that floating controls leave the main action reachable. |
| Standalone preview | Render the example at real size and leave room for PreviewPage’s fixed theme control. The site header and footer are omitted. |

### Build a reusable page

1. Write down the user’s goal, the primary action and the visible result. Plan the initial, incomplete, error and completed views. Use realistic local data and make simulated actions clear.
2. Start with the narrow layout in reading order. Group fields by task, keep labels visible and place feedback beside the affected control. Add a second column when it helps users compare, review or preview their work.
3. Use a named `@container` on the page and put responsive rules on descendants. The same page can be narrow inside a wide studio. Use logical spacing, allow long content to wrap and give scrollable regions a clear owner.
4. At narrow widths, stack supporting content or collapse secondary navigation. Keep the main task, validation and submit action accessible with the keyboard open. Use dynamic viewport height and safe-area padding where needed. Preserve browser zoom.
5. Check [Auth](./src/pages-library/auth/auth-page.tsx) for a split view that becomes a mobile sheet and [Billing](./src/pages-library/billing/billing-page.tsx) for a form with a live summary. Reuse the behavior that fits the task.

### Choose controls

Use [shared UI primitives](./src/components/ui/) throughout templates and site controls. Use links for navigation, buttons for actions, radio groups for one choice, checkboxes for independent choices, switches for immediate settings and tabs for related views.

| Button variant | Use |
| --- | --- |
| `solid` | Main action in the current task |
| `soft` or `outline` | Secondary action, such as Cancel |
| `ghost` or `link` | Toolbar action or low-emphasis inline action |
| `destructive` | An action that deletes or discards work |

[Button](./src/components/ui/button.tsx) provides small, medium and large sizes with minimum heights of 32, 36 and 40px and radii of 9, 11 and 12px. Match adjacent fields to the chosen size. Provide at least 44×44px touch targets and at least 24×24px in dense desktop controls. Expand the hit area with padding without overlapping adjacent controls.

```tsx
<div className="flex flex-wrap justify-end gap-2">
  <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
  <Button type="submit" loading={saving} loadingLabel="Saving changes">
    Save changes
  </Button>
</div>
```

## Interaction contract

- **States** — Review rest, hover, focus-visible, pressed, selected, disabled, loading and error wherever applicable. Reserve space for progress indicators. Prevent duplicate submission and preserve entered values on failure.
- **Forms** — Associate labels, hints and errors with their inputs. Use the correct input type, autocomplete and input mode. Use at least 16px input text on mobile. Explain how to fix an error and focus the first invalid field on submit. Announce asynchronous results.
- **Keyboard and touch** — Keep DOM order logical. Use a visible focus ring with separation from the surface. Match hover affordances on keyboard focus and provide a tap path. Gate hover-only decoration with `(hover: hover)`. Use the primitive’s arrow-key behavior for composite controls.
- **Overlays** — Anchor menus to their triggers, align text edges and keep whole rows clickable. Use the shared primitives for portals and collision handling. Trap focus in modal dialogs, contain scrolling, support Escape and restore focus to the trigger. Keep critical guidance outside tooltips.
- **Motion** — Prefer explicit opacity and transform transitions. Use `--motion-dur-fast` (120ms) for hover and `--motion-dur-base` (200ms) for small overlays. Use ease-out for entrances and ease-in-out for movement. Keep repeated keyboard actions immediate. Reserve longer sequences for demonstrations.
- **Press feedback** — Let Button own its animation using [shared springs](./src/lib/motion-tokens.ts). Never add `detail-toolbar-btn` or competing transform transitions to Button. Use `containedPress` when a control must stay inside its bounds.
- **Reduced motion and audio** — Honor reduced motion in CSS and JavaScript. Show the final state immediately and remove decorative loops. Route audio through [sound.ts](./src/lib/sound.ts). Keep component and preview routes silent except for the existing component sidebar hover cue. Always provide visual feedback.

## Contributing to the library

### Component

1. Put reusable behavior in `src/components/ui/<slug>.tsx`. Use typed variants, merge classes with `cn()`, expose refs and preserve native attributes. Support controlled and uncontrolled values where meaningful. Clean up listeners, observers, timers and animation frames.
2. Keep sample data and studio state in `src/components-library/<slug>/index.tsx`. Define meaningful tweak controls in [tweaks-config.ts](./src/components/detail/tweaks-config.ts). Match hook keys and defaults, then verify reset.
3. Register the showcase, props, dependencies and source in the [component registry](./src/components-library/registry.ts). Add a recognizable blueprint with the [shared drawing primitives](./src/components/blueprint/BlueprintParts.tsx). Keep measurements legible at card size.

### Page template

1. Put the reusable page in `src/pages-library/<slug>/<slug>-page.tsx`. Keep demo backgrounds, studio imports and scaling in the sibling `index.tsx` showcase wrapper. A library entry uses the existing `/pages/:slug` route.
2. Add a [page registry](./src/pages-library/registry.ts) entry with slug, title, category, relevant views, blurb, summary, dependencies, showcase and raw source. List required Tweak primitives in `registryDependencies`.
3. Check all three render modes. [PageCollection](./src/components/PageCollection.tsx) scales an inert 1152×720 thumbnail and overlays the category at the bottom. Avoid a second scale or autofocus. Test embedded scrolling in [PageDetail](./src/pages/PageDetail.tsx) and real-size interaction in [PreviewPage](./src/pages/PreviewPage.tsx). Billing has special layout handling in both files.

### Shared registry rules

Choose a stable kebab-case slug unique across both libraries. They share `/preview/:slug` and `/r/<slug>.json`. Follow the existing literal entry formatting with `slug` first and double-quoted paths in `loadFiles`. The [registry plugin](./vite-registry-plugin.ts) parses source text. Check that the generated item includes the actual files and install dependencies. Keep examples usable outside the studio.

## Review before shipping

- [ ] Test light and dark themes on mobile below 768px and desktop. Check a narrow embedded container, 320px reflow, 200% zoom and long labels.
- [ ] Complete the main task with keyboard and touch. Check focus, validation, pending feedback, recovery and completion. Repeat with reduced motion.
- [ ] Inspect the gallery card, detail studio, reset behavior, standalone preview and copied source. Verify the registry item for new entries.
- [ ] Run `bunx tsc -b --noEmit`, `bun run lint` and `bun run build`. Report observed results and any untested scenarios.

When changing a shared convention, update this guide alongside the implementation and follow [AGENTS.md](./AGENTS.md) for project permissions and verification.
