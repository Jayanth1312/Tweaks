import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useMounted } from "@/hooks/use-mounted"
import { cn } from "@/lib/utils"

export type TooltipSide = "top" | "right" | "bottom" | "left"
export type TooltipAlign = "start" | "center" | "end"
export type TooltipVariant = "inverted" | "surface"

const VIEWPORT_MARGIN = 8
const WARMUP_WINDOW_MS = 450

interface TooltipWarmupContextValue {
  isWarm: () => boolean
  markOpen: () => void
  markClosed: () => void
}

const TooltipWarmupContext =
  React.createContext<TooltipWarmupContextValue | null>(null)

export interface TooltipProviderProps {
  /** Window in ms after closing a tooltip during which sibling tooltips open immediately. */
  skipDelayDuration?: number
  children: React.ReactNode
}

export function TooltipProvider({
  skipDelayDuration = WARMUP_WINDOW_MS,
  children,
}: TooltipProviderProps) {
  const openCountRef = React.useRef(0)
  const lastClosedAtRef = React.useRef(0)

  const value = React.useMemo<TooltipWarmupContextValue>(
    () => ({
      isWarm: () =>
        openCountRef.current > 0 ||
        Date.now() - lastClosedAtRef.current < skipDelayDuration,
      markOpen: () => {
        openCountRef.current += 1
      },
      markClosed: () => {
        openCountRef.current = Math.max(0, openCountRef.current - 1)
        lastClosedAtRef.current = Date.now()
      },
    }),
    [skipDelayDuration]
  )

  return (
    <TooltipWarmupContext.Provider value={value}>
      {children}
    </TooltipWarmupContext.Provider>
  )
}

interface TooltipContextValue {
  open: boolean
  instant: boolean
  tooltipId: string
  triggerRef: React.RefObject<HTMLElement | null>
  setTriggerRef: (node: HTMLElement | null) => void
  show: () => void
  hide: () => void
  closeImmediate: () => void
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null)

export interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Delay in ms before opening on hover/focus (default 350). */
  delayDuration?: number
  /** Shorthand content; when provided, children becomes the trigger automatically. */
  content?: React.ReactNode
  side?: TooltipSide
  align?: TooltipAlign
  sideOffset?: number
  variant?: TooltipVariant
  shortcut?: string
  contentClassName?: string
  children: React.ReactNode
}

export function Tooltip({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration = 350,
  content,
  side = "top",
  align = "center",
  sideOffset = 8,
  variant = "inverted",
  shortcut,
  contentClassName,
  children,
}: TooltipProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [instant, setInstant] = React.useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen

  const tooltipId = React.useId()
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const setTriggerRef = React.useCallback((node: HTMLElement | null) => {
    triggerRef.current = node
  }, [])
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const warmup = React.useContext(TooltipWarmupContext)

  const setOpenState = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const show = React.useCallback(() => {
    clearTimer()
    const warm = warmup?.isWarm() ?? false
    if (warm || delayDuration <= 0) {
      setInstant(warm)
      warmup?.markOpen()
      setOpenState(true)
      return
    }
    setInstant(false)
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      warmup?.markOpen()
      setOpenState(true)
    }, delayDuration)
  }, [clearTimer, delayDuration, setOpenState, warmup])

  const hide = React.useCallback(() => {
    clearTimer()
    setOpenState(false)
    warmup?.markClosed()
  }, [clearTimer, setOpenState, warmup])

  const closeImmediate = React.useCallback(() => {
    clearTimer()
    setInstant(true)
    setOpenState(false)
    warmup?.markClosed()
  }, [clearTimer, setOpenState, warmup])

  React.useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [clearTimer])

  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeImmediate()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, closeImmediate])

  return (
    <TooltipContext.Provider
      value={{
        open,
        instant,
        tooltipId,
        triggerRef,
        setTriggerRef,
        show,
        hide,
        closeImmediate,
      }}
    >
      {content !== undefined ? (
        <>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
          <TooltipContent
            side={side}
            align={align}
            sideOffset={sideOffset}
            variant={variant}
            shortcut={shortcut}
            className={contentClassName}
          >
            {content}
          </TooltipContent>
        </>
      ) : (
        children
      )}
    </TooltipContext.Provider>
  )
}

