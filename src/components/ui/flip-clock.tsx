import { useCallback, useEffect, useRef, useState } from "react"
import { Minus, Pause, Play, Plus, RotateCcw } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { playClickSound, playTickSound, playToastSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type FlipClockVariant = "clock" | "timer" | "stopwatch"
export type FlipClockSize = "md" | "lg"

export interface FlipClockProps {
  /** Component mode: live clock, countdown timer, or count-up stopwatch. */
  variant?: FlipClockVariant
  /** Tile scale preset. */
  size?: FlipClockSize
  /** Use 12-hour format with AM/PM badge in clock mode (default true). */
  hour12?: boolean
  /** Show a third seconds tile in clock mode (default true). */
  showSeconds?: boolean
  /** Initial timer duration in seconds for timer mode (default 300 = 5m). */
  defaultTimerSeconds?: number
  /** Start timer or stopwatch automatically on mount (default false). */
  autoStart?: boolean
  /** Fired when the countdown timer reaches 00:00. */
  onComplete?: () => void
  /** Enables tactile click and flip tick sounds (default true). */
  sound?: boolean
  className?: string
}

const SIZE_CLASSES: Record<
  FlipClockSize,
  {
    tile: string
    compactTile: string
    digit: string
    compactDigit: string
    badge: string
    compactBadge: string
    gap: string
    compactGap: string
    hinge: string
  }
> = {
  md: {
    tile: "h-32 w-28 rounded-[18px] sm:h-48 sm:w-44 sm:rounded-[26px]",
    compactTile: "h-28 w-[5.25rem] rounded-[16px] sm:h-48 sm:w-44 sm:rounded-[26px]",
    digit: "text-[4.25rem] sm:text-[6.75rem]",
    compactDigit: "text-[3.125rem] sm:text-[6.75rem]",
    badge: "top-2.5 left-3 text-[11px] sm:top-4 sm:left-4.5 sm:text-sm",
    compactBadge: "top-2 left-2.5 text-[10px] sm:top-4 sm:left-4.5 sm:text-sm",
    gap: "gap-2.5 sm:gap-4",
    compactGap: "gap-2 sm:gap-4",
    hinge: "h-[2px]",
  },
  lg: {
    tile: "h-36 w-32 rounded-[20px] sm:h-64 sm:w-60 sm:rounded-[32px] md:h-72 md:w-68",
    compactTile: "h-28 w-[5.25rem] rounded-[16px] sm:h-64 sm:w-60 sm:rounded-[32px] md:h-72 md:w-68",
    digit: "text-[4.75rem] sm:text-[9.5rem] md:text-[11rem]",
    compactDigit: "text-[3.125rem] sm:text-[9.5rem] md:text-[11rem]",
    badge: "top-3 left-3.5 text-xs sm:top-5 sm:left-6 sm:text-base",
    compactBadge: "top-2 left-2.5 text-[10px] sm:top-5 sm:left-6 sm:text-base",
    gap: "gap-3 sm:gap-5",
    compactGap: "gap-2 sm:gap-5",
    hinge: "h-[2px] sm:h-[3px]",
  },
}

const TIMER_PRESETS = [
  { label: "1m", seconds: 60 },
  { label: "5m", seconds: 300 },
  { label: "10m", seconds: 600 },
  { label: "25m", seconds: 1500 },
] as const

function pad2(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0")
}

interface FlipTileProps {
  value: string
  badge?: string
  size: FlipClockSize
  compactMobile?: boolean
  onIncrement?: () => void
  onDecrement?: () => void
  adjustLabel?: string
}

function FlipTile({
  value,
  badge,
  size,
  compactMobile = false,
  onIncrement,
  onDecrement,
  adjustLabel,
}: FlipTileProps) {
  const reduceMotion = useReducedMotion() ?? false
  const [display, setDisplay] = useState({
    current: value,
    previous: value,
    flipId: 0,
  })

  if (display.current !== value) {
    setDisplay((prev) => ({
      current: value,
      previous: prev.current,
      flipId: prev.flipId + 1,
    }))
  }

  const s = SIZE_CLASSES[size]
  const isAnimating = !reduceMotion && display.flipId > 0

  const digitClass = cn(
    "font-sans font-semibold leading-none tracking-[-0.04em] tabular-nums select-none",
    compactMobile ? s.compactDigit : s.digit
  )

  return (
    <div
      className={cn(
        "squircle-corners relative overflow-hidden border-[0.5px] border-(--color-border) bg-(--color-showcase-card)",
        "shadow-[0_4px_20px_rgb(0_0_0/0.06)] dark:shadow-[0_18px_40px_-12px_rgb(0_0_0/0.75)]",
        compactMobile ? s.compactTile : s.tile
      )}
      style={{ perspective: 1100 }}
    >
      {/* Top static half — shows new value */}
      <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-(--color-showcase-card)">
        <div className="flex h-[200%] w-full items-center justify-center">
          <span className={cn(digitClass, "text-(--color-fg)/80")}>
            {display.current}
          </span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.03] to-black/[0.04] dark:from-white/[0.025] dark:to-black/20"
        />
      </div>

      {/* Bottom static half — shows previous value until unfolded */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-(--color-showcase-card)">
        <div className="flex h-[200%] w-full -translate-y-1/2 items-center justify-center">
          <span className={cn(digitClass, "text-(--color-fg)")}>
            {isAnimating ? display.previous : display.current}
          </span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.04] to-transparent dark:from-black/15"
        />
      </div>

      {/* Animated top flap (folds down from 0 to -90deg showing old value) */}
      {isAnimating && (
        <motion.div
          key={`top-${display.flipId}`}
          aria-hidden="true"
          initial={{ rotateX: 0 }}
          animate={{ rotateX: -90 }}
          transition={{ duration: 0.16, ease: [0.55, 0.055, 0.675, 0.19] }}
          style={{
            transformOrigin: "50% 100%",
            backfaceVisibility: "hidden",
          }}
          className="absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden bg-(--color-showcase-card)"
        >
          <div className="flex h-[200%] w-full items-center justify-center">
            <span className={cn(digitClass, "text-(--color-fg)/80")}>
              {display.previous}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.03] to-black/[0.06] dark:from-white/[0.025] dark:to-black/25" />
        </motion.div>
      )}

      {/* Animated bottom flap (unfolds from 90deg to 0deg showing new value) */}
      {isAnimating && (
        <motion.div
          key={`bottom-${display.flipId}`}
          aria-hidden="true"
          initial={{ rotateX: 90 }}
          animate={{ rotateX: 0 }}
          transition={{
            delay: 0.15,
            type: "spring",
            stiffness: 340,
            damping: 22,
            mass: 0.85,
          }}
          style={{
            transformOrigin: "50% 0%",
            backfaceVisibility: "hidden",
          }}
          className="absolute inset-x-0 bottom-0 z-10 h-1/2 overflow-hidden bg-(--color-showcase-card)"
        >
          <div className="flex h-[200%] w-full -translate-y-1/2 items-center justify-center">
            <span className={cn(digitClass, "text-(--color-fg)")}>
              {display.current}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/[0.04] to-transparent dark:from-black/15" />
        </motion.div>
      )}

      {/* Split-flap horizontal hinge gap */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 bg-(--color-bg)",
          s.hinge
        )}
      />

      {/* Corner badge (AM/PM, MIN, SEC) */}
      {badge && (
        <span
          className={cn(
            "pointer-events-none absolute z-30 font-sans font-semibold tracking-wide text-(--color-muted) uppercase select-none",
            compactMobile ? s.compactBadge : s.badge
          )}
        >
          {badge}
        </span>
      )}

      {/* Optional direct steppers when paused/editable in timer mode */}
      {onIncrement && onDecrement && (
        <div className="absolute inset-x-1.5 bottom-2 z-30 flex items-center justify-between opacity-0 transition-opacity duration-150 focus-within:opacity-100 hover:opacity-100 [@media(hover:none)]:opacity-100 sm:inset-x-3 sm:bottom-3">
          <button
            type="button"
            onClick={onDecrement}
            aria-label={`Decrease ${adjustLabel ?? "value"}`}
            className="hit-area-44 squircle-corners flex size-7 cursor-pointer touch-manipulation items-center justify-center rounded-lg border-[0.5px] border-(--color-border) bg-(--color-surface-2)/90 text-(--color-muted) backdrop-blur-xs transition-colors hover:text-(--color-fg) active:scale-90 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onIncrement}
            aria-label={`Increase ${adjustLabel ?? "value"}`}
            className="hit-area-44 squircle-corners flex size-7 cursor-pointer touch-manipulation items-center justify-center rounded-lg border-[0.5px] border-(--color-border) bg-(--color-surface-2)/90 text-(--color-muted) backdrop-blur-xs transition-colors hover:text-(--color-fg) active:scale-90 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export function FlipClock({
  variant = "clock",
  size = "lg",
  hour12 = true,
  showSeconds = true,
  defaultTimerSeconds = 300,
  autoStart = false,
  onComplete,
  sound = true,
  className,
}: FlipClockProps) {
  // Clock state
  const [now, setNow] = useState(() => new Date())

  // Timer state
  const [configuredSeconds, setConfiguredSeconds] = useState(() =>
    Math.max(1, Math.min(5999, defaultTimerSeconds))
  )
  const [timerRemaining, setTimerRemaining] = useState(() =>
    Math.max(1, Math.min(5999, defaultTimerSeconds))
  )
  const [timerRunning, setTimerRunning] = useState(
    () => variant === "timer" && autoStart
  )
  const [timerFinished, setTimerFinished] = useState(false)

  // Stopwatch state (in deciseconds = 100ms units for responsive pause/resume)
  const [stopwatchMs, setStopwatchMs] = useState(0)
  const [stopwatchRunning, setStopwatchRunning] = useState(
    () => variant === "stopwatch" && autoStart
  )
  const stopwatchStartRef = useRef<number | null>(null)
  const stopwatchAccumRef = useRef(0)

  // Clock interval
  useEffect(() => {
    if (variant !== "clock") return
    setNow(new Date())
    const id = window.setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => window.clearInterval(id)
  }, [variant])

  // Timer interval
  useEffect(() => {
    if (variant !== "timer" || !timerRunning) return
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false)
          setTimerFinished(true)
          if (sound) playToastSound("success")
          onComplete?.()
          return 0
        }
        if (sound) playTickSound(0.05, 1.05)
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [variant, timerRunning, sound, onComplete])

  // Stopwatch interval
  useEffect(() => {
    if (variant !== "stopwatch" || !stopwatchRunning) return
    stopwatchStartRef.current = performance.now()
    const id = window.setInterval(() => {
      if (stopwatchStartRef.current === null) return
      const elapsed =
        stopwatchAccumRef.current +
        (performance.now() - stopwatchStartRef.current)
      setStopwatchMs(elapsed)
    }, 50)
    return () => {
      if (stopwatchStartRef.current !== null) {
        stopwatchAccumRef.current +=
          performance.now() - stopwatchStartRef.current
        stopwatchStartRef.current = null
      }
      window.clearInterval(id)
    }
  }, [variant, stopwatchRunning])

  const adjustTimer = useCallback(
    (deltaSeconds: number) => {
      if (timerRunning) return
      if (sound) playTickSound(0.08, deltaSeconds > 0 ? 1.3 : 0.95)
      setTimerFinished(false)
      setTimerRemaining((prev) => {
        const next = Math.max(10, Math.min(5999, prev + deltaSeconds))
        setConfiguredSeconds(next)
        return next
      })
    },
    [timerRunning, sound]
  )

  const selectPreset = useCallback(
    (seconds: number) => {
      if (sound) playClickSound()
      setTimerRunning(false)
      setTimerFinished(false)
      setConfiguredSeconds(seconds)
      setTimerRemaining(seconds)
    },
    [sound]
  )

  const toggleTimer = useCallback(() => {
    if (sound) playClickSound()
    if (timerRemaining === 0) {
      setTimerRemaining(configuredSeconds)
      setTimerFinished(false)
      setTimerRunning(true)
      return
    }
    setTimerFinished(false)
    setTimerRunning((v) => !v)
  }, [sound, timerRemaining, configuredSeconds])

  const resetTimer = useCallback(() => {
    if (sound) playClickSound(0.16, 0.85)
    setTimerRunning(false)
    setTimerFinished(false)
    setTimerRemaining(configuredSeconds)
  }, [sound, configuredSeconds])

  const toggleStopwatch = useCallback(() => {
    if (sound) playClickSound()
    setStopwatchRunning((v) => !v)
  }, [sound])

  const resetStopwatch = useCallback(() => {
    if (sound) playClickSound(0.16, 0.85)
    setStopwatchRunning(false)
    stopwatchAccumRef.current = 0
    stopwatchStartRef.current = null
    setStopwatchMs(0)
  }, [sound])

  const s = SIZE_CLASSES[size]

  if (variant === "clock") {
    const rawHours = now.getHours()
    const period = rawHours >= 12 ? "PM" : "AM"
    const hoursValue = hour12 ? String(rawHours % 12 || 12) : pad2(rawHours)
    const minutesValue = pad2(now.getMinutes())
    const secondsValue = pad2(now.getSeconds())

    return (
      <div
        data-slot="flip-clock"
        data-variant="clock"
        className={cn("flex max-w-full flex-col items-center", className)}
      >
        <div
          className={cn(
            "flex items-center justify-center",
            showSeconds ? s.compactGap : s.gap
          )}
        >
          <FlipTile
            value={hoursValue}
            badge={hour12 ? period : "24H"}
            size={size}
            compactMobile={showSeconds}
          />
          <FlipTile
            value={minutesValue}
            size={size}
            compactMobile={showSeconds}
          />
          {showSeconds && (
            <FlipTile
              value={secondsValue}
              size={size}
              compactMobile={showSeconds}
            />
          )}
        </div>
      </div>
    )
  }

  if (variant === "stopwatch") {
    const totalSeconds = Math.floor(stopwatchMs / 1000)
    const mins = Math.min(99, Math.floor(totalSeconds / 60))
    const secs = totalSeconds % 60
    const centis = Math.floor((stopwatchMs % 1000) / 10)

    return (
      <div
        data-slot="flip-clock"
        data-variant="stopwatch"
        className={cn("flex max-w-full flex-col items-center gap-5", className)}
      >
        <div className={cn("flex items-center justify-center", s.gap)}>
          <FlipTile value={pad2(mins)} badge="MIN" size={size} />
          <FlipTile value={pad2(secs)} badge="SEC" size={size} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="squircle-corners inline-flex h-9 items-center rounded-[11px] border-[0.5px] border-(--color-border) bg-(--color-surface) px-3 font-mono text-xs text-(--color-muted) tabular-nums">
            .{pad2(centis)}
          </span>

          <Button
            variant={stopwatchRunning ? "soft" : "solid"}
            size="md"
            hoverSound={false}
            onClick={toggleStopwatch}
            className="w-24 justify-center px-0 text-xs font-medium"
          >
            {stopwatchRunning ? (
              <>
                <Pause className="size-3.5 shrink-0" />
                <span className="leading-none">Pause</span>
              </>
            ) : (
              <>
                <Play className="size-3.5 shrink-0" />
                <span className="leading-none">
                  {stopwatchMs > 0 ? "Resume" : "Start"}
                </span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            hoverSound={false}
            onClick={resetStopwatch}
            disabled={stopwatchMs === 0 && !stopwatchRunning}
            aria-label="Reset stopwatch"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>
    )
  }

  // Default / Timer variant
  const mins = Math.floor(timerRemaining / 60)
  const secs = timerRemaining % 60

  return (
    <div
      data-slot="flip-clock"
      data-variant="timer"
      className={cn("flex max-w-full flex-col items-center gap-5", className)}
    >
      <div className={cn("flex items-center justify-center", s.gap)}>
        <FlipTile
          value={pad2(mins)}
          badge="MIN"
          size={size}
          onIncrement={!timerRunning ? () => adjustTimer(60) : undefined}
          onDecrement={!timerRunning ? () => adjustTimer(-60) : undefined}
          adjustLabel="minutes"
        />
        <FlipTile
          value={pad2(secs)}
          badge="SEC"
          size={size}
          onIncrement={!timerRunning ? () => adjustTimer(10) : undefined}
          onDecrement={!timerRunning ? () => adjustTimer(-10) : undefined}
          adjustLabel="seconds"
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        <div
          role="group"
          aria-label="Timer presets"
          className="squircle-corners inline-flex h-9 items-center gap-1 rounded-[11px] border-[0.5px] border-(--color-border) bg-(--color-surface) p-1"
        >
          {TIMER_PRESETS.map((preset) => {
            const isActive =
              !timerRunning &&
              !timerFinished &&
              timerRemaining === preset.seconds
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectPreset(preset.seconds)}
                className={cn(
                  "squircle-corners h-7 cursor-pointer touch-manipulation rounded-[8px] px-2.5 font-mono text-xs tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
                  isActive
                    ? "bg-(--color-surface-2) font-medium text-(--color-fg)"
                    : "text-(--color-muted) hover:text-(--color-fg)"
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <Button
          variant={timerRunning ? "soft" : "solid"}
          size="md"
          hoverSound={false}
          onClick={toggleTimer}
          className="w-24 justify-center px-0 text-xs font-medium"
        >
          {timerRunning ? (
            <>
              <Pause className="size-3.5 shrink-0" />
              <span className="leading-none">Pause</span>
            </>
          ) : (
            <>
              <Play className="size-3.5 shrink-0" />
              <span className="leading-none">
                {timerFinished
                  ? "Restart"
                  : timerRemaining < configuredSeconds
                    ? "Resume"
                    : "Start"}
              </span>
            </>
          )}
        </Button>

        <Button
          variant="outline"
          size="icon"
          hoverSound={false}
          onClick={resetTimer}
          disabled={
            !timerRunning &&
            !timerFinished &&
            timerRemaining === configuredSeconds
          }
          aria-label="Reset timer"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
