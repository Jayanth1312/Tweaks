import * as React from "react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound, playTickSound } from "@/lib/sound"

export type SliderSize = "sm" | "md" | "lg"

const TRACK_PX: Record<SliderSize, number> = {
  sm: 4,
  md: 6,
  lg: 8,
}

export interface SliderProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "onChange" | "defaultValue"
  > {
  /** Controlled slider value. */
  value?: number
  /** Initial value for uncontrolled usage (default 50). */
  defaultValue?: number
  /** Callback fired when the slider value changes. */
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  size?: SliderSize
  label?: React.ReactNode
  /** Shows a tabular-nums value readout beside the label (default false). */
  showValue?: boolean
  /** Custom formatter for the numeric value readout and aria-valuetext. */
  formatValue?: (value: number) => string
  disabled?: boolean
}

function clamp(n: number, lo: number, hi: number) {
  return Math.min(Math.max(n, lo), hi)
}

function snapToStep(raw: number, min: number, max: number, step: number) {
  const safeStep = step > 0 ? step : 1
  const snapped = Math.round((raw - min) / safeStep) * safeStep + min
  const decimals = (safeStep.toString().split(".")[1] ?? "").length
  const rounded = Number(snapped.toFixed(decimals))
  return clamp(rounded, min, max)
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  function Slider(
    {
      value: controlledValue,
      defaultValue = 50,
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      size = "md",
      label,
      showValue = false,
      formatValue,
      disabled = false,
      className,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      onMouseEnter,
      ...props
    },
    forwardedRef
  ) {
    const labelId = React.useId()
    const reduceMotion = useReducedMotion() ?? false
    const isControlled = controlledValue !== undefined
    const [internalValue, setInternalValue] = React.useState(() =>
      snapToStep(defaultValue, min, max, step)
    )
    const currentValue = clamp(
      isControlled ? controlledValue : internalValue,
      min,
      max
    )

    const baseHeight = TRACK_PX[size]
    const range = max - min > 0 ? max - min : 1
    const targetPercent = ((currentValue - min) / range) * 100

    const trackRef = React.useRef<HTMLDivElement | null>(null)
    const isDraggingRef = React.useRef(false)
    const lastCommittedRef = React.useRef(currentValue)
    const settleAnimRef = React.useRef<ReturnType<typeof animate> | null>(null)
    const bulgeAnimRef = React.useRef<ReturnType<typeof animate> | null>(null)

    const [dragging, setDragging] = React.useState(false)

    const visualPercent = useMotionValue(targetPercent)
    const trackHeight = useMotionValue(baseHeight)

    const stopSettle = React.useCallback(() => {
      settleAnimRef.current?.stop()
      settleAnimRef.current = null
    }, [])

    const stopBulge = React.useCallback(() => {
      bulgeAnimRef.current?.stop()
      bulgeAnimRef.current = null
    }, [])

    const startBulge = React.useCallback(() => {
      stopBulge()
      const targetHeight = baseHeight * 2
      if (reduceMotion) {
        trackHeight.jump(targetHeight)
        return
      }
      bulgeAnimRef.current = animate(trackHeight, targetHeight, {
        ...springs.bouncy,
        onComplete: () => {
          bulgeAnimRef.current = null
        },
      })
    }, [baseHeight, reduceMotion, stopBulge, trackHeight])

    const endBulge = React.useCallback(() => {
      stopBulge()
      if (reduceMotion) {
        trackHeight.jump(baseHeight)
        return
      }
      bulgeAnimRef.current = animate(trackHeight, baseHeight, {
        ...springs.overshoot,
        onComplete: () => {
          bulgeAnimRef.current = null
        },
      })
    }, [baseHeight, reduceMotion, stopBulge, trackHeight])

    React.useEffect(() => {
      if (isDraggingRef.current) return
      stopBulge()
      trackHeight.jump(baseHeight)
    }, [baseHeight, stopBulge, trackHeight])

    React.useEffect(() => {
      if (isDraggingRef.current) return
      lastCommittedRef.current = currentValue
      stopSettle()
      if (reduceMotion) {
        visualPercent.jump(targetPercent)
        return
      }
      settleAnimRef.current = animate(visualPercent, targetPercent, {
        ...springs.fast,
        onComplete: () => {
          settleAnimRef.current = null
        },
      })
    }, [currentValue, targetPercent, reduceMotion, visualPercent, stopSettle])

    React.useEffect(() => {
      if (disabled && isDraggingRef.current) {
        isDraggingRef.current = false
        setDragging(false)
        endBulge()
      }
    }, [disabled, endBulge])

    React.useEffect(() => {
      return () => {
        stopSettle()
        stopBulge()
      }
    }, [stopSettle, stopBulge])

    const fillTransform = useTransform(
      visualPercent,
      (p) => `translateX(${p - 100}%)`
    )

    const commit = React.useCallback(
      (nextRaw: number) => {
        const next = snapToStep(nextRaw, min, max, step)
        if (next !== lastCommittedRef.current) {
          lastCommittedRef.current = next
          playTickSound()
        }
        if (!isControlled) setInternalValue(next)
        onValueChange?.(next)
        return next
      },
      [min, max, step, isControlled, onValueChange]
    )

    const valueFromClientX = React.useCallback(
      (clientX: number) => {
        const track = trackRef.current
        if (!track) return null
        const rect = track.getBoundingClientRect()
        if (rect.width <= 0) return null
        const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
        return {
          ratio,
          raw: min + ratio * range,
        }
      },
      [min, range]
    )

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(e)
      if (disabled || e.button !== 0) return
      e.preventDefault()
      playClickSound()
      isDraggingRef.current = true
      setDragging(true)
      stopSettle()
      startBulge()
      e.currentTarget.setPointerCapture(e.pointerId)

      const hit = valueFromClientX(e.clientX)
      if (hit) {
        const snapped = commit(hit.raw)
        const snappedPct = ((snapped - min) / range) * 100
        if (reduceMotion) {
          visualPercent.jump(snappedPct)
        } else {
          settleAnimRef.current = animate(visualPercent, snappedPct, {
            ...springs.fast,
          })
        }
      }
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e)
      if (!isDraggingRef.current || disabled) return
      const hit = valueFromClientX(e.clientX)
      if (hit) {
        stopSettle()
        // Direct 1:1 pointer tracking during drag; commit snapped value
        visualPercent.jump(hit.ratio * 100)
        commit(hit.raw)
      }
    }

    const endDrag = () => {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false
      setDragging(false)
      endBulge()
      const snappedPct = ((lastCommittedRef.current - min) / range) * 100
      if (reduceMotion) {
        visualPercent.jump(snappedPct)
      } else {
        stopSettle()
        settleAnimRef.current = animate(visualPercent, snappedPct, {
          ...springs.overshoot,
        })
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (disabled || e.defaultPrevented) return

      const largeStep = step * 10
      let next: number | null = null
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        next = currentValue + step
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        next = currentValue - step
      } else if (e.key === "PageUp") {
        next = currentValue + largeStep
      } else if (e.key === "PageDown") {
        next = currentValue - largeStep
      } else if (e.key === "Home") {
        next = min
      } else if (e.key === "End") {
        next = max
      }

      if (next === null) return
      e.preventDefault()
      commit(next)
    }

    const formatted = formatValue
      ? formatValue(currentValue)
      : String(currentValue)

    return (
      <div className={cn("w-full select-none", className)}>
        {(label !== undefined || showValue) && (
          <div className="mb-1 flex items-center justify-between gap-3 text-xs">
            {label !== undefined ? (
              <span
                id={labelId}
                className="min-w-0 truncate font-medium text-(--color-fg)"
              >
                {label}
              </span>
            ) : (
              <span />
            )}
            {showValue && (
              <span className="shrink-0 font-mono text-[11px] text-(--color-muted) tabular-nums">
                {formatted}
              </span>
            )}
          </div>
        )}

        <div
          ref={forwardedRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={label !== undefined ? labelId : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={currentValue}
          aria-valuetext={formatted}
          aria-disabled={disabled || undefined}
          data-state={dragging ? "dragging" : "idle"}
          data-disabled={disabled || undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => {
            onPointerUp?.(e)
            endDrag()
          }}
          onPointerCancel={(e) => {
            onPointerCancel?.(e)
            endDrag()
          }}
          onLostPointerCapture={(e) => {
            onLostPointerCapture?.(e)
            endDrag()
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              playHoverSound()
            }
            onMouseEnter?.(e)
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            "group relative flex min-h-11 w-full touch-none items-center outline-none",
            disabled
              ? "cursor-not-allowed opacity-45"
              : dragging
                ? "cursor-grabbing"
                : "cursor-pointer"
          )}
          {...props}
        >
          {/* Track animates height directly inside min-h-11 so rounded-full endcaps stay circular at 2× bulge */}
          <motion.div
            ref={trackRef}
            style={{ height: trackHeight }}
            className={cn(
              "relative w-full overflow-hidden rounded-full",
              "bg-[color-mix(in_srgb,var(--color-fg)_12%,transparent)] shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--color-fg)_8%,transparent)]",
              "transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out)",
              !disabled &&
                "[@media(hover:hover)]:group-hover:bg-[color-mix(in_srgb,var(--color-fg)_17%,transparent)]",
              dragging &&
                "bg-[color-mix(in_srgb,var(--color-fg)_18%,transparent)]",
              "group-focus-visible:ring-2 group-focus-visible:ring-(--color-accent) group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-(--color-bg)"
            )}
          >
            {/* Solid fill bar — zero glow */}
            <motion.div
              aria-hidden="true"
              className="h-full w-full rounded-full bg-(--color-fg)"
              style={{ transform: fillTransform }}
            />
          </motion.div>
        </div>
      </div>
    )
  }
)
