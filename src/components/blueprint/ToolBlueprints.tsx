import {
  BP_FILL_PANEL,
  BP_FILL_SOLID,
  BP_FILL_SURFACE,
  BP_MORPH,
  BP_RENDERED_IN,
  BP_SCAFFOLD_FADE,
  BP_TEXT_ON_SOLID,
  BP_TEXT_SOFT,
  BlueprintSurface,
  GripFrame,
  HatchDefs,
  InsetBox,
  MeasureH,
  MeasureV,
  SpecNote,
  beat,
} from "./BlueprintParts"

function NestedRadiusBlueprint() {
  const hatch = HatchDefs({})
  const ox = 46
  const oy = 34
  const ow = 148
  const oh = 74
  const pad = 10

  return (
    <BlueprintSurface>
      {hatch.defs}
      <MeasureH x1={ox} x2={ox + ow} y={oy - 10} label="outer 24" />
      <MeasureV x={ox - 10} y1={oy} y2={oy + oh} label="74" />

      <rect
        x={ox}
        y={oy}
        width={ow}
        height={oh}
        rx={18}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        style={beat(0)}
        className={`bp-draw ${BP_FILL_SURFACE}`}
      />
      <rect
        x={ox}
        y={oy}
        width={ow}
        height={oh}
        rx={18}
        fill={`url(#${hatch.id})`}
        className={BP_SCAFFOLD_FADE}
      />

      <rect
        x={ox + pad}
        y={oy + pad}
        width={ow - pad * 2}
        height={oh - pad * 2}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        style={beat(120)}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      <text
        x={ox + 22}
        y={oy + oh / 2 + 4}
        fontSize={11}
        fontFamily="var(--font-mono)"
        className={BP_TEXT_SOFT}
      >
        R 24
      </text>
      <text
        x={ox + ow - 22}
        y={oy + oh / 2 + 4}
        textAnchor="end"
        fontSize={11}
        fontWeight={500}
        fontFamily="var(--font-mono)"
        className={BP_TEXT_SOFT}
      >
        r 16
      </text>

      <InsetBox
        x={ox + pad}
        y={oy + pad}
        w={ow - pad * 2}
        h={oh - pad * 2}
        rx={10}
      />
      <GripFrame x={ox} y={oy} w={ow} h={oh} rx={18} />
      <SpecNote x={ox} y={oy + oh + 16}>
        pad 8 · border 0
      </SpecNote>
      <SpecNote x={ox} y={oy + oh + 27}>
        r = max(0, R - p - b)
      </SpecNote>
    </BlueprintSurface>
  )
}

function EasingPickerBlueprint() {
  const gx = 52
  const gy = 30
  const gw = 136
  const gh = 78

  return (
    <BlueprintSurface>
      <MeasureH x1={gx} x2={gx + gw} y={gy - 10} label="200ms" />
      <MeasureV x={gx - 10} y1={gy} y2={gy + gh} label="1.0" />

      <rect
        x={gx}
        y={gy}
        width={gw}
        height={gh}
        rx={8}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1}
        strokeOpacity={0.35}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      <g className={BP_SCAFFOLD_FADE} opacity={0.35}>
        <line
          x1={gx + 14}
          y1={gy + gh - 14}
          x2={gx + gw - 14}
          y2={gy + 14}
          stroke="currentColor"
          strokeDasharray="3 3"
          strokeWidth={0.8}
        />
        <line
          x1={gx + 14}
          y1={gy + gh - 14}
          x2={gx + 44}
          y2={gy + gh - 14}
          stroke="var(--color-inspect)"
          strokeWidth={1}
        />
        <line
          x1={gx + gw - 14}
          y1={gy + 14}
          x2={gx + 68}
          y2={gy + 14}
          stroke="var(--color-inspect)"
          strokeWidth={1}
        />
        <circle
          cx={gx + 44}
          cy={gy + gh - 14}
          r={3}
          fill="var(--color-bg)"
          stroke="var(--color-inspect)"
          strokeWidth={1.2}
        />
        <circle
          cx={gx + 68}
          cy={gy + 14}
          r={3}
          fill="var(--color-bg)"
          stroke="var(--color-inspect)"
          strokeWidth={1.2}
        />
      </g>

      <path
        d={`M ${gx + 14} ${gy + gh - 14} C ${gx + 44} ${gy + gh - 14}, ${gx + 68} ${gy + 14}, ${gx + gw - 14} ${gy + 14}`}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.5}
        style={beat(100)}
        className={`bp-draw ${BP_MORPH} stroke-current opacity-60 group-hover:opacity-100 group-hover:[stroke-width:2.5] group-focus-visible:opacity-100`}
      />

      <circle
        cx={gx + 14}
        cy={gy + gh - 14}
        r={3.5}
        className={`${BP_MORPH} fill-transparent stroke-current group-hover:fill-current group-focus-visible:fill-current`}
        strokeWidth={1.25}
      />
      <circle
        cx={gx + gw - 14}
        cy={gy + 14}
        r={3.5}
        className={`${BP_MORPH} fill-transparent stroke-current group-hover:fill-current group-focus-visible:fill-current`}
        strokeWidth={1.25}
      />

      <GripFrame x={gx} y={gy} w={gw} h={gh} rx={8} />
      <SpecNote x={gx} y={gy + gh + 16}>
        cubic-bezier(0.22, 1, 0.36, 1)
      </SpecNote>
      <SpecNote x={gx} y={gy + gh + 27}>
        enter · ease-out curve
      </SpecNote>
    </BlueprintSurface>
  )
}

