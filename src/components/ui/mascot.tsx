import * as React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { cn } from "@/lib/utils"

const FLOW_EASE = [0.45, 0, 0.55, 1] as const

const GAZE_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 22,
  mass: 0.72,
} as const

const EXPRESSION_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 19,
  mass: 0.76,
} as const

const HEAD_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 20,
  mass: 0.78,
} as const

export type MascotShape =
  | "circle"
  | "pebble"
  | "squircle"
  | "capsule"
  | "triangle"
  | "hexagon"
  | "cloud"
  | "droplet"

interface ShapeSpec {
  path: string
  eyeY: number
  eyeHeight: number
  eyeGap: number
}

export const MASCOT_SHAPE_SPECS: Record<MascotShape, ShapeSpec> = {
  circle: {
    path: "M 20 4.5 C 28.56 4.5 35.5 11.44 35.5 20 C 35.5 28.56 28.56 35.5 20 35.5 C 11.44 35.5 4.5 28.56 4.5 20 C 4.5 11.44 11.44 4.5 20 4.5 Z",
    eyeY: 15.6,
    eyeHeight: 8.8,
    eyeGap: 4.4,
  },
  pebble: {
    path: "M 21 6.5 C 30.5 6.5 36.5 12 36 20.5 C 35.5 29.5 28.5 34.5 18.5 34 C 9.5 33.5 4.5 27.5 4.5 20 C 4.5 11.5 12 6.5 21 6.5 Z",
    eyeY: 15.8,
    eyeHeight: 8.6,
    eyeGap: 4.4,
  },
  squircle: {
    path: "M 20 6 C 30.5 6 34 9.5 34 20 C 34 30.5 30.5 34 20 34 C 9.5 34 6 30.5 6 20 C 6 9.5 9.5 6 20 6 Z",
    eyeY: 15.6,
    eyeHeight: 8.8,
    eyeGap: 4.4,
  },
  capsule: {
    path: "M 14.5 9.5 H 25.5 C 31.3 9.5 36 14.2 36 20 C 36 25.8 31.3 30.5 25.5 30.5 H 14.5 C 8.7 30.5 4 25.8 4 20 C 4 14.2 8.7 9.5 14.5 9.5 Z",
    eyeY: 15.8,
    eyeHeight: 8.4,
    eyeGap: 4.4,
  },
  triangle: {
    path: "M 17.2 8.8 C 19 5.5 21 5.5 22.8 8.8 L 33.8 27.8 C 35.8 31.2 34.4 33.5 30.5 33.5 H 9.5 C 5.6 33.5 4.2 31.2 6.2 27.8 Z",
    eyeY: 19.2,
    eyeHeight: 8.0,
    eyeGap: 3.8,
  },
  hexagon: {
    path: "M 14.5 6.5 H 25.5 Q 28 6.5 29.3 8.7 L 34.7 17.8 Q 36 20 34.7 22.2 L 29.3 31.3 Q 28 33.5 25.5 33.5 H 14.5 Q 12 33.5 10.7 31.3 L 5.3 22.2 Q 4 20 5.3 17.8 L 10.7 8.7 Q 12 6.5 14.5 6.5 Z",
    eyeY: 15.6,
    eyeHeight: 8.6,
    eyeGap: 4.4,
  },
  cloud: {
    path: "M 11.5 32 C 6.8 32 4 28.8 4 24.5 C 4 21 6.3 18.3 9.4 17.5 C 9.2 12 13.6 7.8 19.2 7.8 C 23.6 7.8 27.3 10.4 28.7 14.2 C 32.8 14.5 36 17.8 36 22.2 C 36 27.8 31.8 32 26.2 32 Z",
    eyeY: 16.8,
    eyeHeight: 8.4,
    eyeGap: 4.2,
  },
  droplet: {
    path: "M 18.8 5.6 C 19.5 4.6 20.5 4.6 21.2 5.6 C 24.5 10.2 31.5 17.8 31.5 24.5 C 31.5 30.85 26.35 35.8 20 35.8 C 13.65 35.8 8.5 30.85 8.5 24.5 C 8.5 17.8 15.5 10.2 18.8 5.6 Z",
    eyeY: 19.4,
    eyeHeight: 8.0,
    eyeGap: 3.6,
  },
}

