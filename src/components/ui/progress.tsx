import * as React from "react"
import { cn } from "@/lib/utils"

export type ProgressGlow = "adaptive" | "cool" | "accent"
export type ProgressSize = "sm" | "md" | "lg"
export type ProgressVariant = "comet" | "solid"

export interface ProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0–100 */
  value?: number
  label?: string
  showValue?: boolean
  indeterminate?: boolean
  size?: ProgressSize
  variant?: ProgressVariant
  glow?: ProgressGlow
  /** Animate width between value changes. Turn off while dragging. */
  smooth?: boolean
}

const SIZES: Record<ProgressSize, { track: number }> = {
  sm: { track: 3 },
  md: { track: 5 },
  lg: { track: 7 },
}

const GLOWS: Record<
  ProgressGlow,
  { accent: string; tint: string; core: string; bloom: string }
> = {
  adaptive: {
    accent: "color-mix(in oklab, var(--color-fg) 68%, transparent)",
    tint: "color-mix(in oklab, var(--color-fg) 90%, white)",
    core: "#ffffff",
    bloom: "var(--color-fg)",
  },
  cool: {
    accent: "#9bc4ee",
    tint: "#d5e9fb",
    core: "#ffffff",
    bloom: "#8ec5ff",
  },
  accent: {
    accent: "var(--color-accent)",
    tint: "color-mix(in oklab, var(--color-accent) 42%, white)",
    core: "#ffffff",
    bloom: "var(--color-accent)",
  },
}

const KEYFRAMES = `
@keyframes progress-comet-slide {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(285%); }
}
@media (prefers-reduced-motion: reduce) {
  .progress-comet-anim { animation: none !important; transform: translateX(80%) !important; }
  .progress-comet-fill { transition: none !important; }
}
`

/** Recessed-Apex Multi-Pass (Mask-Inside-Blur) */
function CometWake({
  glow,
  size,
  lowFactor,
}: {
  glow: ProgressGlow
  size: ProgressSize
  lowFactor: number
}) {
  const g = GLOWS[glow]
  const s = SIZES[size]
  const effLen = 82 * (0.58 + 0.42 * lowFactor)
  const funnelH = Math.max(s.track * 5, effLen * Math.tan((16 * Math.PI) / 180) * 2.15)
  const op = 0.80 * lowFactor

  const p1Mask = "radial-gradient(ellipse 92% 62% at 100% 50%, black 0%, rgba(0,0,0,0.52) 34%, rgba(0,0,0,0.12) 68%, transparent 100%)"
  const p2Mask = "radial-gradient(ellipse 88% 58% at 100% 50%, black 0%, rgba(0,0,0,0.58) 32%, rgba(0,0,0,0.10) 66%, transparent 100%)"
  const p3Mask = "radial-gradient(ellipse 86% 60% at 100% 50%, black 0%, rgba(0,0,0,0.55) 38%, rgba(0,0,0,0.08) 74%, transparent 100%)"

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-0 h-0 w-0"
      style={{ mixBlendMode: "screen" }}
    >
      {/* Pass 1: Wide Atmospheric Wake (Blur on outer, Mask on inner — zero wall) */}
      <div
        className="absolute top-0"
        style={{
          right: 6.1,
          width: effLen * 1.85,
          height: Math.max(96, funnelH * 2.75),
          transform: "translateY(-50%)",
          filter: "blur(6.8px)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage: p1Mask,
            maskImage: p1Mask,
            background: `conic-gradient(from 0deg at 100% 50%,
              transparent 0deg,
              transparent 233.2deg,
              color-mix(in oklab, ${g.bloom} 8%, transparent) 247.2deg,
              color-mix(in oklab, ${g.bloom} 26%, transparent) 260.4deg,
              color-mix(in oklab, ${g.tint} 42%, transparent) 270deg,
              color-mix(in oklab, ${g.bloom} 26%, transparent) 279.6deg,
              color-mix(in oklab, ${g.bloom} 8%, transparent) 292.8deg,
              transparent 306.8deg,
              transparent 360deg)`,
            opacity: Math.min(1, 0.95 * op),
          }}
        />
      </div>

      {/* Pass 2: Mid Funnel Plume */}
      <div
        className="absolute top-0"
        style={{
          right: 2.7,
          width: effLen * 1.35,
          height: Math.max(66, funnelH * 1.85),
          transform: "translateY(-50%)",
          filter: "blur(3.1px)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage: p2Mask,
            maskImage: p2Mask,
            background: `conic-gradient(from 0deg at 100% 50%,
              transparent 0deg,
              transparent 248.4deg,
              color-mix(in oklab, ${g.bloom} 16%, transparent) 256.2deg,
              color-mix(in oklab, ${g.tint} 48%, transparent) 264.0deg,
              color-mix(in oklab, ${g.core} 72%, transparent) 270deg,
              color-mix(in oklab, ${g.tint} 48%, transparent) 276.0deg,
              color-mix(in oklab, ${g.bloom} 16%, transparent) 283.8deg,
              transparent 291.6deg,
              transparent 360deg)`,
            opacity: Math.min(1, 0.92 * op),
          }}
        />
      </div>

      {/* Pass 3: Tight Nose Crown */}
      <div
        className="absolute top-0"
        style={{
          right: 0.4,
          width: Math.max(36, effLen * 0.48),
          height: Math.max(20, s.track * 4.2),
          transform: "translateY(-50%)",
          filter: "blur(2.5px)",
        }}
      >
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage: p3Mask,
            maskImage: p3Mask,
            background: `conic-gradient(from 0deg at 100% 50%,
              transparent 0deg,
              transparent 255.6deg,
              color-mix(in oklab, ${g.core} 38%, transparent) 263.5deg,
              color-mix(in oklab, ${g.core} 90%, transparent) 270deg,
              color-mix(in oklab, ${g.core} 38%, transparent) 276.5deg,
              transparent 284.4deg,
              transparent 360deg)`,
            opacity: Math.min(1, 0.92 * op),
          }}
        />
      </div>
    </div>
  )
}

