import * as React from "react"
import { AlertCircle, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

let sharedCanvas: HTMLCanvasElement | null = null
let sharedCtx: CanvasRenderingContext2D | null = null

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null
  if (!sharedCanvas) {
    sharedCanvas = document.createElement("canvas")
    sharedCtx = sharedCanvas.getContext("2d")
  }
  return sharedCtx
}

const smoothInputVariants = cva(
  [
    "squircle-corners relative flex w-full items-center text-(--color-fg)",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45",
    "motion-reduce:!transition-none motion-reduce:!transform-none",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-9 rounded-[10px] px-3 text-base sm:text-xs gap-2",
        md: "h-11 rounded-[12px] px-3.5 text-base sm:text-sm gap-2.5",
        lg: "h-12 rounded-[14px] px-4 text-base gap-3",
      },
      invalid: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
)

export interface SmoothInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof smoothInputVariants> {
  label?: string
  hint?: string
  error?: string
  leadingIcon?: React.ReactNode
  trailingElement?: React.ReactNode
  clearable?: boolean
  onClear?: () => void
  caretVariant?: "default" | "accent"
  containerClassName?: string
  inputClassName?: string
}

export const SmoothInput = React.forwardRef<HTMLInputElement, SmoothInputProps>(
  (
    {
      className,
      containerClassName,
      inputClassName,
      size = "md",
      invalid,
      label,
      hint,
      error,
      leadingIcon,
      trailingElement,
      clearable = false,
      onClear,
      caretVariant = "default",
      id,
      type = "text",
      value,
      defaultValue,
      onChange,
      onFocus,
      onBlur,
      onKeyDown,
      onKeyUp,
      onPointerDown,
      onCompositionStart,
      onCompositionEnd,
      disabled,
      ...props
    },
    forwardedRef
  ) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId
    const messageId = `${inputId}-message`
    const prefersReducedMotion = Boolean(useReducedMotion())

    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const caretRef = React.useRef<HTMLSpanElement | null>(null)
    const blinkAnimRef = React.useRef<Animation | null>(null)
    const styleCacheRef = React.useRef({
      font: "400 14px Inter, system-ui, sans-serif",
      letterSpacing: "normal",
      direction: "ltr",
      paddingLeft: 0,
      caretHeight: 17,
    })

    const animRef = React.useRef({
      currentX: 0,
      targetX: 0,
      velocity: 0,
      lastTime: 0,
      rafId: 0,
      visible: false,
      hasSelection: false,
      isFocused: false,
      isComposing: false,
      fastMode: false,
      repeatActive: false,
      lastNavAt: 0,
      lastInputAt: 0,
      idleTimer: null as ReturnType<typeof setTimeout> | null,
    })

    const [focused, setFocused] = React.useState(false)
    const [hovered, setHovered] = React.useState(false)
    const [pressed, setPressed] = React.useState(false)
    const [clearPressed, setClearPressed] = React.useState(false)
    const [composing, setComposing] = React.useState(false)
    const [internalValue, setInternalValue] = React.useState(() =>
      defaultValue !== undefined ? String(defaultValue) : ""
    )

    const isControlled = value !== undefined
    const currentValue = isControlled ? String(value) : internalValue
    const hasError = Boolean(error) || Boolean(invalid)

    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node
        if (typeof forwardedRef === "function") {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef]
    )

    const refreshStyleCache = React.useCallback(() => {
      const input = inputRef.current
      if (!input || typeof window === "undefined") return
      const cs = getComputedStyle(input)
      const fontSize = parseFloat(cs.fontSize) || 14
      styleCacheRef.current = {
        font: cs.font || `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`,
        letterSpacing: cs.letterSpacing || "normal",
        direction: cs.direction || "ltr",
        paddingLeft: parseFloat(cs.paddingLeft) || 0,
        caretHeight: Math.round(fontSize * 1.24),
      }
      if (caretRef.current) {
        caretRef.current.style.height = `${styleCacheRef.current.caretHeight}px`
      }
    }, [])

    const stopBlink = React.useCallback(() => {
      if (blinkAnimRef.current) {
        blinkAnimRef.current.cancel()
        blinkAnimRef.current = null
      }
    }, [])

    const startBlink = React.useCallback(() => {
      const caret = caretRef.current
      if (!caret || prefersReducedMotion) return
      stopBlink()
      if (typeof caret.animate !== "function") return
      blinkAnimRef.current = caret.animate(
        [
          { opacity: 1 },
          { opacity: 1, offset: 0.48 },
          { opacity: 0, offset: 0.5 },
          { opacity: 0, offset: 0.98 },
          { opacity: 1 },
        ],
        {
          duration: 1060,
          iterations: Infinity,
          easing: "linear",
        }
      )
    }, [prefersReducedMotion, stopBlink])

    const scheduleIdleBlink = React.useCallback(() => {
      const s = animRef.current
      if (s.idleTimer) {
        clearTimeout(s.idleTimer)
      }
      stopBlink()
      s.idleTimer = setTimeout(() => {
        const curr = animRef.current
        if (curr.isFocused && !curr.hasSelection && !curr.isComposing) {
          startBlink()
        }
      }, 520)
    }, [startBlink, stopBlink])

    const measurePrefixWidth = React.useCallback(
      (input: HTMLInputElement, index: number): number => {
        if (index <= 0) return 0
        const ctx = getMeasureContext()
        const rawSlice = input.value.slice(0, index)
        const text =
          type === "password" ? "•".repeat(rawSlice.length) : rawSlice
        if (!ctx) return index * 8

        const cache = styleCacheRef.current
        ctx.font = cache.font
        if ("letterSpacing" in ctx) {
          ;(
            ctx as CanvasRenderingContext2D & { letterSpacing: string }
          ).letterSpacing = cache.letterSpacing
        }
        return ctx.measureText(text).width
      },
      [type]
    )

    const updateOverflowMask = React.useCallback((input: HTMLInputElement) => {
      const overflowLeft = input.scrollLeft > 2
      const overflowRight =
        input.scrollWidth - input.clientWidth - input.scrollLeft > 2

      if (!overflowLeft && !overflowRight) {
        if (input.style.maskImage) {
          input.style.maskImage = ""
          input.style.webkitMaskImage = ""
        }
        return
      }

      const leftStop = overflowLeft ? "transparent 0px, black 14px" : "black 0px"
      const rightStop = overflowRight
        ? "black calc(100% - 14px), transparent 100%"
        : "black 100%"
      const mask = `linear-gradient(to right, ${leftStop}, ${rightStop})`
      input.style.maskImage = mask
      input.style.webkitMaskImage = mask
    }, [])

    const applyTransform = React.useCallback((x: number) => {
      const caret = caretRef.current
      if (!caret) return

      const clampedX = Math.max(0, x)
      caret.style.transform = `translate3d(${clampedX.toFixed(2)}px, -50%, 0)`
    }, [])

    const setCaretVisibility = React.useCallback(
      (visible: boolean) => {
        const caret = caretRef.current
        const s = animRef.current
        s.visible = visible
        if (caret) {
          caret.style.opacity = visible ? "1" : "0"
        }
        if (!visible) {
          stopBlink()
        }
      },
      [stopBlink]
    )

    const tickSpring = React.useCallback(
      (now: number) => {
        const s = animRef.current
        const dt = s.lastTime ? Math.min((now - s.lastTime) / 1000, 0.032) : 0.016
        s.lastTime = now

        const displacement = s.targetX - s.currentX

        if (s.fastMode) {
          // Ultra-tight exponential catch-up during held cursor repeat so caret never lags behind
          const alpha = 1 - Math.exp(-44 * dt)
          const nextX = s.currentX + displacement * alpha
          s.velocity = (nextX - s.currentX) / Math.max(dt, 0.001)
          s.currentX = nextX
        } else {
          // Responsive spring for smooth typing glide
          const stiffness = 620
          const damping = 36
          const accel = stiffness * displacement - damping * s.velocity
          s.velocity += accel * dt
          s.currentX += s.velocity * dt
        }

        if (Math.abs(s.targetX - s.currentX) < 0.2 && Math.abs(s.velocity) < 4) {
          s.currentX = s.targetX
          s.velocity = 0
          applyTransform(s.currentX)
          s.rafId = 0
          s.lastTime = 0
          return
        }

        applyTransform(s.currentX)
        s.rafId = requestAnimationFrame(tickSpring)
      },
      [applyTransform]
    )

    const syncCaret = React.useCallback(
      (opts?: { immediate?: boolean }) => {
        const input = inputRef.current
        if (!input) return

        updateOverflowMask(input)

        const s = animRef.current
        const start = input.selectionStart ?? 0
        const end = input.selectionEnd ?? start
        const hasSelection = start !== end
        s.hasSelection = hasSelection

        if (prefersReducedMotion || disabled || s.isComposing || !s.isFocused) {
          setCaretVisibility(false)
          return
        }

        const activeIndex =
          input.selectionDirection === "backward" ? start : end
        const measured = measurePrefixWidth(input, activeIndex)
        const maxWidth = Math.max(0, input.clientWidth - 2)
        const rawX =
          styleCacheRef.current.direction === "rtl"
            ? input.clientWidth -
              styleCacheRef.current.paddingLeft -
              measured -
              input.scrollLeft
            : styleCacheRef.current.paddingLeft + measured - input.scrollLeft
        const targetX = Math.max(0, Math.min(rawX, maxWidth))

        s.targetX = targetX

        if (hasSelection) {
          // Hide custom caret immediately during selection highlights so native selection is crisp
          s.currentX = targetX
          s.velocity = 0
          if (s.rafId) {
            cancelAnimationFrame(s.rafId)
            s.rafId = 0
            s.lastTime = 0
          }
          setCaretVisibility(false)
          applyTransform(targetX)
          return
        }

        setCaretVisibility(true)
        scheduleIdleBlink()

        if (opts?.immediate) {
          s.currentX = targetX
          s.velocity = 0
          if (s.rafId) {
            cancelAnimationFrame(s.rafId)
            s.rafId = 0
            s.lastTime = 0
          }
          applyTransform(targetX)
          return
        }

        if (!s.rafId) {
          s.lastTime = performance.now()
          s.rafId = requestAnimationFrame(tickSpring)
        }
      },
      [
        applyTransform,
        disabled,
        measurePrefixWidth,
        prefersReducedMotion,
        scheduleIdleBlink,
        setCaretVisibility,
        tickSpring,
        updateOverflowMask,
      ]
    )

    React.useEffect(() => {
      const input = inputRef.current
      const anim = animRef.current
      if (!input) return

      refreshStyleCache()
      updateOverflowMask(input)

      let active = true
      if (typeof document !== "undefined" && document.fonts?.ready) {
        void document.fonts.ready.then(() => {
          if (active) {
            refreshStyleCache()
            syncCaret({ immediate: true })
          }
        })
      }

      const ro = new ResizeObserver(() => {
        refreshStyleCache()
        syncCaret({ immediate: true })
      })
      ro.observe(input)

      const onScroll = () => {
        syncCaret({ immediate: true })
      }
      input.addEventListener("scroll", onScroll, { passive: true })

      const onSelectionChange = () => {
        if (document.activeElement !== input) return
        const now = performance.now()
        const triggeredByTyping = now - anim.lastInputAt < 30
        if (!triggeredByTyping) {
          anim.fastMode = anim.repeatActive || now - anim.lastNavAt < 55
          anim.lastNavAt = now
        }
        syncCaret()
      }
      document.addEventListener("selectionchange", onSelectionChange)

      return () => {
        active = false
        ro.disconnect()
        input.removeEventListener("scroll", onScroll)
        document.removeEventListener("selectionchange", onSelectionChange)
        if (anim.rafId) cancelAnimationFrame(anim.rafId)
        if (anim.idleTimer) clearTimeout(anim.idleTimer)
        stopBlink()
      }
    }, [refreshStyleCache, stopBlink, syncCaret, updateOverflowMask])

    React.useLayoutEffect(() => {
      if (isControlled) {
        syncCaret()
      }
    }, [isControlled, value, syncCaret])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value)
      }
      onChange?.(e)
      const s = animRef.current
      s.lastInputAt = performance.now()
      s.fastMode = s.repeatActive
      syncCaret()
    }

    const handleClear = () => {
      playClickSound()
      if (!isControlled) {
        setInternalValue("")
      }
      onClear?.()
      requestAnimationFrame(() => {
        inputRef.current?.focus()
        syncCaret({ immediate: true })
      })
    }

    const ringColor = hasError
      ? "var(--color-error)"
      : focused
        ? "color-mix(in srgb, var(--color-fg) 42%, transparent)"
        : hovered && !disabled
          ? "var(--color-muted)"
          : "var(--color-border-strong)"

    const fillColor = hasError
      ? focused
        ? "color-mix(in srgb, var(--color-error) 7%, transparent)"
        : "color-mix(in srgb, var(--color-error) 3%, transparent)"
      : focused
        ? "color-mix(in srgb, var(--color-fg) 5%, transparent)"
        : hovered && !disabled
          ? "color-mix(in srgb, var(--color-fg) 2%, transparent)"
          : "transparent"

    const caretBg =
      hasError
        ? "var(--color-error)"
        : caretVariant === "accent"
          ? "var(--color-accent)"
          : "var(--color-fg)"

    return (
      <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-(--color-fg) select-none"
          >
            {label}
          </label>
        )}

        <div
          onMouseEnter={() => {
            if (!disabled) setHovered(true)
          }}
          onMouseLeave={() => {
            setHovered(false)
            setPressed(false)
          }}
          onPointerDown={() => {
            if (!disabled) setPressed(true)
          }}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          className={cn(
            smoothInputVariants({ size, invalid: hasError }),
            className
          )}
          style={{
            transform:
              pressed && !disabled && !prefersReducedMotion
                ? "scaleX(1.012) scaleY(0.96)"
                : "scaleX(1) scaleY(1)",
            background: fillColor,
            boxShadow: focused
              ? `inset 0 0 0 1.5px ${ringColor}, 0 0 0 3px ${
                  hasError
                    ? "color-mix(in srgb, var(--color-error) 14%, transparent)"
                    : "color-mix(in srgb, var(--color-fg) 8%, transparent)"
                }`
              : `inset 0 0 0 1.5px ${ringColor}`,
            transition: prefersReducedMotion
              ? "none"
              : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
          }}
        >
          {leadingIcon && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center transition-colors duration-200 motion-reduce:!transition-none motion-reduce:!transform-none",
                focused ? "text-(--color-fg)" : "text-(--color-muted)"
              )}
              style={{
                transform:
                  focused && !prefersReducedMotion
                    ? "scale(1.1)"
                    : "scale(1)",
                transition: prefersReducedMotion
                  ? "none"
                  : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, color 200ms ease`,
              }}
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          )}

          <div className="relative flex min-w-0 flex-1 items-center">
            <input
              ref={setRefs}
              id={inputId}
              type={type}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              onFocus={(e) => {
                setFocused(true)
                animRef.current.isFocused = true
                refreshStyleCache()
                requestAnimationFrame(() => {
                  syncCaret({ immediate: true })
                })
                onFocus?.(e)
              }}
              onBlur={(e) => {
                setFocused(false)
                setPressed(false)
                animRef.current.isFocused = false
                animRef.current.fastMode = false
                animRef.current.repeatActive = false
                setCaretVisibility(false)
                onBlur?.(e)
              }}
              onKeyDown={(e) => {
                const s = animRef.current
                s.repeatActive = e.repeat
                s.fastMode = e.repeat
                onKeyDown?.(e)
              }}
              onKeyUp={(e) => {
                animRef.current.repeatActive = false
                animRef.current.fastMode = false
                syncCaret()
                onKeyUp?.(e)
              }}
              onPointerDown={(e) => {
                animRef.current.repeatActive = false
                animRef.current.fastMode = false
                onPointerDown?.(e)
              }}
              onCompositionStart={(e) => {
                animRef.current.isComposing = true
                setComposing(true)
                setCaretVisibility(false)
                onCompositionStart?.(e)
              }}
              onCompositionEnd={(e) => {
                animRef.current.isComposing = false
                setComposing(false)
                syncCaret({ immediate: true })
                onCompositionEnd?.(e)
              }}
              disabled={disabled}
              aria-invalid={hasError || undefined}
              aria-describedby={error || hint ? messageId : undefined}
              style={{
                caretColor:
                  prefersReducedMotion || composing ? "auto" : "transparent",
              }}
              className={cn(
                "w-full min-w-0 bg-transparent text-(--color-fg) placeholder:text-(--color-subtle) focus:outline-none disabled:cursor-not-allowed",
                inputClassName
              )}
              {...props}
            />

            {!prefersReducedMotion && (
              <span
                ref={caretRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 w-[1.5px]"
                style={{
                  backgroundColor: caretBg,
                  opacity: 0,
                  willChange: "transform, opacity",
                }}
              />
            )}
          </div>

          <AnimatePresence>
            {clearable && currentValue.length > 0 && !disabled && (
              <motion.button
                type="button"
                initial={
                  prefersReducedMotion ? false : { scale: 0.35, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 0.45, opacity: 0 }
                }
                transition={
                  prefersReducedMotion ? { duration: 0 } : springs.overshoot
                }
                onClick={handleClear}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  setClearPressed(true)
                }}
                onPointerUp={() => setClearPressed(false)}
                onPointerLeave={() => setClearPressed(false)}
                onPointerCancel={() => setClearPressed(false)}
                aria-label="Clear input"
                className="hit-area-44 inline-flex size-5 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_12%,transparent)] hover:text-(--color-fg) focus-visible:outline-2 focus-visible:outline-(--color-accent) motion-reduce:!transition-none motion-reduce:!transform-none"
                style={{
                  transform:
                    clearPressed && !prefersReducedMotion
                      ? "scale(0.8)"
                      : "scale(1)",
                  transition: prefersReducedMotion
                    ? "none"
                    : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 180ms ease, color 180ms ease`,
                }}
              >
                <X className="size-3.5" />
              </motion.button>
            )}
          </AnimatePresence>

          {trailingElement && (
            <span className="inline-flex shrink-0 items-center">
              {trailingElement}
            </span>
          )}
        </div>

        <AnimatePresence initial={false} mode="wait">
          {error ? (
            <motion.p
              key="error"
              id={messageId}
              role="alert"
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }
              }
              transition={springs.overshoot}
              className="flex items-center gap-1.5 text-xs text-(--color-error)"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </motion.p>
          ) : hint ? (
            <p
              key="hint"
              id={messageId}
              className="text-xs text-(--color-muted)"
            >
              {hint}
            </p>
          ) : null}
        </AnimatePresence>
      </div>
    )
  }
)
SmoothInput.displayName = "SmoothInput"
