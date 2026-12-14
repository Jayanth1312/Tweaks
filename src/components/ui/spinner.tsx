"use client"

import * as React from "react"
import { useEffect, useId, useState } from "react"
import { cn } from "@/lib/utils"

export type SpinnerVariant =
  // Minimal & geometric collection
  | "default"
  | "orbital"
  | "aperture"
  | "helix"
  | "tesseract"
  | "pendulum"
  | "matrix"
  | "perimeter"
  | "crosshair"
  | "braille"
  | "cipher"
  | "equalizer"
  | "gooey"
  | "sonar"
  | "infinity"
  // Kinetic & sculptural collection
  | "magnetic-dots"
  | "infinity-ribbon"
  | "dna-helix"
  | "origami-fold"
  | "morphing-polygon"
  | "quantum-grid"
  | "newton-cradle"
  | "pendulum-wave"
  | "kinetic-bars"
  | "orbital-eclipse"
  | "radar-sonar"
  | "segmented-arc"

export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl" | number
export type SpinnerSpeed = "slow" | "normal" | "fast" | number

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Visual animation style (default 'orbital'). */
  variant?: SpinnerVariant
  /** Preset token or explicit pixel size (default 'md'). */
  size?: SpinnerSize
  /** Primary color (defaults to currentColor to inherit text color). */
  color?: string
  /** Secondary accent or track color for dual-tone variants. */
  secondaryColor?: string
  /** Animation speed preset or duration in seconds (default 'normal'). */
  speed?: SpinnerSpeed
  /** Accessible status label announced to screen readers (default 'Loading'). */
  label?: string
}

export type LoaderVariant = SpinnerVariant
export type LoaderSize = SpinnerSize
export type LoaderSpeed = SpinnerSpeed
export type LoaderProps = SpinnerProps

const SIZE_MAP: Record<Exclude<SpinnerSize, number>, number> = {
  xs: 14,
  sm: 18,
  md: 24,
  lg: 36,
  xl: 48,
}

const SPEED_MULTIPLIER: Record<Exclude<SpinnerSpeed, number>, number> = {
  slow: 1.5,
  normal: 1,
  fast: 0.6,
}

const DURATION_SECONDS_MAP: Record<Exclude<SpinnerSpeed, number>, number> = {
  slow: 2.2,
  normal: 1.4,
  fast: 0.85,
}

const BRAILLE_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
const CIPHER_CHARS = "01/#*+×"
const PERIMETER_ORDER = [0, 1, 2, 5, 8, 7, 6, 3] // Clockwise outer ring of 3x3
const MATRIX_DELAYS = [0, 0.15, 0.3, 0.15, 0.3, 0.45, 0.3, 0.45, 0.6] // Diagonal wave
const QUANTUM_DELAYS = [0, 1, 2, 1, 2, 3, 2, 3, 4]