export function Progress({
  value = 0,
  label,
  showValue = false,
  indeterminate = false,
  size = "md",
  variant = "comet",
  glow = "cool",
  smooth = true,
  className,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, value))
  const s = SIZES[size]
  const g = GLOWS[glow]
  const isComet = variant === "comet"
  const lowFactor = indeterminate ? 1 : Math.min(1, pct / 12)

  return (
    <div className={cn("flex w-full flex-col gap-2", className)} {...props}>
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          {label ? (
            <span className="font-medium text-(--color-fg)">{label}</span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="text-(--color-muted) tabular-nums">
              {indeterminate ? "–" : `${Math.round(pct)}%`}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={ariaLabel ?? label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : Math.round(pct)}
        className="relative w-full rounded-full bg-(--color-border)"
        style={{ height: s.track }}
      >
        {isComet && <style>{KEYFRAMES}</style>}

        {indeterminate ? (
          <div
            className="progress-comet-anim absolute inset-y-0 left-0 w-[35%]"
            style={{
              animation: "progress-comet-slide 1.6s cubic-bezier(0.4,0,0.4,1) infinite",
            }}
          >
            {isComet && <CometWake glow={glow} size={size} lowFactor={1} />}
            <div
              className="relative h-full w-full rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${g.accent} 45%, ${g.tint} 82%, ${g.core} 100%)`,
              }}
            />
          </div>
        ) : (
          <div
            className={cn(
              "progress-comet-fill absolute inset-y-0 left-0",
              smooth && "transition-[width] duration-500 ease-out"
            )}
            style={{ width: `${pct}%` }}
          >
            {isComet && pct > 0.2 && (
              <CometWake glow={glow} size={size} lowFactor={lowFactor} />
            )}
            {pct > 0.1 && (
              <div
                className="relative h-full w-full rounded-full"
                style={{
                  background: isComet
                    ? `linear-gradient(90deg, ${g.accent} 0%, ${g.accent} calc(100% - 68px), ${g.tint} calc(100% - 29px), ${g.core} 100%)`
                    : g.accent,
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
