import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const TAB_INDICATOR_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 30,
} as const

interface TabsContextValue {
  value: string
  setValue: (value: string) => void
  variant: "segmented" | "underline" | "pills"
  size: "sm" | "md"
  baseId: string
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  variant?: "segmented" | "underline" | "pills"
  size?: "sm" | "md"
}

export function Tabs({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  variant = "segmented",
  size = "md",
  className,
  children,
  ...props
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const isControlled = controlledValue !== undefined
  const activeValue = isControlled ? controlledValue : internalValue
  const baseId = React.useId()

  const setValue = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setInternalValue(next)
      }
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  return (
    <TabsContext.Provider
      value={{ value: activeValue, setValue, variant, size, baseId }}
    >
      <div className={cn("flex w-full flex-col gap-3", className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

interface IndicatorRect {
  left: number
  top: number
  width: number
  height: number
  animate: boolean
}

export function TabsList({
  className,
  onKeyDown,
  children,
  ...props
}: TabsListProps) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) {
    throw new Error("TabsList must be used within Tabs")
  }
  const prefersReducedMotion = useReducedMotion() ?? false
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const prevValueRef = React.useRef(ctx.value)
  const [indicator, setIndicator] = React.useState<IndicatorRect | null>(null)

  const measure = React.useCallback(
    (animate: boolean) => {
      const list = listRef.current
      if (!list) return
      const triggers = Array.from(
        list.querySelectorAll<HTMLElement>('[role="tab"]')
      )
      const activeEl = triggers.find((el) => el.dataset.value === ctx.value)
      if (!activeEl) {
        setIndicator(null)
        return
      }
      // Normalize by ancestor CSS transform scale so mounting inside scaled
      // containers (e.g. entrance springs) still produces exact local pixels.
      const listRect = list.getBoundingClientRect()
      const activeRect = activeEl.getBoundingClientRect()
      const scaleX =
        list.offsetWidth > 0 && listRect.width > 0
          ? listRect.width / list.offsetWidth
          : 1
      const scaleY =
        list.offsetHeight > 0 && listRect.height > 0
          ? listRect.height / list.offsetHeight
          : 1
      setIndicator({
        left: (activeRect.left - listRect.left) / scaleX - list.clientLeft,
        top: (activeRect.top - listRect.top) / scaleY - list.clientTop,
        width: activeRect.width / scaleX,
        height: activeRect.height / scaleY,
        animate,
      })
    },
    [ctx.value]
  )

  React.useLayoutEffect(() => {
    const valueChanged = prevValueRef.current !== ctx.value
    prevValueRef.current = ctx.value
    measure(valueChanged)
  }, [ctx.value, ctx.size, ctx.variant, measure])

  React.useEffect(() => {
    const list = listRef.current
    if (!list) return

    let cancelled = false
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!cancelled) measure(false)
          })
        : null

    if (observer) {
      observer.observe(list)
      list.querySelectorAll<HTMLElement>('[role="tab"]').forEach((el) => {
        observer.observe(el)
      })
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure(false)
      })
    }

    return () => {
      cancelled = true
      observer?.disconnect()
    }
  }, [measure, children])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return

    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"]
    if (!keys.includes(e.key)) return

    const triggers = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="tab"]:not(:disabled)'
      ) ?? []
    )
    if (triggers.length === 0) return

    const currentIndex = triggers.findIndex(
      (el) => el === document.activeElement
    )
    if (currentIndex === -1) return

    e.preventDefault()
    let nextIndex = currentIndex
    if (e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % triggers.length
    } else if (e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + triggers.length) % triggers.length
    } else if (e.key === "Home") {
      nextIndex = 0
    } else if (e.key === "End") {
      nextIndex = triggers.length - 1
    }

    const target = triggers[nextIndex]
    target.focus()
    const nextValue = target.dataset.value
    if (nextValue !== undefined) {
      playClickSound()
      ctx.setValue(nextValue)
    }
  }

  const indicatorTransition =
    prefersReducedMotion || !indicator?.animate
      ? { duration: 0 }
      : TAB_INDICATOR_SPRING

  const indicatorTarget = indicator
    ? ctx.variant === "underline"
      ? {
          x: indicator.left + 4,
          y: indicator.top + indicator.height - 1,
          width: Math.max(0, indicator.width - 8),
          height: 2,
        }
      : {
          x: indicator.left,
          y: indicator.top,
          width: indicator.width,
          height: indicator.height,
        }
    : null

  return (
    <div
      ref={listRef}
      role="tablist"
      onKeyDown={handleKeyDown}
      className={cn(
        "relative inline-flex items-center",
        ctx.variant === "segmented" &&
          "squircle-corners rounded-[14px] border border-(--color-border) bg-[color-mix(in_srgb,var(--color-fg)_4%,transparent)] p-1",
        ctx.variant === "underline" &&
          "w-full gap-1 border-b border-(--color-border)",
        ctx.variant === "pills" && "gap-1.5",
        className
      )}
      {...props}
    >
      {indicatorTarget && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={indicatorTarget}
          transition={indicatorTransition}
          className={cn(
            "pointer-events-none absolute top-0 left-0 z-0",
            ctx.variant === "segmented" && [
              "squircle-corners bg-(--color-bg) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-fg)_16%,transparent),0_1px_2px_rgb(0_0_0/0.06)]",
              ctx.size === "sm" ? "rounded-[8px]" : "rounded-[9px]",
            ],
            ctx.variant === "pills" && [
              "squircle-corners bg-(--color-surface-2)",
              ctx.size === "sm" ? "rounded-[8px]" : "rounded-[9px]",
            ],
            ctx.variant === "underline" && "rounded-full bg-(--color-fg)"
          )}
        />
      )}
      {children}
    </div>
  )
}

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