const SIZE_CLASSES = {
  sm: "size-8",
  md: "size-12",
  lg: "size-16",
  xl: "size-20",
} as const

interface TrackableControl {
  stop: () => void
  then: (onResolve: () => void, onReject?: () => void) => void
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function isLightHex(color?: string): boolean {
  if (!color || !color.startsWith("#") || color.length !== 7) return false
  const r = Number.parseInt(color.slice(1, 3), 16)
  const g = Number.parseInt(color.slice(3, 5), 16)
  const b = Number.parseInt(color.slice(5, 7), 16)
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false
  return 0.299 * r + 0.587 * g + 0.114 * b > 190
}

export interface MascotProps {
  shape?: MascotShape
  size?: keyof typeof SIZE_CLASSES
  color?: string
  hovered?: boolean
  animated?: boolean
  idleDelay?: number
  /**
   * Extra distance in pixels around the mascot bounds where cursor movement
   * tracks gaze and face position. Set to 0 to track only while over the mascot.
   */
  proximity?: number
  /** Optional external container ref used as the cursor-tracking zone. */
  trackingRef?: React.RefObject<HTMLElement | null>
  /** Enable cursor-following gaze and face movement (default true). */
  followCursor?: boolean
  label?: string
  className?: string
}

export function Mascot({
  shape = "squircle",
  size = "lg",
  color,
  hovered = false,
  animated = true,
  idleDelay = 700,
  proximity = 144,
  trackingRef,
  followCursor = true,
  label,
  className,
}: MascotProps) {
  const [scope, animate] = useAnimate()
  const prefersReducedMotion = useReducedMotion() ?? false
  const didTrackOnceRef = useRef(false)
  const [isCursorActive, setIsCursorActive] = useState(false)
  const [selfHovered, setSelfHovered] = useState(false)
  const isPressedRef = useRef(false)
  const lastGazeRef = useRef({ nx: 0, ny: 0, isOver: false, closeness: 0 })

  const activeCursor = followCursor && !prefersReducedMotion && isCursorActive
  const isTracking = hovered || selfHovered || activeCursor
  const spec = MASCOT_SHAPE_SPECS[shape]
  const bodyFill = color ?? "currentColor"
  const eyeFill = color
    ? isLightHex(color)
      ? "#111113"
      : "#ffffff"
    : "var(--color-bg)"
  const eyeWidth = 4
  const leftEyeX = 20 - spec.eyeGap / 2 - eyeWidth
  const rightEyeX = 20 + spec.eyeGap / 2

  // Raw cursor-tracking motion values
  const rawHeadX = useMotionValue(0)
  const rawHeadY = useMotionValue(0)
  const rawHeadRotate = useMotionValue(0)
  const rawHeadScaleX = useMotionValue(1)
  const rawHeadScaleY = useMotionValue(1)

  const rawEyesX = useMotionValue(0)
  const rawEyesY = useMotionValue(0)
  const rawEyesRotate = useMotionValue(0)

  const rawLeftScaleX = useMotionValue(1)
  const rawLeftScaleY = useMotionValue(1)
  const rawRightScaleX = useMotionValue(1)
  const rawRightScaleY = useMotionValue(1)
  const rawLeftY = useMotionValue(0)
  const rawRightY = useMotionValue(0)

  // Smoothed spring values
  const headX = useSpring(rawHeadX, HEAD_SPRING)
  const headY = useSpring(rawHeadY, HEAD_SPRING)
  const headRotate = useSpring(rawHeadRotate, HEAD_SPRING)
  const headScaleX = useSpring(rawHeadScaleX, EXPRESSION_SPRING)
  const headScaleY = useSpring(rawHeadScaleY, EXPRESSION_SPRING)

  const eyesX = useSpring(rawEyesX, GAZE_SPRING)
  const eyesY = useSpring(rawEyesY, GAZE_SPRING)
  const eyesRotate = useSpring(rawEyesRotate, EXPRESSION_SPRING)

  const leftScaleX = useSpring(rawLeftScaleX, EXPRESSION_SPRING)
  const leftScaleY = useSpring(rawLeftScaleY, EXPRESSION_SPRING)
  const rightScaleX = useSpring(rawRightScaleX, EXPRESSION_SPRING)
  const rightScaleY = useSpring(rawRightScaleY, EXPRESSION_SPRING)
  const leftY = useSpring(rawLeftY, EXPRESSION_SPRING)
  const rightY = useSpring(rawRightY, EXPRESSION_SPRING)

  const applyExpression = useCallback(
    (
      nx: number,
      ny: number,
      isOver: boolean,
      closeness: number,
      rectW: number
    ) => {
      // Head follows toward the cursor with gentle tilt (without expanding size)
      const headTravel = Math.max(2.4, rectW * 0.065)
      const liftY = isOver ? -1.4 : -closeness * 0.7
      rawHeadX.set(nx * headTravel)
      rawHeadY.set(ny * (headTravel * 0.85) + liftY)
      rawHeadRotate.set(nx * 6.5 - nx * ny * 3.5)

      if (!isPressedRef.current) {
        rawHeadScaleX.set(1)
        rawHeadScaleY.set(1)
        rawLeftScaleX.set(1)
        rawLeftScaleY.set(1)
        rawRightScaleX.set(1)
        rawRightScaleY.set(1)
      }

      // Eyes track cursor position inside the 40x40 SVG viewBox without scaling
      rawEyesX.set(nx * 2.8)
      rawEyesY.set(ny < 0 ? ny * 2.5 : ny * 2.6)
      rawEyesRotate.set(nx * ny * -5.5 - nx * 2.2)

      rawLeftY.set(0)
      rawRightY.set(0)
    },
    [
      rawEyesRotate,
      rawEyesX,
      rawEyesY,
      rawHeadRotate,
      rawHeadScaleX,
      rawHeadScaleY,
      rawHeadX,
      rawHeadY,
      rawLeftScaleX,
      rawLeftScaleY,
      rawLeftY,
      rawRightScaleX,
      rawRightScaleY,
      rawRightY,
    ]
  )

  const resetTrackingPose = useCallback(() => {
    lastGazeRef.current = { nx: 0, ny: 0, isOver: false, closeness: 0 }
    rawHeadX.set(0)
    rawHeadY.set(0)
    rawHeadRotate.set(0)
    rawHeadScaleX.set(1)
    rawHeadScaleY.set(1)
    rawEyesX.set(0)
    rawEyesY.set(0)
    rawEyesRotate.set(0)
    rawLeftScaleX.set(1)
    rawLeftScaleY.set(1)
    rawRightScaleX.set(1)
    rawRightScaleY.set(1)
    rawLeftY.set(0)
    rawRightY.set(0)
  }, [
    rawEyesRotate,
    rawEyesX,
    rawEyesY,
    rawHeadRotate,
    rawHeadScaleX,
    rawHeadScaleY,
    rawHeadX,
    rawHeadY,
    rawLeftScaleX,
    rawLeftScaleY,
    rawLeftY,
    rawRightScaleX,
    rawRightScaleY,
    rawRightY,
  ])

  // Proximity cursor tracking (matches CreditCard pattern)
  useEffect(() => {
    if (prefersReducedMotion || !followCursor) {
      resetTrackingPose()
      return
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const el = scope.current as HTMLElement | null
      if (!el) return

      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const zone = trackingRef?.current?.getBoundingClientRect()
      const left = zone ? zone.left : rect.left - proximity
      const right = zone ? zone.right : rect.right + proximity
      const top = zone ? zone.top : rect.top - proximity
      const bottom = zone ? zone.bottom : rect.bottom + proximity

      const insideZone =
        e.clientX >= left &&
        e.clientX <= right &&
        e.clientY >= top &&
        e.clientY <= bottom

      if (!insideZone) {
        setIsCursorActive((prev) => (prev ? false : prev))
        resetTrackingPose()
        return
      }

      setIsCursorActive((prev) => (prev ? prev : true))

      const isOver =
        e.clientX >= rect.left - 4 &&
        e.clientX <= rect.right + 4 &&
        e.clientY >= rect.top - 4 &&
        e.clientY <= rect.bottom + 4

      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const gazeRadiusX = Math.max(rect.width * 1.2, Math.min(proximity, 128))
      const gazeRadiusY = Math.max(rect.height * 1.2, Math.min(proximity, 128))

      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const nx = clamp(dx / gazeRadiusX, -1, 1)
      const ny = clamp(dy / gazeRadiusY, -1, 1)
      const dist = Math.hypot(dx, dy)
      const closeness = clamp(1 - dist / (gazeRadiusX * 1.5), 0, 1)

      lastGazeRef.current = { nx, ny, isOver, closeness }

      applyExpression(nx, ny, isOver, closeness, rect.width)
    }

    const handleLeave = () => {
      setIsCursorActive(false)
      resetTrackingPose()
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("blur", handleLeave)
    document.addEventListener("mouseleave", handleLeave)

    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("blur", handleLeave)
      document.removeEventListener("mouseleave", handleLeave)
    }
  }, [
    applyExpression,
    followCursor,
    prefersReducedMotion,
    proximity,
    resetTrackingPose,
    scope,
    trackingRef,
  ])

  // External `hovered` pose when not driven by cursor tracking
  useEffect(() => {
    if (prefersReducedMotion) return
    if ((hovered || selfHovered) && !activeCursor) {
      rawHeadY.set(-1.5)
      rawHeadScaleX.set(1)
      rawHeadScaleY.set(1)
      rawEyesY.set(-0.7)
      rawLeftScaleX.set(1)
      rawLeftScaleY.set(1)
      rawRightScaleX.set(1)
      rawRightScaleY.set(1)
    } else if (!isTracking) {
      resetTrackingPose()
    }
  }, [
    activeCursor,
    hovered,
    isTracking,
    prefersReducedMotion,
    rawEyesY,
    rawHeadScaleX,
    rawHeadScaleY,
    rawHeadY,
    rawLeftScaleX,
    rawLeftScaleY,
    rawRightScaleX,
    rawRightScaleY,
    resetTrackingPose,
    selfHovered,
  ])

  // Idle look-around / blink / wink loop (yields smoothly when tracking cursor)
  useEffect(() => {
    if (prefersReducedMotion || !animated) return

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

    if (isTracking) {
      didTrackOnceRef.current = true
      const settleAndBlink = async () => {
        await Promise.all([
          track(
            animate(
              ".mascot-head",
              { x: 0, y: 0, rotate: 0, scale: 1 },
              { duration: 0.2, ease: FLOW_EASE }
            )
          ),
          track(
            animate(
              ".mascot-eyes",
              { x: 0, y: 0, rotate: 0 },
              { duration: 0.2, ease: FLOW_EASE }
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

        while (active) {
          await wait(3600)
          if (!active) return
          await blink()
        }
      }

      void settleAndBlink()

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

    const wink = async () => {
      if (!active || document.hidden) return
      await Promise.all([
        track(
          animate(
            ".mascot-head",
            { rotate: [0, 7, 7, 0], y: [0, 0.4, 0.4, 0] },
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
      if (didTrackOnceRef.current) {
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

      await wait(idleDelay)

      while (active) {
        if (document.hidden) {
          await wait(300)
          continue
        }

        await blink()
        await wait(340)
        if (!active) return

        await moveTo(
          { x: 2.0, y: 1.2, rotate: -4 },
          { x: 2.0, y: 2.2, rotate: -6 },
          { scaleX: 1.1, scaleY: 1.26 },
          0.44
        )
        await wait(480)
        if (!active) return

        await moveTo(
          { x: 2.0, y: -1.2, rotate: 6 },
          { x: 2.2, y: -2.0, rotate: 0 },
          { scaleX: 1, scaleY: 1 },
          0.48
        )
        await wait(440)
        if (!active) return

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
  }, [animated, animate, idleDelay, isTracking, prefersReducedMotion])

  const handlePointerDown = () => {
    if (prefersReducedMotion) return
    isPressedRef.current = true
    rawHeadScaleX.set(1.08)
    rawHeadScaleY.set(0.91)
    rawLeftScaleX.set(1.15)
    rawLeftScaleY.set(0.75)
    rawRightScaleX.set(1.15)
    rawRightScaleY.set(0.75)
  }

  const handlePointerRelease = () => {
    if (!isPressedRef.current) return
    isPressedRef.current = false
    if (prefersReducedMotion) return
    const el = scope.current as HTMLElement | null
    if (activeCursor && el) {
      const g = lastGazeRef.current
      applyExpression(
        g.nx,
        g.ny,
        g.isOver,
        g.closeness,
        el.getBoundingClientRect().width
      )
    } else {
      rawHeadScaleX.set(1)
      rawHeadScaleY.set(1)
      rawLeftScaleX.set(1)
      rawLeftScaleY.set(1)
      rawRightScaleX.set(1)
      rawRightScaleY.set(1)
    }
  }

  const handleClick = () => {
    if (prefersReducedMotion || !animated) return
    void animate(
      ".mascot-eye-right",
      { scaleX: [1, 1.85, 1.85, 1], scaleY: [1, 0.2, 0.2, 1] },
      {
        duration: 0.42,
        times: [0, 0.3, 0.6, 1],
        ease: "easeInOut",
      }
    )
  }

  return (
    <span
      ref={scope}
      role={label ? "img" : undefined}
      aria-label={label}
      data-hovered={isTracking ? "true" : "false"}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setSelfHovered(true)
        }
      }}
      onPointerLeave={() => {
        setSelfHovered(false)
        handlePointerRelease()
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerRelease}
      onPointerCancel={handlePointerRelease}
      onClick={handleClick}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center text-(--color-fg) select-none motion-reduce:transition-none",
        SIZE_CLASSES[size],
        className
      )}
    >
      <motion.span
        style={{
          x: headX,
          y: headY,
          rotate: headRotate,
          scaleX: headScaleX,
          scaleY: headScaleY,
        }}
        className="relative flex size-full items-center justify-center will-change-transform"
      >
        <span className="mascot-head relative flex size-full items-center justify-center will-change-transform">
          <svg
            viewBox="0 0 40 40"
            shapeRendering="geometricPrecision"
            className="pointer-events-none size-full overflow-visible"
            aria-hidden="true"
          >
            <path d={spec.path} fill={bodyFill} />

            <motion.g
              style={{
                x: eyesX,
                y: eyesY,
                rotate: eyesRotate,
                transformBox: "fill-box",
                transformOrigin: "center",
              }}
            >
              <g
                className="mascot-eyes"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <motion.g
                  style={{
                    y: leftY,
                    scaleX: leftScaleX,
                    scaleY: leftScaleY,
                    transformBox: "fill-box",
                    transformOrigin: "center",
                  }}
                >
                  <g
                    className="mascot-eye mascot-eye-left"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                    }}
                  >
                    <rect
                      x={leftEyeX}
                      y={spec.eyeY}
                      width={eyeWidth}
                      height={spec.eyeHeight}
                      rx={eyeWidth / 2}
                      fill={eyeFill}
                    />
                  </g>
                </motion.g>
                <motion.g
                  style={{
                    y: rightY,
                    scaleX: rightScaleX,
                    scaleY: rightScaleY,
                    transformBox: "fill-box",
                    transformOrigin: "center",
                  }}
                >
                  <g
                    className="mascot-eye mascot-eye-right"
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                    }}
                  >
                    <rect
                      x={rightEyeX}
                      y={spec.eyeY}
                      width={eyeWidth}
                      height={spec.eyeHeight}
                      rx={eyeWidth / 2}
                      fill={eyeFill}
                    />
                  </g>
                </motion.g>
              </g>
            </motion.g>
          </svg>
        </span>
      </motion.span>
    </span>
  )
}
