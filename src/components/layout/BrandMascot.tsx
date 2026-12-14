import { useEffect, useId, useRef, useState } from "react"
import { useAnimate, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

interface BrandMascotProps {
  className?: string
  hovered?: boolean
}

const FLOW_EASE = [0.45, 0, 0.55, 1] as const
const HOVER_EASE = [0.22, 1, 0.36, 1] as const

const HEAD_PATH =
  "M 8 0 H 24 C 29.5 0, 32 2.5, 32 8 V 18 C 32 23.5, 29.5 26, 24 26 H 8 C 2.5 26, 0 23.5, 0 18 V 8 C 0 2.5, 2.5 0, 8 0 Z"

const GRIP_OFFSET = 2.4
const GRIP_SIZE = 3.2
const GRIP_X = -GRIP_OFFSET
const GRIP_Y = -GRIP_OFFSET
const GRIP_W = 32 + GRIP_OFFSET * 2
const GRIP_H = 26 + GRIP_OFFSET * 2
const GRIP_CORNERS: [number, number][] = [
  [GRIP_X, GRIP_Y],
  [GRIP_X + GRIP_W, GRIP_Y],
  [GRIP_X, GRIP_Y + GRIP_H],
  [GRIP_X + GRIP_W, GRIP_Y + GRIP_H],
]

const EYE_CONFIGS = [
  { x: 9.2, className: "mascot-eye-left" },
  { x: 18.8, className: "mascot-eye-right" },
] as const

interface TrackableControl {
  stop: () => void
  then: (onResolve: () => void, onReject?: () => void) => void
}

export function BrandMascot({ className, hovered = false }: BrandMascotProps) {
  const [scope, animate] = useAnimate()
  const prefersReducedMotion = useReducedMotion() ?? false
  const didHoverOnceRef = useRef(false)
  const [selfHovered, setSelfHovered] = useState(false)
  const hatchId = `mascot-hatch-${useId().replace(/:/g, "")}`
  const isHovered = hovered || selfHovered

  useEffect(() => {
    if (prefersReducedMotion) return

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

    if (isHovered) {
      didHoverOnceRef.current = true
      void Promise.all([
        track(
          animate(
            ".mascot-head",
            { x: 0, y: -0.8, rotate: 0, scale: 1.06 },
            { duration: 0.22, ease: HOVER_EASE }
          )
        ),
        track(
          animate(
            ".mascot-eyes",
            { x: 0, y: -0.5, rotate: 0 },
            { duration: 0.22, ease: HOVER_EASE }
          )
        ),
        track(
          animate(
            ".mascot-eye",
            { scaleX: 1, scaleY: 1 },
            { duration: 0.16, ease: "easeOut" }
          )
        ),
      ])

      return () => {
        active = false
        for (const id of timers) clearTimeout(id)
        timers.clear()
        stopAll()
      }
    }

    const resetPose = () => {
      stopAll()
      animate(
        ".mascot-head",
        { x: 0, y: 0, rotate: 0, scale: 1 },
        { duration: 0.2, ease: FLOW_EASE }
      )
      animate(
        ".mascot-eyes",
        { x: 0, y: 0, rotate: 0 },
        { duration: 0.2, ease: FLOW_EASE }
      )
      animate(
        ".mascot-eye",
        { scaleX: 1, scaleY: 1 },
        { duration: 0.14, ease: "easeOut" }
      )
    }

    const blink = async () => {
      if (!active || document.hidden) return
      await track(
        animate(
          ".mascot-eye",
          { scaleY: [1, 0.08, 1] },
          {
            duration: 0.22,
            times: [0, 0.42, 1],
            ease: ["easeIn", "easeOut"],
          }
        )
      )
    }

    const wink = async () => {
      if (!active || document.hidden) return
      await Promise.all([
        track(
          animate(
            ".mascot-head",
            { rotate: [0, 7, 7, 0], y: [0, 0.3, 0.3, 0] },
            {
              duration: 0.48,
              times: [0, 0.32, 0.62, 1],
              ease: "easeInOut",
            }
          )
        ),
        track(
          animate(
            ".mascot-eye-right",
            { scaleX: [1, 1.85, 1.85, 1], scaleY: [1, 0.2, 0.2, 1] },
            {
              duration: 0.48,
              times: [0, 0.32, 0.62, 1],
              ease: "easeInOut",
            }
          )
        ),
      ])
    }

    const moveTo = async (
      head: { x: number; y: number; rotate: number; scale?: number },
      eyes: { x: number; y: number; rotate?: number },
      eyeScale?: { scaleX: number; scaleY: number },
      duration = 0.44
    ) => {
      if (!active || document.hidden) return
      const tasks: TrackableControl[] = [
        track(
          animate(".mascot-head", head, {
            duration,
            ease: FLOW_EASE,
          })
        ),
        track(
          animate(".mascot-eyes", eyes, {
            duration,
            ease: FLOW_EASE,
          })
        ),
      ]
      if (eyeScale) {
        tasks.push(
          track(
            animate(".mascot-eye", eyeScale, {
              duration,
              ease: FLOW_EASE,
            })
          )
        )
      }
      await Promise.all(tasks)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        resetPose()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    const runIdleLoop = async () => {
      if (didHoverOnceRef.current) {
        await Promise.all([
          track(
            animate(
              ".mascot-head",
              { x: 0, y: 0, rotate: 0, scale: 1 },
              { duration: 0.24, ease: FLOW_EASE }
            )
          ),
          track(
            animate(
              ".mascot-eyes",
              { x: 0, y: 0, rotate: 0 },
              { duration: 0.24, ease: FLOW_EASE }
            )
          ),
          track(
            animate(
              ".mascot-eye",
              { scaleX: 1, scaleY: 1 },
              { duration: 0.16, ease: "easeOut" }
            )
          ),
        ])
      }

      await wait(900)

      while (active) {
        if (document.hidden) {
          await wait(300)
          continue
        }

        // Subtle blink before looking around
        await blink()
        await wait(340)
        if (!active) return

        // 1. Surprised peek toward South-East with enlarged angled eyes
        await moveTo(
          { x: 2.0, y: 1.2, rotate: -4 },
          { x: 2.2, y: 2.6, rotate: -6 },
          { scaleX: 1.12, scaleY: 1.32 },
          0.44
        )
        await wait(480)
        if (!active) return

        // 2. Smoothly glide up to North-East, eyes easing back to normal size
        await moveTo(
          { x: 2.0, y: -1.2, rotate: 6 },
          { x: 2.4, y: -2.4, rotate: 0 },
          { scaleX: 1, scaleY: 1 },
          0.48
        )
        await wait(440)
        if (!active) return

        // 3. Smoothly return to center (idle) and finish with a wink
        await moveTo(
          { x: 0, y: 0, rotate: 0 },
          { x: 0, y: 0, rotate: 0 },
          undefined,
          0.42
        )
        await wait(180)
        if (!active) return
        await wink()
        await wait(2400)
      }
    }

    void runIdleLoop()

    return () => {
      active = false
      for (const id of timers) clearTimeout(id)
      timers.clear()
      stopAll()
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [animate, isHovered, prefersReducedMotion])

  const morphTransition =
    "transition-opacity duration-(--motion-dur-slow) ease-(--motion-ease-in-out) motion-reduce:transition-none"
  const fadeOutOnHover =
    "group-hover:opacity-0 group-focus-visible:opacity-0 group-data-[hovered=true]/mascot:opacity-0 group-data-[hovered=true]/mascot:duration-(--motion-dur-showcase)"
  const fadeInOnHover =
    "group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[hovered=true]/mascot:opacity-100 group-data-[hovered=true]/mascot:duration-(--motion-dur-showcase)"

  return (
    <span
      ref={scope}
      data-hovered={isHovered ? "true" : "false"}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setSelfHovered(true)
        }
      }}
      onPointerLeave={() => setSelfHovered(false)}
      className={cn(
        "group/mascot relative inline-flex size-8 items-center justify-center text-foreground transition-transform duration-(--motion-dur-fast) ease-(--motion-ease-out) group-active:scale-95 motion-reduce:transition-none motion-reduce:group-active:scale-100",
        className
      )}
    >
      <span className="mascot-head relative flex h-[18px] w-[20px] shrink-0 items-center justify-center will-change-transform">
        <svg
          viewBox="0 0 32 26"
          shapeRendering="geometricPrecision"
          className="tweak-blueprint pointer-events-none size-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id={hatchId}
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
                strokeWidth="0.7"
                opacity="0.36"
              />
            </pattern>
          </defs>

          {/* Blueprint drafting layers (fade out smoothly on hover) */}
          <g className={cn(morphTransition, "opacity-100", fadeOutOnHover)}>
            <path
              d={HEAD_PATH}
              fill={`url(#${hatchId})`}
              className="bp-fade-in"
            />
            <g className="bp-fade-in">
              <rect
                x={GRIP_X}
                y={GRIP_Y}
                width={GRIP_W}
                height={GRIP_H}
                fill="none"
                stroke="var(--color-inspect)"
                strokeWidth={0.9}
                opacity={0.55}
              />
              {GRIP_CORNERS.map(([cx, cy]) => (
                <rect
                  key={`${cx}-${cy}`}
                  x={cx - GRIP_SIZE / 2}
                  y={cy - GRIP_SIZE / 2}
                  width={GRIP_SIZE}
                  height={GRIP_SIZE}
                  fill="var(--color-bg)"
                  stroke="var(--color-inspect)"
                  strokeWidth={1.05}
                  opacity={0.9}
                />
              ))}
            </g>
          </g>

          {/* Solid rendered fill (morphs in on hover) */}
          <path
            d={HEAD_PATH}
            fill="currentColor"
            className={cn(morphTransition, "opacity-0", fadeInOnHover)}
          />

          {/* Symmetric vector eyes: outlined in sketch mode, solid cutout on hover */}
          <g
            className="mascot-eyes"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            {EYE_CONFIGS.map((eye) => (
              <g
                key={eye.x}
                className={cn("mascot-eye", eye.className)}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <rect
                  x={eye.x}
                  y="7"
                  width="4"
                  height="8.8"
                  rx="2"
                  className="fill-background"
                />
                <rect
                  x={eye.x}
                  y="7"
                  width="4"
                  height="8.8"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={0.9}
                  strokeOpacity={0.85}
                  vectorEffect="non-scaling-stroke"
                  className={cn(morphTransition, "opacity-100", fadeOutOnHover)}
                />
              </g>
            ))}
          </g>
        </svg>
      </span>
    </span>
  )
}