export function TabsTrigger({
  value,
  disabled = false,
  className,
  children,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  ...props
}: TabsTriggerProps) {
  const ctx = React.useContext(TabsContext)
  const prefersReducedMotion = useReducedMotion()
  const [pressed, setPressed] = React.useState(false)
  if (!ctx) {
    throw new Error("TabsTrigger must be used within Tabs")
  }

  const isActive = ctx.value === value

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (!isActive) {
      playClickSound()
      ctx.setValue(value)
    }
    onClick?.(e)
  }

  return (
    <button
      id={`${ctx.baseId}-tab-${value}`}
      type="button"
      role="tab"
      aria-selected={isActive}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={isActive ? 0 : -1}
      data-value={value}
      data-state={isActive ? "active" : "inactive"}
      disabled={disabled}
      onClick={handleClick}
      onPointerDown={(e) => {
        if (!disabled) setPressed(true)
        onPointerDown?.(e)
      }}
      onPointerUp={(e) => {
        setPressed(false)
        onPointerUp?.(e)
      }}
      onPointerCancel={(e) => {
        setPressed(false)
        onPointerCancel?.(e)
      }}
      onPointerLeave={(e) => {
        setPressed(false)
        onPointerLeave?.(e)
      }}
      onBlur={(e) => {
        setPressed(false)
        onBlur?.(e)
      }}
      className={cn(
        "squircle-corners relative z-10 inline-flex cursor-pointer items-center justify-center font-medium leading-none whitespace-nowrap transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out) select-none touch-manipulation",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
        "motion-reduce:!transition-none",
        ctx.size === "sm"
          ? "h-8 rounded-[8px] px-2.5 text-xs"
          : "h-9 rounded-[9px] px-3.5 text-sm",
        isActive
          ? "text-(--color-fg)"
          : "text-(--color-muted) hover:text-(--color-fg)",
        className
      )}
      style={{
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    >
      <span
        className="relative z-10 inline-flex items-center justify-center gap-1.5 leading-none motion-reduce:!transition-none motion-reduce:!transform-none"
        style={{
          transform:
            pressed && !disabled && !prefersReducedMotion
              ? "scaleX(1.02) scaleY(0.94)"
              : "scaleX(1) scaleY(1)",
          transition: prefersReducedMotion
            ? "none"
            : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}`,
        }}
      >
        {children}
      </span>
    </button>
  )
}

export interface TabsContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export function TabsContent({
  value,
  className,
  children,
  ...props
}: TabsContentProps) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) {
    throw new Error("TabsContent must be used within Tabs")
  }

  if (ctx.value !== value) return null

  return (
    <div
      id={`${ctx.baseId}-panel-${value}`}
      role="tabpanel"
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      tabIndex={0}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