const SPINNER_KEYFRAMES = `
@keyframes k-spin-cw {
  to { transform: rotate(360deg); }
}

@keyframes k-spin-ccw {
  to { transform: rotate(-360deg); }
}

@keyframes k-pulse-scale {
  0%, 100% { transform: scale(0.45); opacity: 0.35; }
  50% { transform: scale(1); opacity: 1; }
}

@keyframes k-helix-top {
  0%, 100% { transform: translateY(-5px) scale(0.75); opacity: 0.4; }
  50% { transform: translateY(5px) scale(1.1); opacity: 1; }
}

@keyframes k-helix-bottom {
  0%, 100% { transform: translateY(5px) scale(1.1); opacity: 1; }
  50% { transform: translateY(-5px) scale(0.75); opacity: 0.4; }
}

@keyframes k-pendulum {
  0%, 100% { transform: translateY(0px); opacity: 0.4; }
  50% { transform: translateY(-7px); opacity: 1; }
}

@keyframes k-equalizer {
  0%, 100% { transform: scaleY(0.25); }
  50% { transform: scaleY(1); }
}

@keyframes k-sonar {
  0% { transform: scale(0.2); opacity: 0.95; }
  100% { transform: scale(1); opacity: 0; }
}

@keyframes k-infinity {
  0% { stroke-dashoffset: 68; }
  100% { stroke-dashoffset: 0; }
}

@keyframes k-bracket-pulse {
  0%, 100% { transform: translate(0, 0); opacity: 0.5; }
  50% { transform: translate(var(--tx, 0px), var(--ty, 0px)); opacity: 1; }
}

@keyframes k-aperture-blade {
  0%, 100% { transform: rotate(var(--rot)) translateY(0px); opacity: 0.35; }
  50% { transform: rotate(var(--rot)) translateY(-2.5px); opacity: 1; }
}

/* =========================================
   KINETIC & SCULPTURAL VARIANTS
   ========================================= */
.sp-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* 1. MAGNETIC DOTS */
.sp-goo-center {
  fill: var(--sp-color);
  transform-origin: 32px 32px;
  animation: sp-goo-pulse var(--sp-duration) ease-in-out infinite;
}

.sp-goo-dot {
  fill: var(--sp-color);
  transform-origin: 32px 32px;
}

.sp-goo-dot-1 { animation: sp-goo-orbit-1 var(--sp-duration) ease-in-out infinite; }
.sp-goo-dot-2 { animation: sp-goo-orbit-2 var(--sp-duration) ease-in-out infinite; }
.sp-goo-dot-3 { animation: sp-goo-orbit-3 var(--sp-duration) ease-in-out infinite; }

@keyframes sp-goo-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.25); }
}
@keyframes sp-goo-orbit-1 {
  0%, 100% { transform: rotate(0deg) translateX(0px); }
  50% { transform: rotate(180deg) translateX(18px); }
}
@keyframes sp-goo-orbit-2 {
  0%, 100% { transform: rotate(120deg) translateX(0px); }
  50% { transform: rotate(300deg) translateX(18px); }
}
@keyframes sp-goo-orbit-3 {
  0%, 100% { transform: rotate(240deg) translateX(0px); }
  50% { transform: rotate(420deg) translateX(18px); }
}

/* 2. INFINITY RIBBON */
.sp-infinity-track {
  fill: none;
  stroke: var(--sp-secondary);
  stroke-width: 7;
  stroke-linecap: round;
}

.sp-infinity-beam {
  fill: none;
  stroke: var(--sp-color);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-dasharray: 26 74;
  animation: sp-infinity-flow var(--sp-duration) linear infinite;
}

@keyframes sp-infinity-flow {
  from { stroke-dashoffset: 100; }
  to { stroke-dashoffset: 0; }
}

/* 3. DNA HELIX */
.sp-dna {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 75%;
}

.sp-dna-col {
  position: relative;
  width: 15%;
  height: 100%;
}

.sp-dna-dot {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
}

.sp-dna-top {
  background: var(--sp-color);
  animation: sp-dna-wave-a var(--sp-duration) ease-in-out infinite;
  animation-delay: calc(var(--i) * var(--sp-duration) * -0.14);
}

.sp-dna-bottom {
  background: var(--sp-secondary);
  border: 1.5px solid var(--sp-color);
  box-sizing: border-box;
  animation: sp-dna-wave-b var(--sp-duration) ease-in-out infinite;
  animation-delay: calc(var(--i) * var(--sp-duration) * -0.14);
}

@keyframes sp-dna-wave-a {
  0%, 100% { transform: translateY(0%) scale(1); opacity: 1; z-index: 2; }
  50% { transform: translateY(380%) scale(0.55); opacity: 0.45; z-index: 1; }
}

@keyframes sp-dna-wave-b {
  0%, 100% { transform: translateY(380%) scale(0.55); opacity: 0.45; z-index: 1; }
  50% { transform: translateY(0%) scale(1); opacity: 1; z-index: 2; }
}

/* 4. ORIGAMI FOLD */
.sp-origami {
  width: 64%;
  height: 64%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  transform: rotate(45deg);
  overflow: visible;
}

.sp-origami-tile {
  position: relative;
  width: 100%;
  height: 100%;
  transform: scale(1.06);
}

.sp-origami-tile::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--sp-color);
  transform-origin: 100% 100%;
  animation: sp-origami-flip calc(var(--sp-duration) * 1.6) linear infinite both;
}

.sp-o-2 { transform: scale(1.06) rotateZ(90deg); }
.sp-o-3 { transform: scale(1.06) rotateZ(180deg); }
.sp-o-4 { transform: scale(1.06) rotateZ(270deg); }

.sp-o-2::before { animation-delay: calc(var(--sp-duration) * 0.2); }
.sp-o-3::before { animation-delay: calc(var(--sp-duration) * 0.4); }
.sp-o-4::before { animation-delay: calc(var(--sp-duration) * 0.6); }

@keyframes sp-origami-flip {
  0%, 10% { transform: perspective(140px) rotateX(-180deg); opacity: 0; }
  25%, 75% { transform: perspective(140px) rotateX(0deg); opacity: 1; }
  90%, 100% { transform: perspective(140px) rotateY(180deg); opacity: 0; }
}

/* 5. MORPHING POLYGON */
.sp-morph {
  position: relative;
  width: 76%;
  height: 76%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sp-morph-outer,
.sp-morph-inner {
  position: absolute;
  box-sizing: border-box;
}

.sp-morph-outer {
  inset: 0;
  border: max(1.5px, calc(var(--sp-size) * 0.065)) solid var(--sp-color);
  animation: sp-morph-shape calc(var(--sp-duration) * 1.4) cubic-bezier(0.65, 0, 0.35, 1) infinite;
}

.sp-morph-inner {
  inset: 26%;
  background: var(--sp-secondary);
  border: max(1.5px, calc(var(--sp-size) * 0.05)) solid var(--sp-color);
  animation: sp-morph-shape calc(var(--sp-duration) * 1.4) cubic-bezier(0.65, 0, 0.35, 1) infinite reverse;
}

@keyframes sp-morph-shape {
  0%, 100% { border-radius: 50%; transform: rotate(0deg) scale(1); }
  33% { border-radius: 16%; transform: rotate(120deg) scale(0.85); }
  66% { border-radius: 50% 10% 50% 10%; transform: rotate(240deg) scale(1.05); }
}

/* 6. QUANTUM GRID */
.sp-grid {
  width: 82%;
  height: 82%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10%;
}

.sp-grid-cell {
  background: var(--sp-color);
  border-radius: 24%;
  animation: sp-grid-wave var(--sp-duration) ease-in-out infinite;
  animation-delay: calc(var(--d) * var(--sp-duration) * 0.11);
}

@keyframes sp-grid-wave {
  0%, 70%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
  35% { transform: scale(0.25) rotate(90deg); opacity: 0.25; }
}

/* 7. NEWTON CRADLE */
.sp-cradle {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 75%;
  padding-bottom: 12%;
}

.sp-cradle-ball {
  width: 17%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--sp-color);
  transform-origin: 50% -150%;
}

.sp-ball-left {
  animation: sp-swing-left var(--sp-duration) linear infinite;
}

.sp-ball-right {
  animation: sp-swing-right var(--sp-duration) linear infinite;
}

@keyframes sp-swing-left {
  0% { transform: rotate(0deg); animation-timing-function: ease-out; }
  25% { transform: rotate(34deg); animation-timing-function: ease-in; }
  50%, 100% { transform: rotate(0deg); }
}

@keyframes sp-swing-right {
  0%, 50% { transform: rotate(0deg); animation-timing-function: ease-out; }
  75% { transform: rotate(-34deg); animation-timing-function: ease-in; }
  100% { transform: rotate(0deg); }
}

/* 8. PENDULUM WAVE */
.sp-pendulum-track {
  fill: none;
  stroke: var(--sp-secondary);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 4 5;
}

.sp-pendulum-arm {
  transform-origin: 32px 14px;
  animation: sp-pendulum-swing var(--sp-duration) cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate;
}

.sp-pendulum-rod {
  stroke: var(--sp-color);
  stroke-width: 2.5;
  opacity: 0.6;
}

.sp-pendulum-bob,
.sp-pendulum-pivot {
  fill: var(--sp-color);
}

@keyframes sp-pendulum-swing {
  from { transform: rotate(-48deg); }
  to { transform: rotate(48deg); }
}

/* 9. KINETIC BARS */
.sp-bars {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 85%;
  height: 75%;
}

.sp-bar {
  width: 13%;
  height: 100%;
  border-radius: 999px;
  background: var(--sp-color);
  animation: sp-bar-bounce var(--sp-duration) cubic-bezier(0.4, 0, 0.2, 1) infinite;
  animation-delay: calc(var(--i) * var(--sp-duration) * -0.14);
}

@keyframes sp-bar-bounce {
  0%, 100% { transform: scaleY(0.28); opacity: 0.45; }
  45% { transform: scaleY(1); opacity: 1; }
}

/* 10. ORBITAL ECLIPSE */
.sp-orbit-core {
  fill: var(--sp-color);
  transform-origin: 32px 32px;
  animation: sp-goo-pulse var(--sp-duration) ease-in-out infinite;
}

.sp-orbit-track {
  fill: none;
  stroke: var(--sp-secondary);
  stroke-width: 2.5;
}

.sp-orbit-moon { fill: var(--sp-color); }
.sp-orbit-moon-alt { fill: var(--sp-color); opacity: 0.75; }

.sp-orbit-ring-1 {
  transform-origin: 32px 32px;
  animation: sp-spin-cw calc(var(--sp-duration) * 1.1) linear infinite;
}

.sp-orbit-ring-2 {
  transform-origin: 32px 32px;
  animation: sp-spin-ccw calc(var(--sp-duration) * 1.5) linear infinite;
}

@keyframes sp-spin-cw {
  from { transform: rotate(35deg); }
  to { transform: rotate(395deg); }
}

@keyframes sp-spin-ccw {
  from { transform: rotate(-35deg); }
  to { transform: rotate(-395deg); }
}

/* 11. RADAR SONAR */
.sp-radar-ring {
  fill: none;
  stroke: var(--sp-secondary);
  stroke-width: 2;
}

.sp-radar-ping {
  fill: none;
  stroke: var(--sp-color);
  stroke-width: 2;
  transform-origin: 32px 32px;
  animation: sp-sonar-ping calc(var(--sp-duration) * 1.4) ease-out infinite;
}

.sp-ping-2 {
  animation-delay: calc(var(--sp-duration) * -0.7);
}

.sp-radar-sweep {
  transform-origin: 32px 32px;
  animation: sp-spin-simple var(--sp-duration) linear infinite;
}

.sp-radar-beam {
  fill: var(--sp-color);
  opacity: 0.22;
}

.sp-radar-needle {
  stroke: var(--sp-color);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.sp-radar-dot {
  fill: var(--sp-color);
}

@keyframes sp-sonar-ping {
  0% { transform: scale(0.15); opacity: 0.9; }
  100% { transform: scale(1); opacity: 0; }
}

@keyframes sp-spin-simple {
  to { transform: rotate(360deg); }
}

/* 12. SEGMENTED ARC */
.sp-arc-outer,
.sp-arc-middle,
.sp-arc-inner {
  fill: none;
  stroke-linecap: round;
  transform-origin: 32px 32px;
}

.sp-arc-outer {
  stroke: var(--sp-color);
  stroke-width: 4;
  stroke-dasharray: 22 11.33;
  animation: sp-spin-simple calc(var(--sp-duration) * 1.4) linear infinite;
}

.sp-arc-middle {
  stroke: var(--sp-color);
  opacity: 0.6;
  stroke-width: 3.5;
  stroke-dasharray: 32 18;
  animation: sp-spin-simple calc(var(--sp-duration) * 1.0) linear infinite reverse;
}

.sp-arc-inner {
  stroke: var(--sp-color);
  opacity: 0.35;
  stroke-width: 3;
  stroke-dasharray: 45 55;
  animation: sp-spin-simple calc(var(--sp-duration) * 0.7) linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  [data-slot="spinner"] * {
    animation: none !important;
  }
  [data-slot="spinner"] .k-sonar-ring,
  [data-slot="spinner"] .sp-radar-ping {
    transform: scale(0.8) !important;
    opacity: 0.35 !important;
  }
}
`

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  return reduced
}

