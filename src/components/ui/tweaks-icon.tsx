import { useEffect, useId, useRef, useState } from "react"
import { motion, useAnimate, useReducedMotion } from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type TweaksIconSize = "xs" | "sm" | "md" | "lg" | "xl"

const SIZE_CLASSES: Record<TweaksIconSize, string> = {
  xs: "size-6",
  sm: "size-8",
  md: "size-12",
  lg: "size-16",
  xl: "size-24",
}

// Canonical jigsaw tab along an edge of length 40, bulging outward along -v.
// Waist u in [16.7..23.3], bulb u in [15.0..25.0], depth 8.6.
// Keeps all puzzle knobs clear of the mascot eyes while sitting inside the head silhouette.
type TabSegment =
  | { type: "L"; to: [number, number] }
  | {
      type: "C"
      c1: [number, number]
      c2: [number, number]
      to: [number, number]
    }

const TAB_SEGMENTS: TabSegment[] = [
  { type: "L", to: [12.2, 0] },
  { type: "C", c1: [14.8, 0], c2: [17.0, -0.6], to: [16.7, -1.9] },
  { type: "C", c1: [16.3, -3.5], c2: [15.0, -3.9], to: [15.0, -5.5] },
  { type: "C", c1: [15.0, -7.4], c2: [17.1, -8.6], to: [20.0, -8.6] },
  { type: "C", c1: [22.9, -8.6], c2: [25.0, -7.4], to: [25.0, -5.5] },
  { type: "C", c1: [25.0, -3.9], c2: [23.7, -3.5], to: [23.3, -1.9] },
  { type: "C", c1: [23.0, -0.6], c2: [25.2, 0], to: [27.8, 0] },
  { type: "L", to: [40, 0] },
]

function transformTabPoint(
  [u, v]: [number, number],
  ax: number,
  ay: number,
  bx: number,
  by: number
): [number, number] {
  const dx = bx - ax
  const dy = by - ay
  const len = Math.hypot(dx, dy)
  const tx = dx / len
  const ty = dy / len
  // Outward clockwise normal in screen coordinates
  const nx = ty
  const ny = -tx
  const scale = len / 40
  const x = ax + u * scale * tx + -v * scale * nx
  const y = ay + u * scale * ty + -v * scale * ny
  return [Number(x.toFixed(2)), Number(y.toFixed(2))]
}

function buildPuzzleEdge(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  reverse = false
): string {
  let cursor: [number, number] = [0, 0]
  const segments = TAB_SEGMENTS.map((seg) => {
    const withFrom = { ...seg, from: cursor }
    cursor = seg.to
    return withFrom
  })

  if (!reverse) {
    return segments
      .map((seg) => {
        if (seg.type === "L") {
          const p = transformTabPoint(seg.to, ax, ay, bx, by)
          return `L ${p[0]} ${p[1]}`
        }
        const c1 = transformTabPoint(seg.c1, ax, ay, bx, by)
        const c2 = transformTabPoint(seg.c2, ax, ay, bx, by)
        const p = transformTabPoint(seg.to, ax, ay, bx, by)
        return `C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`
      })
      .join(" ")
  }

  return [...segments]
    .reverse()
    .map((seg) => {
      if (seg.type === "L") {
        const p = transformTabPoint(seg.from, ax, ay, bx, by)
        return `L ${p[0]} ${p[1]}`
      }
      const c1 = transformTabPoint(seg.c2, ax, ay, bx, by)
      const c2 = transformTabPoint(seg.c1, ax, ay, bx, by)
      const p = transformTabPoint(seg.from, ax, ay, bx, by)
      return `C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`
    })
    .join(" ")
}

// 2x2 puzzle grid inside [20..100, 20..100], centered at (60, 60)
const SEAM_TL_TR_FWD = buildPuzzleEdge(60, 20, 60, 60, false)
const SEAM_TL_TR_REV = buildPuzzleEdge(60, 20, 60, 60, true)
const SEAM_TR_BR_FWD = buildPuzzleEdge(100, 60, 60, 60, false)
const SEAM_TR_BR_REV = buildPuzzleEdge(100, 60, 60, 60, true)

