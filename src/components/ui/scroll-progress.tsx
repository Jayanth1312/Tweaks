import * as React from "react"
import {
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "motion/react"
import {
  Progress,
  type ProgressGlow,
  type ProgressSize,
  type ProgressVariant,
} from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export interface ScrollProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Scrollable element ref to track. Defaults to window/document scroll when omitted. */
  target?: React.RefObject<HTMLElement | null>
  /** Visual style forwarded to Progress (default 'comet'). */
  variant?: ProgressVariant
  /** Color and wake glow model forwarded to Progress (default 'accent'). */
  glow?: ProgressGlow
  /** Track height forwarded to Progress (default 'sm'). */
  size?: ProgressSize
  /** Pin the bar along the top edge of the viewport (default true). */
  fixed?: boolean
  /** Accessible label for the progress bar (default 'Scroll progress'). */
  label?: string
  /** Show the live percentage readout next to the label (default false). */
  showPercentage?: boolean
  /** Render the label text visibly above the bar when true (default false). */
  showLabel?: boolean
}

function clamp(n: number, lo: number, hi: number) {
  return Math.min(Math.max(n, lo), hi)
}

export const ScrollProgress = React.forwardRef<
  HTMLDivElement,
  ScrollProgressProps
>(function ScrollProgress(
  {
    target,
    variant = "comet",
    glow = "accent",
    size = "sm",
    fixed = true,
    label,
    showPercentage = false,
    showLabel = false,
    className,
    ...props
  },
  forwardedRef
) {
  const reduceMotion = useReducedMotion() ?? false
  const rawProgress = useMotionValue(0)
  const smoothProgress = useSpring(rawProgress, {
    stiffness: reduceMotion ? 1000 : 360,
    damping: reduceMotion ? 100 : 34,
    mass: 0.4,
  })

  const [percent, setPercent] = React.useState(0)

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const nextPct = clamp(latest * 100, 0, 100)
    setPercent(nextPct)
  })

  React.useEffect(() => {
    const el = target?.current ?? null

    const readScroll = () => {
      if (el) {
        const max = el.scrollHeight - el.clientHeight
        const ratio = max > 0 ? clamp(el.scrollTop / max, 0, 1) : 0
        rawProgress.set(ratio)
      } else {
        const doc = document.documentElement
        const max = doc.scrollHeight - window.innerHeight
        const ratio = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0
        rawProgress.set(ratio)
      }
    }

    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        readScroll()
      })
    }

    readScroll()
    const scrollHost: HTMLElement | Window = el ?? window
    scrollHost.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })

    let ro: ResizeObserver | null = null
    if (el && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onScroll)
      ro.observe(el)
    }

    return () => {
      scrollHost.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      ro?.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [target, rawProgress])

  return (
    <div
      ref={forwardedRef}
      data-scroll-progress
      className={cn(
        fixed
          ? "pointer-events-none fixed top-0 right-0 left-0 z-50"
          : "relative w-full",
        className
      )}
      {...props}
    >
      <Progress
        value={percent}
        variant={variant}
        glow={glow}
        size={size}
        smooth={false}
        label={showLabel ? label : undefined}
        showValue={showPercentage}
        aria-label={label ?? "Scroll progress"}
      />
    </div>
  )
})

export default ScrollProgress