function ShadowStackerBlueprint() {
  const hatch = HatchDefs({})
  const cx = 56
  const cy = 32
  const cw = 128
  const ch = 64

  return (
    <BlueprintSurface>
      {hatch.defs}
      <MeasureH x1={cx} x2={cx + cw} y={cy - 10} label="card 128" />
      <MeasureV x={cx - 10} y1={cy} y2={cy + ch + 18} label="+18" />

      {/* Rendered ambient shadow layers */}
      <g className={BP_RENDERED_IN}>
        <rect
          x={cx + 2}
          y={cy + 14}
          width={cw - 4}
          height={ch}
          rx={12}
          fill="currentColor"
          opacity={0.07}
        />
        <rect
          x={cx + 1}
          y={cy + 7}
          width={cw - 2}
          height={ch}
          rx={12}
          fill="currentColor"
          opacity={0.09}
        />
      </g>

      {/* Wireframe shadow layers */}
      <g className={BP_SCAFFOLD_FADE}>
        <rect
          x={cx + 6}
          y={cy + 16}
          width={cw - 12}
          height={ch}
          rx={10}
          fill={`url(#${hatch.id})`}
          stroke="currentColor"
          strokeWidth={0.8}
          strokeDasharray="3 3"
          opacity={0.45}
        />
        <rect
          x={cx + 3}
          y={cy + 8}
          width={cw - 6}
          height={ch}
          rx={10}
          stroke="currentColor"
          strokeWidth={0.9}
          opacity={0.55}
        />
      </g>

      {/* Primary surface card */}
      <rect
        x={cx}
        y={cy}
        width={cw}
        height={ch}
        rx={12}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />
      <rect
        x={cx + 14}
        y={cy + 16}
        width={48}
        height={6}
        rx={3}
        className={BP_TEXT_SOFT}
      />
      <rect
        x={cx + 14}
        y={cy + 30}
        width={88}
        height={5}
        rx={2.5}
        opacity={0.25}
        fill="currentColor"
        className={BP_MORPH}
      />
      <rect
        x={cx + 14}
        y={cy + 41}
        width={64}
        height={5}
        rx={2.5}
        opacity={0.18}
        fill="currentColor"
        className={BP_MORPH}
      />

      <GripFrame x={cx} y={cy} w={cw} h={ch} rx={12} />
      <SpecNote x={cx} y={cy + ch + 30}>
        3 layers · y 2, 8, 18 · blur 4, 16, 32
      </SpecNote>
      <SpecNote x={cx} y={cy + ch + 41}>
        tapered opacity per layer
      </SpecNote>
    </BlueprintSurface>
  )
}

