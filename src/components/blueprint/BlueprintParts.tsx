import { useId, type CSSProperties, type ReactNode } from "react"

export const BP_MORPH =
  "transition-[fill,stroke,fill-opacity,stroke-opacity,opacity,transform] duration-(--motion-dur-slow) group-hover:duration-(--motion-dur-showcase) group-focus-visible:duration-(--motion-dur-showcase) ease-(--motion-ease-in-out) motion-reduce:transition-none"

export const BP_SCAFFOLD_FADE =
  "transition-opacity duration-(--motion-dur-slow) group-hover:duration-(--motion-dur-showcase) group-focus-visible:duration-(--motion-dur-showcase) ease-(--motion-ease-in-out) group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none"

export const BP_RENDERED_IN =
  "opacity-0 transition-opacity duration-(--motion-dur-slow) group-hover:duration-(--motion-dur-showcase) group-focus-visible:duration-(--motion-dur-showcase) ease-(--motion-ease-in-out) group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"

export const BP_WIRE_RECT = `${BP_MORPH} fill-transparent stroke-current`
export const BP_FILL_SOLID = `${BP_MORPH} fill-transparent stroke-current group-hover:fill-(--color-fg) group-focus-visible:fill-(--color-fg) group-hover:stroke-transparent group-focus-visible:stroke-transparent`
export const BP_FILL_PANEL = `${BP_MORPH} fill-transparent stroke-current group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg) group-hover:stroke-(--color-border-strong) group-focus-visible:stroke-(--color-border-strong)`
export const BP_FILL_SURFACE = `${BP_MORPH} fill-transparent stroke-current group-hover:fill-(--color-surface-2) group-focus-visible:fill-(--color-surface-2) group-hover:stroke-(--color-border) group-focus-visible:stroke-(--color-border)`
export const BP_TEXT_SOFT = `${BP_MORPH} fill-current opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100`
export const BP_TEXT_ON_SOLID = `${BP_MORPH} fill-current opacity-40 group-hover:fill-(--color-bg) group-focus-visible:fill-(--color-bg) group-hover:opacity-100 group-focus-visible:opacity-100`

export function beat(ms: number): CSSProperties {
  return { "--beat": `${ms}ms` } as CSSProperties
}

export function BlueprintSurface({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 156"
      width={240}
      height={156}
      fill="none"
      overflow="visible"
      className={`tweak-blueprint overflow-visible text-(--color-fg)/80 ${className}`}
    >
      {children}
    </svg>
  )
}

export function HatchDefs({ id }: { id?: string }) {
  const autoId = useId().replace(/:/g, "")
  const patternId = id ?? `tweak-hatch-${autoId}`
  return {
    id: patternId,
    defs: (
      <defs>
        <pattern
          id={patternId}
          width="4"
          height="4"
          patternTransform="rotate(45)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.3"
          />
        </pattern>
      </defs>
    ),
  }
}

export function GripFrame({
  x,
  y,
  w,
  h,
  rx = 0,
}: {
  x: number
  y: number
  w: number
  h: number
  rx?: number
}) {
  const offset = 1.5
  const sx = x - offset
  const sy = y - offset
  const sw = w + offset * 2
  const sh = h + offset * 2
  const s = 3.5

  const corners: [number, number][] = [
    [sx, sy],
    [sx + sw, sy],
    [sx, sy + sh],
    [sx + sw, sy + sh],
  ]

  return (
    <g className={BP_SCAFFOLD_FADE}>
      <rect
        x={sx}
        y={sy}
        width={sw}
        height={sh}
        rx={rx}
        stroke="var(--color-inspect)"
        strokeWidth={0.8}
        opacity={0.55}
      />
      {corners.map(([cx, cy]) => (
        <rect
          key={`${cx}-${cy}`}
          x={cx - s / 2}
          y={cy - s / 2}
          width={s}
          height={s}
          fill="var(--color-bg)"
          stroke="var(--color-inspect)"
          strokeWidth={1}
          opacity={0.85}
        />
      ))}
    </g>
  )
}

export function MeasureH({
  x1,
  x2,
  y,
  label,
}: {
  x1: number
  x2: number
  y: number
  label: string
}) {
  return (
    <g className={BP_SCAFFOLD_FADE}>
      <g
        stroke="currentColor"
        strokeWidth={0.75}
        opacity={0.35}
        className="bp-dim"
      >
        <line pathLength={1} x1={x1} y1={y - 3} x2={x1} y2={y + 3} />
        <line pathLength={1} x1={x2} y1={y - 3} x2={x2} y2={y + 3} />
        <line pathLength={1} x1={x1} y1={y} x2={x2} y2={y} />
      </g>
      <text
        x={(x1 + x2) / 2}
        y={y - 4}
        textAnchor="middle"
        fontSize={7.5}
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity={0.55}
      >
        {label}
      </text>
    </g>
  )
}

export function MeasureV({
  x,
  y1,
  y2,
  label,
  side = "left",
}: {
  x: number
  y1: number
  y2: number
  label: string
  side?: "left" | "right"
}) {
  const isLeft = side === "left"
  return (
    <g className={BP_SCAFFOLD_FADE}>
      <g
        stroke="currentColor"
        strokeWidth={0.75}
        opacity={0.35}
        className="bp-dim"
      >
        <line pathLength={1} x1={x - 3} y1={y1} x2={x + 3} y2={y1} />
        <line pathLength={1} x1={x - 3} y1={y2} x2={x + 3} y2={y2} />
        <line pathLength={1} x1={x} y1={y1} x2={x} y2={y2} />
      </g>
      <text
        x={isLeft ? x - 5 : x + 5}
        y={(y1 + y2) / 2 + 2.5}
        textAnchor={isLeft ? "end" : "start"}
        fontSize={7.5}
        fontFamily="var(--font-mono)"
        fill="currentColor"
        opacity={0.55}
      >
        {label}
      </text>
    </g>
  )
}

export function InsetBox({
  x,
  y,
  w,
  h,
  rx = 0,
}: {
  x: number
  y: number
  w: number
  h: number
  rx?: number
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      stroke="var(--color-inspect)"
      strokeWidth={0.8}
      strokeDasharray="3 3"
      opacity={0.55}
      className={BP_SCAFFOLD_FADE}
    />
  )
}

export function SpecNote({
  x,
  y,
  children,
  anchor = "start",
}: {
  x: number
  y: number
  children: string
  anchor?: "start" | "middle" | "end"
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={7.5}
      fontFamily="var(--font-mono)"
      fill="currentColor"
      opacity={0.5}
      className={BP_SCAFFOLD_FADE}
    >
      {children}
    </text>
  )
}