// Seamless combined 3-piece L-shape (Top-Left + Bottom-Left + Bottom-Right)
const COMBINED_THREE_PATH = [
  "M 20 34",
  "C 20 23.5 23.5 20 34 20",
  "L 60 20",
  SEAM_TL_TR_FWD,
  SEAM_TR_BR_REV,
  "L 100 86",
  "C 100 96.5 96.5 100 86 100",
  "L 34 100",
  "C 23.5 100 20 96.5 20 86",
  "Z",
].join(" ")

// Incoming 4th Top-Right puzzle piece
const FOURTH_PIECE_PATH = [
  "M 60 20",
  "L 86 20",
  "C 96.5 20 100 23.5 100 34",
  "L 100 60",
  SEAM_TR_BR_FWD,
  SEAM_TL_TR_REV,
  "Z",
].join(" ")

// Complete outer squircle formed when all 4 pieces lock together
const COMPLETE_SQUIRCLE_PATH = [
  "M 20 34",
  "C 20 23.5 23.5 20 34 20",
  "L 86 20",
  "C 96.5 20 100 23.5 100 34",
  "L 100 86",
  "C 100 96.5 96.5 100 86 100",
  "L 34 100",
  "C 23.5 100 20 96.5 20 86",
  "Z",
].join(" ")

// Exposed puzzle cut contour while 4th piece is detached (keeps cutout mascot bounded cleanly)
const EXPOSED_SEAM_PATH = `M 60 20 ${SEAM_TL_TR_FWD} ${SEAM_TR_BR_REV}`

// Mascot squircle scaled 2.15x and centered at (60, 60): spans [29.9..90.1]
const MASCOT_BODY_PATH =
  "M 60 29.9 C 82.58 29.9 90.1 37.43 90.1 60 C 90.1 82.58 82.58 90.1 60 90.1 C 37.43 90.1 29.9 82.58 29.9 60 C 29.9 37.43 37.43 29.9 60 29.9 Z"

const LEFT_EYE = {
  x: 46.67,
  y: 50.54,
  width: 8.6,
  height: 18.92,
  rx: 4.3,
  cx: 50.97,
  cy: 60,
}

const RIGHT_EYE = {
  x: 63.87,
  y: 50.54,
  width: 8.6,
  height: 18.92,
  rx: 4.3,
  cx: 68.17,
  cy: 60,
}

const DETACHED_POSE = { x: 9.5, y: -9.5, rotate: 4 }
const LOCKED_POSE = { x: 0, y: 0, rotate: 0 }

interface TrackableControl {
  stop: () => void
  then: (onResolve: () => void, onReject?: () => void) => void
}

export interface TweaksIconProps {
  /** Proportional size preset (default "lg"). */
  size?: TweaksIconSize
  /** Plays the continuous snap-in and mascot wink animation loop (default true). */
  animated?: boolean
  /**
   * Controls resting state when `animated` is false:
   * - `false` (default): 3 seamless combined pieces with the 4th poised coming close
   * - `true`: complete solid squircle with the assembled mascot inside
   */
  assembled?: boolean
  /** Enables hover-to-snap and click-to-tweak interaction (default true). */
  interactive?: boolean
  /** Highlights the 4th incoming "tweak" piece with the `--color-accent` token (default false). */
  accent?: boolean
  /** Enables subtle Web Audio tactile click & hover cues (default true). */
  sound?: boolean
  /** Accessible aria-label when rendered as a standalone mark. */
  label?: string
  className?: string
  onClick?: () => void
}