function TapTargetBlueprint() {
  const bx = 94
  const by = 40
  const bs = 52
  const inner = 32

  return (
    <BlueprintSurface>
      <MeasureH x1={bx} x2={bx + bs} y={by - 10} label="44 min" />
      <MeasureV x={bx - 10} y1={by} y2={by + bs} label="44" />

      <InsetBox x={bx} y={by} w={bs} h={bs} rx={12} />
      <GripFrame x={bx} y={by} w={bs} h={bs} rx={12} />

      <rect
        x={bx + (bs - inner) / 2}
        y={by + (bs - inner) / 2}
        width={inner}
        height={inner}
        rx={8}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_SOLID}`}
      />
      <path
        d={`M ${bx + bs / 2 - 5} ${by + bs / 2} H ${bx + bs / 2 + 5} M ${bx + bs / 2} ${by + bs / 2 - 5} V ${by + bs / 2 + 5}`}
        strokeWidth={1.5}
        strokeLinecap="round"
        className={`${BP_MORPH} stroke-current opacity-50 group-hover:stroke-(--color-bg) group-hover:opacity-100 group-focus-visible:stroke-(--color-bg) group-focus-visible:opacity-100`}
      />

      <g className={BP_RENDERED_IN}>
        <rect
          x={90}
          y={by + bs + 12}
          width={60}
          height={20}
          rx={10}
          fill="var(--color-success)"
          fillOpacity={0.14}
        />
        <text
          x={120}
          y={by + bs + 25}
          textAnchor="middle"
          fontSize={9}
          fontFamily="var(--font-mono)"
          fill="var(--color-success)"
        >
          44px pass
        </text>
      </g>

      <SpecNote x={72} y={by + bs + 18}>
        WCAG 24 · Apple 44 · Mat 48
      </SpecNote>
      <SpecNote x={72} y={by + bs + 29}>
        min hit box 44 × 44px
      </SpecNote>
    </BlueprintSurface>
  )
}

function FluidTypeBlueprint() {
  const bx = 46
  const by = 32
  const bw = 148
  const bh = 74

  return (
    <BlueprintSurface>
      <MeasureH x1={bx} x2={bx + bw} y={by - 10} label="375 → 1280" />
      <MeasureV x={bx - 10} y1={by} y2={by + bh} label="clamp" />

      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1}
        strokeOpacity={0.45}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      <g className={BP_SCAFFOLD_FADE} opacity={0.3}>
        <line
          x1={bx + 10}
          y1={by + 54}
          x2={bx + bw - 10}
          y2={by + 54}
          stroke="var(--color-inspect)"
          strokeDasharray="3 3"
          strokeWidth={0.8}
        />
        <line
          x1={bx + 10}
          y1={by + 20}
          x2={bx + bw - 10}
          y2={by + 36}
          stroke="var(--color-inspect)"
          strokeDasharray="2 2"
          strokeWidth={0.8}
        />
      </g>

      <text
        x={bx + 20}
        y={by + 54}
        fontSize={34}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        className={BP_TEXT_SOFT}
      >
        Aa
      </text>
      <text
        x={bx + 76}
        y={by + 54}
        fontSize={22}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        className={BP_TEXT_SOFT}
      >
        Aa
      </text>
      <text
        x={bx + 116}
        y={by + 54}
        fontSize={14}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        className={BP_TEXT_SOFT}
      >
        Aa
      </text>

      <GripFrame x={bx} y={by} w={bw} h={bh} rx={10} />
      <SpecNote x={bx} y={by + bh + 16}>
        clamp(1rem, 2.5vw + 0.5rem, 2rem)
      </SpecNote>
      <SpecNote x={bx} y={by + bh + 27}>
        WCAG 1.4.4 200% zoom check
      </SpecNote>
    </BlueprintSurface>
  )
}

function ContrastFixerBlueprint() {
  const hatch = HatchDefs({})
  const lx = 48
  const rx = 126
  const y = 34
  const w = 66
  const h = 70

  return (
    <BlueprintSurface>
      {hatch.defs}
      <MeasureH x1={lx} x2={rx + w} y={y - 10} label="OKLCH L" />
      <MeasureV x={lx - 10} y1={y} y2={y + h} label="4.5:1" />

      <rect
        x={lx}
        y={y}
        width={w}
        height={h}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_SOLID}`}
      />
      <rect
        x={lx}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={`url(#${hatch.id})`}
        className={BP_SCAFFOLD_FADE}
      />

      <rect
        x={rx}
        y={y}
        width={w}
        height={h}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      <text
        x={lx + 14}
        y={y + 34}
        fontSize={20}
        fontWeight={500}
        className={BP_TEXT_ON_SOLID}
      >
        Aa
      </text>
      <text
        x={lx + 14}
        y={y + 54}
        fontSize={9}
        fontFamily="var(--font-mono)"
        className={BP_TEXT_ON_SOLID}
      >
        14.2:1
      </text>

      <text
        x={rx + 14}
        y={y + 34}
        fontSize={20}
        fontWeight={500}
        className={BP_TEXT_SOFT}
      >
        Aa
      </text>
      <text
        x={rx + 14}
        y={y + 54}
        fontSize={9}
        fontFamily="var(--font-mono)"
        className={BP_TEXT_SOFT}
      >
        4.8:1
      </text>

      <GripFrame x={lx} y={y} w={w * 2 + 12} h={h} rx={10} />
      <SpecNote x={lx} y={y + h + 16}>
        binary-search OKLCH L + gamut clamp
      </SpecNote>
      <SpecNote x={lx} y={y + h + 27}>
        AA 4.5:1 normal · 3:1 large
      </SpecNote>
    </BlueprintSurface>
  )
}