export function Spinner({
  variant = "default",
  size = "md",
  color = "currentColor",
  secondaryColor,
  speed = "normal",
  label = "Loading",
  className,
  style,
  ...props
}: SpinnerProps) {
  const uid = useId().replace(/:/g, "")
  const px = typeof size === "number" ? size : SIZE_MAP[size]
  const mult =
    typeof speed === "number" ? speed / 1.4 : SPEED_MULTIPLIER[speed]
  const durationSec =
    typeof speed === "number" ? speed : DURATION_SECONDS_MAP[speed]
  const reducedMotion = usePrefersReducedMotion()

  const [frame, setFrame] = useState(0)

  useEffect(() => {
    if (reducedMotion) return
    if (variant !== "braille" && variant !== "cipher") return
    const intervalMs = Math.max(
      24,
      Math.round((variant === "braille" ? 80 : 95) * mult)
    )
    const timer = setInterval(() => {
      setFrame((prev) => prev + 1)
    }, intervalMs)
    return () => clearInterval(timer)
  }, [variant, mult, reducedMotion])

  const dur = (baseSeconds: number) => `${(baseSeconds * mult).toFixed(2)}s`

  const cssVars = {
    "--sp-size": `${px}px`,
    "--sp-color": color,
    "--sp-secondary":
      secondaryColor || "color-mix(in srgb, var(--sp-color) 25%, transparent)",
    "--sp-duration": `${durationSec}s`,
    width: px,
    height: px,
    color,
    ...style,
  } as React.CSSProperties

  const renderVariant = () => {
    switch (variant) {
      case "default":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <g
              style={{
                transformBox: "view-box",
                transformOrigin: "12px 12px",
                animation: `k-spin-cw ${dur(0.85)} linear infinite`,
              }}
            >
              <path
                d="M 20.23 7.25 A 9.5 9.5 0 1 1 15.56 3.19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          </svg>
        )

      case "orbital":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="4.2"
              stroke="currentColor"
              strokeWidth="1.6"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-spin-cw ${dur(1.4)} linear infinite`,
              }}
            />
            <ellipse
              cx="12"
              cy="12"
              rx="10"
              ry="4.2"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeOpacity="0.55"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-spin-ccw ${dur(1.9)} linear infinite`,
              }}
            />
            <circle
              cx="12"
              cy="12"
              r="2.2"
              fill="currentColor"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-pulse-scale ${dur(1.2)} ease-in-out infinite`,
              }}
            />
          </svg>
        )

      case "aperture":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
              <rect
                key={deg}
                x="10.8"
                y="3.5"
                width="2.4"
                height="6.5"
                rx="1.2"
                fill="currentColor"
                style={
                  {
                    transformOrigin: "12px 12px",
                    "--rot": `${deg}deg`,
                    animation: `k-aperture-blade ${dur(1.2)} ease-in-out ${(idx * 0.12 * mult).toFixed(2)}s infinite`,
                  } as React.CSSProperties
                }
              />
            ))}
          </svg>
        )

      case "helix":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {[4, 9.3, 14.6, 20].map((cx, i) => (
              <g key={cx}>
                <circle
                  cx={cx}
                  cy="12"
                  r="1.9"
                  fill="currentColor"
                  style={{
                    transformOrigin: `${cx}px 12px`,
                    animation: `k-helix-top ${dur(1.1)} ease-in-out ${(i * 0.16 * mult).toFixed(2)}s infinite`,
                  }}
                />
                <circle
                  cx={cx}
                  cy="12"
                  r="1.9"
                  fill="currentColor"
                  fillOpacity="0.45"
                  style={{
                    transformOrigin: `${cx}px 12px`,
                    animation: `k-helix-bottom ${dur(1.1)} ease-in-out ${(i * 0.16 * mult).toFixed(2)}s infinite`,
                  }}
                />
              </g>
            ))}
          </svg>
        )

      case "tesseract":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <rect
              x="4.5"
              y="4.5"
              width="15"
              height="15"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.6"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-spin-cw ${dur(2.4)} cubic-bezier(0.4, 0, 0.2, 1) infinite`,
              }}
            />
            <rect
              x="8"
              y="8"
              width="8"
              height="8"
              rx="1.2"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeOpacity="0.65"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-spin-ccw ${dur(1.6)} cubic-bezier(0.4, 0, 0.2, 1) infinite`,
              }}
            />
          </svg>
        )

      case "pendulum":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {[3, 7.5, 12, 16.5, 21].map((cx, idx) => (
              <circle
                key={cx}
                cx={cx}
                cy="15"
                r="1.65"
                fill="currentColor"
                style={{
                  animation: `k-pendulum ${dur(0.95)} ease-in-out ${(idx * 0.11 * mult).toFixed(2)}s infinite`,
                }}
              />
            ))}
          </svg>
        )

      case "matrix":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {Array.from({ length: 9 }).map((_, idx) => {
              const col = idx % 3
              const row = Math.floor(idx / 3)
              const cx = 5 + col * 7
              const cy = 5 + row * 7
              return (
                <rect
                  key={idx}
                  x={cx - 2}
                  y={cy - 2}
                  width="4"
                  height="4"
                  rx="0.9"
                  fill="currentColor"
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    animation: `k-pulse-scale ${dur(1.2)} ease-in-out ${(MATRIX_DELAYS[idx] * mult).toFixed(2)}s infinite`,
                  }}
                />
              )
            })}
          </svg>
        )

      case "perimeter":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {Array.from({ length: 9 }).map((_, idx) => {
              const col = idx % 3
              const row = Math.floor(idx / 3)
              const cx = 5 + col * 7
              const cy = 5 + row * 7
              const orderIndex = PERIMETER_ORDER.indexOf(idx)
              if (orderIndex === -1) {
                return (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="1.2"
                    fill="currentColor"
                    fillOpacity="0.25"
                  />
                )
              }
              return (
                <rect
                  key={idx}
                  x={cx - 2}
                  y={cy - 2}
                  width="4"
                  height="4"
                  rx="0.8"
                  fill="currentColor"
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    animation: `k-pulse-scale ${dur(1.0)} linear ${(orderIndex * 0.125 * mult).toFixed(3)}s infinite`,
                  }}
                />
              )
            })}
          </svg>
        )

      case "crosshair":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M3 8V4.5A1.5 1.5 0 0 1 4.5 3H8"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={
                {
                  "--tx": "1.8px",
                  "--ty": "1.8px",
                  animation: `k-bracket-pulse ${dur(1.2)} ease-in-out infinite`,
                } as React.CSSProperties
              }
            />
            <path
              d="M16 3h3.5A1.5 1.5 0 0 1 21 4.5V8"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={
                {
                  "--tx": "-1.8px",
                  "--ty": "1.8px",
                  animation: `k-bracket-pulse ${dur(1.2)} ease-in-out infinite`,
                } as React.CSSProperties
              }
            />
            <path
              d="M21 16v3.5a1.5 1.5 0 0 1-1.5 1.5H16"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={
                {
                  "--tx": "-1.8px",
                  "--ty": "-1.8px",
                  animation: `k-bracket-pulse ${dur(1.2)} ease-in-out infinite`,
                } as React.CSSProperties
              }
            />
            <path
              d="M8 21H4.5A1.5 1.5 0 0 1 3 19.5V16"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={
                {
                  "--tx": "1.8px",
                  "--ty": "-1.8px",
                  animation: `k-bracket-pulse ${dur(1.2)} ease-in-out infinite`,
                } as React.CSSProperties
              }
            />
            <circle cx="12" cy="12" r="1.8" fill="currentColor" />
          </svg>
        )

      case "braille":
        return (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center font-mono leading-none tabular-nums select-none"
            style={{ fontSize: Math.round(px * 0.92) }}
          >
            {BRAILLE_FRAMES[frame % BRAILLE_FRAMES.length]}
          </span>
        )

      case "cipher": {
        const c1 = CIPHER_CHARS[frame % CIPHER_CHARS.length]
        const c2 = CIPHER_CHARS[(frame * 3 + 2) % CIPHER_CHARS.length]
        return (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center font-mono leading-none font-semibold tracking-tighter whitespace-nowrap tabular-nums select-none"
            style={{ fontSize: Math.max(9, Math.round(px * 0.42)) }}
          >
            [{c1}
            {c2}]
          </span>
        )
      }

      case "equalizer":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            {[
              { x: 3.3, delay: 0 },
              { x: 8.3, delay: 0.2 },
              { x: 13.3, delay: 0.4 },
              { x: 18.3, delay: 0.15 },
            ].map((bar, i) => (
              <rect
                key={i}
                x={bar.x}
                y="4"
                width="2.4"
                height="16"
                rx="1.2"
                fill="currentColor"
                style={{
                  transformOrigin: `${bar.x + 1.2}px 20px`,
                  animation: `k-equalizer ${dur(0.85)} ease-in-out ${(bar.delay * mult).toFixed(2)}s infinite`,
                }}
              />
            ))}
          </svg>
        )

      case "gooey": {
        const filterId = `goo-${uid}`
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation="1.6"
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                  result="goo"
                />
              </filter>
            </defs>
            <g filter={`url(#${filterId})`}>
              <circle cx="12" cy="12" r="3.8" fill="currentColor" />
              <g
                style={{
                  transformOrigin: "12px 12px",
                  animation: `k-spin-cw ${dur(1.4)} ease-in-out infinite`,
                }}
              >
                <circle cx="12" cy="5.5" r="2.6" fill="currentColor" />
              </g>
              <g
                style={{
                  transformOrigin: "12px 12px",
                  animation: `k-spin-ccw ${dur(2.0)} linear infinite`,
                }}
              >
                <circle cx="12" cy="18.5" r="2.2" fill="currentColor" />
              </g>
            </g>
          </svg>
        )
      }

      case "sonar":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="1.75"
              className="k-sonar-ring"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-sonar ${dur(1.5)} cubic-bezier(0.16, 1, 0.3, 1) infinite`,
              }}
            />
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="1.75"
              className="k-sonar-ring"
              style={{
                transformOrigin: "12px 12px",
                animation: `k-sonar ${dur(1.5)} cubic-bezier(0.16, 1, 0.3, 1) -${(0.75 * mult).toFixed(2)}s infinite`,
              }}
            />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
          </svg>
        )

      case "infinity":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"
              pathLength={68}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="22 46"
              style={{
                animation: `k-infinity ${dur(1.3)} linear infinite`,
              }}
            />
          </svg>
        )

      case "magnetic-dots": {
        const filterId = `sp-goo-${uid}`
        return (
          <svg viewBox="0 0 64 64" className="sp-svg" aria-hidden="true">
            <defs>
              <filter
                id={filterId}
                x="-25%"
                y="-25%"
                width="150%"
                height="150%"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation="3.2"
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
                  result="goo"
                />
              </filter>
            </defs>
            <g filter={`url(#${filterId})`}>
              <circle cx="32" cy="32" r="8" className="sp-goo-center" />
              <circle
                cx="32"
                cy="32"
                r="6"
                className="sp-goo-dot sp-goo-dot-1"
              />
              <circle
                cx="32"
                cy="32"
                r="6"
                className="sp-goo-dot sp-goo-dot-2"
              />
              <circle
                cx="32"
                cy="32"
                r="6"
                className="sp-goo-dot sp-goo-dot-3"
              />
            </g>
          </svg>
        )
      }

      case "infinity-ribbon":
        return (
          <svg viewBox="0 0 100 50" className="sp-svg" aria-hidden="true">
            <path
              className="sp-infinity-track"
              d="M 50 25 C 50 8, 88 8, 88 25 C 88 42, 50 42, 50 25 C 50 8, 12 8, 12 25 C 12 42, 50 42, 50 25"
              pathLength={100}
            />
            <path
              className="sp-infinity-beam"
              d="M 50 25 C 50 8, 88 8, 88 25 C 88 42, 50 42, 50 25 C 50 8, 12 8, 12 25 C 12 42, 50 42, 50 25"
              pathLength={100}
            />
          </svg>
        )

      case "dna-helix":
        return (
          <div className="sp-dna" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="sp-dna-col"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="sp-dna-dot sp-dna-top" />
                <span className="sp-dna-dot sp-dna-bottom" />
              </div>
            ))}
          </div>
        )

      case "origami-fold":
        return (
          <div className="sp-origami" aria-hidden="true">
            <span className="sp-origami-tile sp-o-1" />
            <span className="sp-origami-tile sp-o-2" />
            <span className="sp-origami-tile sp-o-4" />
            <span className="sp-origami-tile sp-o-3" />
          </div>
        )

      case "morphing-polygon":
        return (
          <div className="sp-morph" aria-hidden="true">
            <span className="sp-morph-outer" />
            <span className="sp-morph-inner" />
          </div>
        )

      case "quantum-grid":
        return (
          <div className="sp-grid" aria-hidden="true">
            {QUANTUM_DELAYS.map((d, idx) => (
              <span
                key={idx}
                className="sp-grid-cell"
                style={{ "--d": d } as React.CSSProperties}
              />
            ))}
          </div>
        )

      case "newton-cradle":
        return (
          <div className="sp-cradle" aria-hidden="true">
            <span className="sp-cradle-ball sp-ball-left" />
            <span className="sp-cradle-ball" />
            <span className="sp-cradle-ball" />
            <span className="sp-cradle-ball sp-ball-right" />
          </div>
        )

      case "pendulum-wave":
        return (
          <svg viewBox="0 0 64 64" className="sp-svg" aria-hidden="true">
            <path
              d="M 12 28 A 22 22 0 0 0 52 28"
              className="sp-pendulum-track"
            />
            <g className="sp-pendulum-arm">
              <line
                x1="32"
                y1="14"
                x2="32"
                y2="50"
                className="sp-pendulum-rod"
              />
              <circle cx="32" cy="50" r="6" className="sp-pendulum-bob" />
            </g>
            <circle cx="32" cy="14" r="3" className="sp-pendulum-pivot" />
          </svg>
        )

      case "kinetic-bars":
        return (
          <div className="sp-bars" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="sp-bar"
                style={{ "--i": i } as React.CSSProperties}
              />
            ))}
          </div>
        )

      case "orbital-eclipse":
        return (
          <svg viewBox="0 0 64 64" className="sp-svg" aria-hidden="true">
            <circle cx="32" cy="32" r="7" className="sp-orbit-core" />
            <g className="sp-orbit-ring-1">
              <ellipse
                cx="32"
                cy="32"
                rx="26"
                ry="11"
                className="sp-orbit-track"
              />
              <circle cx="58" cy="32" r="4" className="sp-orbit-moon" />
            </g>
            <g className="sp-orbit-ring-2">
              <ellipse
                cx="32"
                cy="32"
                rx="26"
                ry="11"
                className="sp-orbit-track"
              />
              <circle cx="6" cy="32" r="3.5" className="sp-orbit-moon-alt" />
            </g>
          </svg>
        )

      case "radar-sonar":
        return (
          <svg viewBox="0 0 64 64" className="sp-svg" aria-hidden="true">
            <circle cx="32" cy="32" r="28" className="sp-radar-ring" />
            <circle
              cx="32"
              cy="32"
              r="28"
              className="sp-radar-ping sp-ping-1"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              className="sp-radar-ping sp-ping-2"
            />
            <g className="sp-radar-sweep">
              <path
                d="M 32 32 L 32 4 A 28 28 0 0 1 56.2 17.6 Z"
                className="sp-radar-beam"
              />
              <line
                x1="32"
                y1="32"
                x2="32"
                y2="4"
                className="sp-radar-needle"
              />
            </g>
            <circle cx="32" cy="32" r="3.5" className="sp-radar-dot" />
          </svg>
        )

      case "segmented-arc":
        return (
          <svg viewBox="0 0 64 64" className="sp-svg" aria-hidden="true">
            <circle
              cx="32"
              cy="32"
              r="26"
              pathLength={100}
              className="sp-arc-outer"
            />
            <circle
              cx="32"
              cy="32"
              r="18"
              pathLength={100}
              className="sp-arc-middle"
            />
            <circle
              cx="32"
              cy="32"
              r="10"
              pathLength={100}
              className="sp-arc-inner"
            />
          </svg>
        )
    }
  }

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      data-slot="spinner"
      data-variant={variant}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center select-none",
        className
      )}
      style={cssVars}
      {...props}
    >
      <style>{SPINNER_KEYFRAMES}</style>
      {renderVariant()}
      <span className="sr-only">{label}</span>
    </span>
  )
}

export const Loader = Spinner