export function TweaksIcon({
  size = "lg",
  animated = true,
  assembled = false,
  interactive = true,
  accent = false,
  sound = true,
  label,
  className,
  onClick,
}: TweaksIconProps) {
  const uid = useId().replace(/:/g, "")
  const baseClipId = `tweak-icon-base-${uid}`
  const fourthClipId = `tweak-icon-fourth-${uid}`

  const [scope, animate] = useAnimate()
  const prefersReducedMotion = useReducedMotion() ?? false
  const [hovered, setHovered] = useState(false)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Animated loop & interactive hover choreography
  useEffect(() => {
    if (!scope.current) return

    const instantSet = (locked: boolean) => {
      const target = locked ? LOCKED_POSE : DETACHED_POSE
      animate(".tweak-piece-fourth", target, { duration: 0 })
      animate(".tweak-detached-seam", { opacity: locked ? 0 : 1 }, { duration: 0 })
      animate(".tweak-locked-complete", { opacity: locked ? 1 : 0 }, { duration: 0 })
      animate(".tweak-icon-stage", { scale: 1 }, { duration: 0 })
      animate(".tweak-mascot-eye", { scaleY: 1, scaleX: 1 }, { duration: 0 })
    }

    if (prefersReducedMotion) {
      instantSet(assembled || (interactive && hovered))
      return
    }

    if (!animated) {
      const locked = assembled || (interactive && hovered)
      const target = locked ? LOCKED_POSE : DETACHED_POSE
      animate(".tweak-piece-fourth", target, springs.bouncy)
      animate(
        ".tweak-detached-seam",
        { opacity: locked ? 0 : 1 },
        { duration: 0.14, ease: "easeOut" }
      )
      animate(
        ".tweak-locked-complete",
        { opacity: locked ? 1 : 0 },
        { duration: 0.14, ease: "easeOut" }
      )
      animate(".tweak-mascot-eye", { scaleY: 1, scaleX: 1 }, { duration: 0.14 })
      return
    }

    let active = true
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const runningControls = new Set<TrackableControl>()

    const track = <T extends TrackableControl>(control: T): T => {
      runningControls.add(control)
      const cleanup = () => {
        runningControls.delete(control)
      }
      control.then(cleanup, cleanup)
      return control
    }

    const stopAll = () => {
      for (const control of runningControls) {
        control.stop()
      }
      runningControls.clear()
    }

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = setTimeout(() => {
          timers.delete(id)
          resolve()
        }, ms)
        timers.add(id)
      })

    const snapIn = async (withBounce = true) => {
      if (!active) return
      await track(
        animate(".tweak-piece-fourth", LOCKED_POSE, {
          type: "spring",
          stiffness: 380,
          damping: 20,
          mass: 0.85,
        })
      )
      if (!active) return
      await Promise.all([
        track(
          animate(
            ".tweak-detached-seam",
            { opacity: 0 },
            { duration: 0.1, ease: "easeOut" }
          )
        ),
        track(
          animate(
            ".tweak-locked-complete",
            { opacity: 1 },
            { duration: 0.1, ease: "easeOut" }
          )
        ),
        withBounce
          ? track(
              animate(
                ".tweak-icon-stage",
                { scale: [1, 0.965, 1.018, 1] },
                { duration: 0.28, times: [0, 0.3, 0.72, 1], ease: "easeOut" }
              )
            )
          : Promise.resolve(),
      ])
    }

    const winkRightEye = async () => {
      if (!active || document.hidden) return
      await track(
        animate(
          ".tweak-mascot-eye-right",
          { scaleX: [1, 1.32, 1.32, 1], scaleY: [1, 0.12, 0.12, 1] },
          {
            duration: 0.42,
            times: [0, 0.3, 0.62, 1],
            ease: "easeInOut",
          }
        )
      )
    }

    const blinkBoth = async () => {
      if (!active || document.hidden) return
      await track(
        animate(
          ".tweak-mascot-eye",
          { scaleY: [1, 0.1, 1] },
          {
            duration: 0.22,
            times: [0, 0.45, 1],
            ease: ["easeIn", "easeOut"],
          }
        )
      )
    }

    if (interactive && hovered) {
      const holdHovered = async () => {
        await snapIn(true)
        await wait(120)
        if (!active) return
        await winkRightEye()
        while (active) {
          await wait(3200)
          if (!active) return
          await blinkBoth()
        }
      }
      void holdHovered()

      return () => {
        active = false
        for (const id of timers) clearTimeout(id)
        timers.clear()
        stopAll()
      }
    }

    const liftOut = async () => {
      if (!active) return
      await Promise.all([
        track(
          animate(
            ".tweak-locked-complete",
            { opacity: 0 },
            { duration: 0.08, ease: "easeOut" }
          )
        ),
        track(
          animate(
            ".tweak-detached-seam",
            { opacity: 1 },
            { duration: 0.08, ease: "easeOut" }
          )
        ),
        track(
          animate(".tweak-piece-fourth", DETACHED_POSE, {
            duration: 0.44,
            ease: [0.22, 1, 0.36, 1],
          })
        ),
      ])
    }

    const runLoop = async () => {
      instantSet(false)
      await wait(700)

      while (active) {
        if (document.hidden) {
          await wait(300)
          continue
        }

        // Gentle hover anticipation before snapping in
        await track(
          animate(
            ".tweak-piece-fourth",
            { x: 11, y: -11, rotate: 5 },
            { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
          )
        )
        if (!active) return

        await snapIn(true)
        if (!active) return

        await wait(180)
        if (!active) return
        await winkRightEye()

        await wait(1450)
        if (!active) return

        await liftOut()
        await wait(1200)
      }
    }

    void runLoop()

    return () => {
      active = false
      for (const id of timers) clearTimeout(id)
      timers.clear()
      stopAll()
    }
  }, [animated, animate, assembled, hovered, interactive, prefersReducedMotion, scope])

  const handleClick = () => {
    if (interactive && sound) {
      playClickSound(0.18, 1.08)
    }
    if (!prefersReducedMotion && interactive && scope.current) {
      void animate(
        ".tweak-icon-stage",
        { scale: [1, 0.93, 1.03, 1] },
        { duration: 0.32, times: [0, 0.25, 0.68, 1], ease: "easeOut" }
      )
      void animate(
        ".tweak-mascot-eye-right",
        { scaleX: [1, 1.32, 1.32, 1], scaleY: [1, 0.12, 0.12, 1] },
        { duration: 0.4, times: [0, 0.3, 0.62, 1], ease: "easeInOut" }
      )
    }
    onClick?.()
  }

  const initiallyLocked = !animated && assembled
  const initialFourth = initiallyLocked ? LOCKED_POSE : DETACHED_POSE
  const pieceFill = "var(--color-fg)"
  const fourthFill = accent ? "var(--color-accent)" : "var(--color-fg)"

  return (
    <span
      ref={scope}
      role={label ? "img" : undefined}
      aria-label={label}
      onPointerEnter={(e) => {
        if (!interactive) return
        if (e.pointerType === "mouse") {
          setHovered(true)
          if (sound) playHoverSound(0.08, 1.15)
        }
      }}
      onPointerLeave={() => {
        if (!interactive) return
        setHovered(false)
      }}
      onClick={interactive || onClick ? handleClick : undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center select-none motion-reduce:transition-none",
        interactive && "cursor-pointer",
        SIZE_CLASSES[size],
        className
      )}
    >
      <svg
        viewBox="0 0 120 120"
        shapeRendering="geometricPrecision"
        className="tweak-icon-stage pointer-events-none size-full overflow-visible"
        style={{
          transformBox: "view-box",
          transformOrigin: "60px 60px",
        }}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={baseClipId}>
            <path d={COMBINED_THREE_PATH} />
          </clipPath>
          <clipPath id={fourthClipId}>
            <path d={FOURTH_PIECE_PATH} />
          </clipPath>
        </defs>

        {/* Seamless filled L-shape (3 combined pieces with zero internal boundaries) */}
        <g>
          <path d={COMBINED_THREE_PATH} fill={pieceFill} />

          <g clipPath={`url(#${baseClipId})`}>
            <path d={MASCOT_BODY_PATH} fill="var(--color-bg)" />

            <rect
              className="tweak-mascot-eye tweak-mascot-eye-left"
              x={LEFT_EYE.x}
              y={LEFT_EYE.y}
              width={LEFT_EYE.width}
              height={LEFT_EYE.height}
              rx={LEFT_EYE.rx}
              fill={pieceFill}
              style={{
                transformBox: "view-box",
                transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px`,
              }}
            />

            <rect
              className="tweak-mascot-eye tweak-mascot-eye-right"
              x={RIGHT_EYE.x}
              y={RIGHT_EYE.y}
              width={RIGHT_EYE.width}
              height={RIGHT_EYE.height}
              rx={RIGHT_EYE.rx}
              fill={pieceFill}
              style={{
                transformBox: "view-box",
                transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px`,
              }}
            />

            {/* Caps the cutout mascot cleanly along the puzzle edge while detached */}
            <motion.path
              className="tweak-detached-seam"
              d={EXPOSED_SEAM_PATH}
              fill="none"
              stroke={pieceFill}
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ opacity: initiallyLocked ? 0 : 1 }}
            />
          </g>
        </g>

        {/* Incoming 4th Top-Right puzzle piece */}
        <motion.g
          className="tweak-piece-fourth"
          initial={initialFourth}
          style={{
            transformBox: "view-box",
            transformOrigin: "80px 40px",
          }}
        >
          <path d={FOURTH_PIECE_PATH} fill={fourthFill} />

          <g clipPath={`url(#${fourthClipId})`}>
            <path d={MASCOT_BODY_PATH} fill="var(--color-bg)" />

            <rect
              className="tweak-mascot-eye tweak-mascot-eye-right"
              x={RIGHT_EYE.x}
              y={RIGHT_EYE.y}
              width={RIGHT_EYE.width}
              height={RIGHT_EYE.height}
              rx={RIGHT_EYE.rx}
              fill={fourthFill}
              style={{
                transformBox: "view-box",
                transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px`,
              }}
            />

            <motion.path
              className="tweak-detached-seam"
              d={EXPOSED_SEAM_PATH}
              fill="none"
              stroke={fourthFill}
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ opacity: initiallyLocked ? 0 : 1 }}
            />
          </g>
        </motion.g>

        {/* Unified seamless squircle + mascot rendered once all 4 pieces lock */}
        <motion.g
          className="tweak-locked-complete"
          initial={{ opacity: initiallyLocked ? 1 : 0 }}
        >
          {!accent && <path d={COMPLETE_SQUIRCLE_PATH} fill={pieceFill} />}
          <path d={MASCOT_BODY_PATH} fill="var(--color-bg)" />
          <rect
            className="tweak-mascot-eye tweak-mascot-eye-left"
            x={LEFT_EYE.x}
            y={LEFT_EYE.y}
            width={LEFT_EYE.width}
            height={LEFT_EYE.height}
            rx={LEFT_EYE.rx}
            fill={pieceFill}
            style={{
              transformBox: "view-box",
              transformOrigin: `${LEFT_EYE.cx}px ${LEFT_EYE.cy}px`,
            }}
          />
          <rect
            className="tweak-mascot-eye tweak-mascot-eye-right"
            x={RIGHT_EYE.x}
            y={RIGHT_EYE.y}
            width={RIGHT_EYE.width}
            height={RIGHT_EYE.height}
            rx={RIGHT_EYE.rx}
            fill={pieceFill}
            style={{
              transformBox: "view-box",
              transformOrigin: `${RIGHT_EYE.cx}px ${RIGHT_EYE.cy}px`,
            }}
          />
        </motion.g>
      </svg>
    </span>
  )
}