function SpacingScaleBlueprint() {
  const bx = 52
  const by = 32
  const bw = 136
  const bh = 74
  const bars = [
    { label: "4", w: 16 },
    { label: "8", w: 32 },
    { label: "16", w: 64 },
    { label: "24", w: 96 },
  ]

  return (
    <BlueprintSurface>
      <MeasureH x1={bx} x2={bx + bw} y={by - 10} label="base 4px" />
      <MeasureV x={bx - 10} y1={by} y2={by + bh} label="4 steps" />

      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1}
        strokeOpacity={0.4}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      {bars.map((bar, i) => {
        const y = by + 13 + i * 14
        return (
          <g key={bar.label}>
            <text
              x={bx + 20}
              y={y + 7}
              textAnchor="end"
              fontSize={8}
              fontFamily="var(--font-mono)"
              className={BP_TEXT_SOFT}
            >
              {bar.label}
            </text>
            <rect
              x={bx + 28}
              y={y}
              width={bar.w}
              height={8}
              rx={4}
              pathLength={1}
              strokeDasharray={1}
              strokeWidth={1}
              style={beat(i * 60)}
              className={`bp-draw ${BP_FILL_SOLID}`}
            />
          </g>
        )
      })}

      <GripFrame x={bx} y={by} w={bw} h={bh} rx={10} />
      <SpecNote x={bx} y={by + bh + 16}>
        4 · 8 · 12 · 16 · 20 · 24 · 32px
      </SpecNote>
      <SpecNote x={bx} y={by + bh + 27}>
        CSS + Tailwind v4 @theme
      </SpecNote>
    </BlueprintSurface>
  )
}

function LineHeightBlueprint() {
  const bx = 52
  const by = 32
  const bw = 136
  const bh = 74

  return (
    <BlueprintSurface>
      <MeasureH x1={bx + 12} x2={bx + bw - 12} y={by - 10} label="65ch" />
      <MeasureV x={bx - 10} y1={by + 20} y2={by + 36} label="1.5" />

      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.1}
        className={`bp-draw ${BP_FILL_PANEL}`}
      />

      <InsetBox x={bx + 12} y={by + 12} w={bw - 24} h={bh - 24} rx={4} />

      {[22, 36, 50].map((offset, idx) => (
        <rect
          key={offset}
          x={bx + 16}
          y={by + offset}
          width={idx === 2 ? 72 : bw - 32}
          height={6}
          rx={3}
          className={BP_TEXT_SOFT}
        />
      ))}

      <GripFrame x={bx} y={by} w={bw} h={bh} rx={10} />
      <SpecNote x={bx} y={by + bh + 16}>
        font 16 · lh 1.5 · 45–75ch
      </SpecNote>
      <SpecNote x={bx} y={by + bh + 27}>
        rule of thumb · body measure
      </SpecNote>
    </BlueprintSurface>
  )
}