export interface TooltipTriggerProps
  extends React.HTMLAttributes<HTMLElement> {
  asChild?: boolean
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

export const TooltipTrigger = React.forwardRef<HTMLElement, TooltipTriggerProps>(
  function TooltipTrigger(
    {
      asChild = false,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      onPointerDown,
      children,
      className,
      ...props
    },
    forwardedRef
  ) {
    const ctx = React.useContext(TooltipContext)
    if (!ctx) {
      throw new Error("TooltipTrigger must be used within a Tooltip")
    }
    const lastTouchAtRef = React.useRef(0)

    const Comp = asChild ? Slot : "span"

    return (
      <Comp
        ref={(node: HTMLElement | null) => {
          ctx.setTriggerRef(node)
          assignRef(forwardedRef, node)
        }}
        aria-describedby={ctx.open ? ctx.tooltipId : undefined}
        onMouseEnter={(e: React.MouseEvent<HTMLElement>) => {
          if (Date.now() - lastTouchAtRef.current >= 800) {
            ctx.show()
          }
          onMouseEnter?.(e)
        }}
        onMouseLeave={(e: React.MouseEvent<HTMLElement>) => {
          ctx.hide()
          onMouseLeave?.(e)
        }}
        onFocus={(e: React.FocusEvent<HTMLElement>) => {
          if (Date.now() - lastTouchAtRef.current >= 800) {
            ctx.show()
          }
          onFocus?.(e)
        }}
        onBlur={(e: React.FocusEvent<HTMLElement>) => {
          ctx.hide()
          onBlur?.(e)
        }}
        onPointerDown={(e: React.PointerEvent<HTMLElement>) => {
          if (e.pointerType === "touch") {
            lastTouchAtRef.current = Date.now()
          }
          ctx.closeImmediate()
          onPointerDown?.(e)
        }}
        className={asChild ? className : cn("inline-flex", className)}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)

export interface TooltipContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  side?: TooltipSide
  align?: TooltipAlign
  sideOffset?: number
  variant?: TooltipVariant
  shortcut?: string
}

const SLIDE_OFFSET: Record<TooltipSide, { x?: number; y?: number }> = {
  top: { y: 4 },
  bottom: { y: -4 },
  left: { x: 4 },
  right: { x: -4 },
}

const ORIGIN_MAP: Record<TooltipSide, string> = {
  top: "bottom center",
  bottom: "top center",
  left: "right center",
  right: "left center",
}

export const TooltipContent = React.forwardRef<
  HTMLDivElement,
  TooltipContentProps
>(function TooltipContent(
  {
    side = "top",
    align = "center",
    sideOffset = 8,
    variant = "inverted",
    shortcut,
    className,
    children,
    style,
    ...props
  },
  forwardedRef
) {
  const ctx = React.useContext(TooltipContext)
  if (!ctx) {
    throw new Error("TooltipContent must be used within a Tooltip")
  }

  const reduceMotion = useReducedMotion() ?? false
  const mounted = useMounted()
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(
    null
  )
  const [resolvedSide, setResolvedSide] = React.useState<TooltipSide>(side)
  const [prevSide, setPrevSide] = React.useState<TooltipSide>(side)
  const tooltipElRef = React.useRef<HTMLDivElement | null>(null)

  if (side !== prevSide) {
    setPrevSide(side)
    setResolvedSide(side)
  }

  const updateCoords = React.useCallback(() => {
    const trigger = ctx.triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()

    let tooltipW = 100
    let tooltipH = 32
    if (tooltipElRef.current) {
      const tipRect = tooltipElRef.current.getBoundingClientRect()
      tooltipW = tipRect.width
      tooltipH = tipRect.height
    }

    let nextSide = side
    const spaceTop = rect.top
    const spaceBottom = window.innerHeight - rect.bottom
    const spaceLeft = rect.left
    const spaceRight = window.innerWidth - rect.right

    if (
      side === "top" &&
      spaceTop < tooltipH + sideOffset + VIEWPORT_MARGIN &&
      spaceBottom > spaceTop
    ) {
      nextSide = "bottom"
    } else if (
      side === "bottom" &&
      spaceBottom < tooltipH + sideOffset + VIEWPORT_MARGIN &&
      spaceTop > spaceBottom
    ) {
      nextSide = "top"
    } else if (
      side === "left" &&
      spaceLeft < tooltipW + sideOffset + VIEWPORT_MARGIN &&
      spaceRight > spaceLeft
    ) {
      nextSide = "right"
    } else if (
      side === "right" &&
      spaceRight < tooltipW + sideOffset + VIEWPORT_MARGIN &&
      spaceLeft > spaceRight
    ) {
      nextSide = "left"
    }

    setResolvedSide(nextSide)

    let top = 0
    let left = 0

    if (nextSide === "top" || nextSide === "bottom") {
      top =
        nextSide === "top"
          ? rect.top - sideOffset - tooltipH
          : rect.bottom + sideOffset
      if (align === "start") {
        left = rect.left
      } else if (align === "end") {
        left = rect.right - tooltipW
      } else {
        left = rect.left + rect.width / 2 - tooltipW / 2
      }
    } else {
      left =
        nextSide === "left"
          ? rect.left - sideOffset - tooltipW
          : rect.right + sideOffset
      if (align === "start") {
        top = rect.top
      } else if (align === "end") {
        top = rect.bottom - tooltipH
      } else {
        top = rect.top + rect.height / 2 - tooltipH / 2
      }
    }

    const maxLeft = Math.max(
      VIEWPORT_MARGIN,
      window.innerWidth - tooltipW - VIEWPORT_MARGIN
    )
    const maxTop = Math.max(
      VIEWPORT_MARGIN,
      window.innerHeight - tooltipH - VIEWPORT_MARGIN
    )

    setCoords({
      top: Math.min(Math.max(top, VIEWPORT_MARGIN), maxTop),
      left: Math.min(Math.max(left, VIEWPORT_MARGIN), maxLeft),
    })
  }, [ctx.triggerRef, side, align, sideOffset])

  React.useEffect(() => {
    if (!ctx.open) return
    updateCoords()
    let raf = 0
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        updateCoords()
      })
    }
    window.addEventListener("resize", schedule, { passive: true })
    window.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    })
    return () => {
      window.removeEventListener("resize", schedule)
      window.removeEventListener("scroll", schedule, true)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ctx.open, updateCoords])

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      tooltipElRef.current = node
      assignRef(forwardedRef, node)
      if (node) {
        requestAnimationFrame(() => updateCoords())
      }
    },
    [forwardedRef, updateCoords]
  )

  if (!mounted) return null

  const skipAnimation = reduceMotion || ctx.instant

  return createPortal(
    <AnimatePresence>
      {ctx.open && (
        <div
          ref={setRefs}
          id={ctx.tooltipId}
          role="tooltip"
          data-side={resolvedSide}
          style={{
            position: "fixed",
            top: coords ? coords.top : 0,
            left: coords ? coords.left : 0,
            visibility: coords ? "visible" : "hidden",
            zIndex: 50,
            pointerEvents: "none",
          }}
        >
          <motion.div
            initial={
              skipAnimation
                ? { opacity: 1, scale: 1, x: 0, y: 0 }
                : { opacity: 0, scale: 0.94, ...SLIDE_OFFSET[resolvedSide] }
            }
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, ...SLIDE_OFFSET[resolvedSide] }
            }
            transition={{
              duration: skipAnimation ? 0 : 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformOrigin: ORIGIN_MAP[resolvedSide],
              ...style,
            }}
            className={cn(
              "squircle-corners inline-flex items-center gap-2 whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs leading-tight font-medium select-none",
              variant === "inverted"
                ? "bg-(--color-fg) text-(--color-bg) shadow-[0_4px_14px_-2px_rgb(0_0_0/0.16)] dark:shadow-[0_6px_20px_-2px_rgb(0_0_0/0.5)]"
                : "border-[0.5px] border-(--color-border-strong) bg-(--color-panel-float) text-(--color-fg) shadow-[0_2px_6px_rgb(0_0_0/0.05),0_10px_24px_-4px_rgb(0_0_0/0.12)] dark:shadow-[0_12px_28px_-4px_rgb(0_0_0/0.55)]",
              className
            )}
            {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
          >
            <span>{children}</span>
            {shortcut && (
              <kbd
                className={cn(
                  "squircle-corners rounded-[5px] px-1 py-0.5 font-mono text-[10px] leading-none",
                  variant === "inverted"
                    ? "bg-(--color-bg)/15 text-(--color-bg)/80"
                    : "border border-(--color-border) bg-(--color-surface) text-(--color-muted)"
                )}
              >
                {shortcut}
              </kbd>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
})