function IconTextBlueprint() {
  const px = 56
  const py = 46
  const pw = 128
  const ph = 40

  return (
    <BlueprintSurface>
      <MeasureH x1={px} x2={px + pw} y={py - 10} label="gap 8" />
      <MeasureV x={px - 10} y1={py} y2={py + ph} label="40" />

      <rect
        x={px}
        y={py}
        width={pw}
        height={ph}
        rx={20}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_SOLID}`}
      />

      <InsetBox x={px + 18} y={py + 12} w={16} h={16} rx={4} />

      <text
        x={px + 42}
        y={py + 24}
        fontSize={12}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        className={BP_TEXT_ON_SOLID}
      >
        Continue
      </text>

      <path
        d={`M ${px + 21} ${py + 20} H ${px + 31} M ${px + 27} ${py + 16} L ${px + 31} ${py + 20} L ${px + 27} ${py + 24}`}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${BP_MORPH} stroke-current opacity-60 group-hover:stroke-(--color-bg) group-hover:opacity-100 group-focus-visible:stroke-(--color-bg) group-focus-visible:opacity-100`}
      />

      <GripFrame x={px} y={py} w={pw} h={ph} rx={20} />
      <SpecNote x={px} y={py + ph + 18}>
        icon 1–1.25× font · gap 0.4–0.5em
      </SpecNote>
      <SpecNote x={px} y={py + ph + 29}>
        rule of thumb · inline pairing
      </SpecNote>
    </BlueprintSurface>
  )
}

function ButtonPaddingBlueprint() {
  const hatch = HatchDefs({})
  const bx = 56
  const by = 46
  const bw = 128
  const bh = 40

  return (
    <BlueprintSurface>
      {hatch.defs}
      <MeasureH x1={bx} x2={bx + bw} y={by - 10} label="px 16 · py 8" />
      <MeasureV x={bx - 10} y1={by} y2={by + bh} label="40" />

      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.25}
        className={`bp-draw ${BP_FILL_SOLID}`}
      />
      <rect
        x={bx}
        y={by}
        width={bw}
        height={bh}
        rx={10}
        fill={`url(#${hatch.id})`}
        className={BP_SCAFFOLD_FADE}
      />

      <InsetBox x={bx + 16} y={by + 8} w={bw - 32} h={bh - 16} rx={4} />

      <text
        x={bx + bw / 2}
        y={by + 24}
        textAnchor="middle"
        fontSize={12}
        fontWeight={500}
        fontFamily="var(--font-sans)"
        className={BP_TEXT_ON_SOLID}
      >
        Save changes
      </text>

      <GripFrame x={bx} y={by} w={bw} h={bh} rx={10} />
      <SpecNote x={bx} y={by + bh + 18}>
        h = lh + 2·py · px ≈ 1.5–2× py
      </SpecNote>
      <SpecNote x={bx} y={by + bh + 29}>
        rule of thumb · button geometry
      </SpecNote>
    </BlueprintSurface>
  )
}

const BLUEPRINTS: Record<string, () => React.JSX.Element> = {
  "nested-radius": NestedRadiusBlueprint,
  "easing-picker": EasingPickerBlueprint,
  "shadow-stacker": ShadowStackerBlueprint,
  "tap-target-checker": TapTargetBlueprint,
  "fluid-type-scale": FluidTypeBlueprint,
  "contrast-fixer": ContrastFixerBlueprint,
  "spacing-scale": SpacingScaleBlueprint,
  "line-height-measure": LineHeightBlueprint,
  "icon-text-pairing": IconTextBlueprint,
  "button-padding": ButtonPaddingBlueprint,
}

export function ToolBlueprint({
  slug,
  size = "md",
}: {
  slug: string
  size?: "md" | "lg"
}) {
  const Diagram = BLUEPRINTS[slug]
  if (!Diagram) return null

  return (
    <div
      className={
        size === "lg"
          ? "flex flex-1 items-center justify-center py-4 [&>svg]:h-auto [&>svg]:w-full [&>svg]:max-w-[340px]"
          : "flex flex-1 items-center justify-center py-2 [&>svg]:h-auto [&>svg]:w-full [&>svg]:max-w-[280px]"
      }
    >
      <Diagram />
    </div>
  )
}
