import * as React from "react"
import { Plus } from "lucide-react"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"

const OPEN_HEIGHT_SPRING = {
  type: "spring",
  stiffness: 300,
  damping: 23,
  mass: 0.9,
} as const

const CLOSE_HEIGHT_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 37,
  mass: 0.85,
} as const

const CONTENT_OPEN_SPRING = {
  type: "spring",
  stiffness: 340,
  damping: 21,
  mass: 0.85,
} as const

const CONTENT_CLOSE_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.85,
} as const

const ICON_BOUNCE_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 18,
  mass: 0.78,
} as const

interface AccordionContextValue {
  openValues: string[]
  toggleItem: (value: string) => void
  variant: "separated" | "flush"
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null)

interface AccordionItemContextValue {
  value: string
  isOpen: boolean
  disabled: boolean
  triggerId: string
  contentId: string
}

const AccordionItemContext =
  React.createContext<AccordionItemContextValue | null>(null)

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: "single" | "multiple"
  collapsible?: boolean
  value?: string | string[]
  defaultValue?: string | string[]
  onValueChange?: (value: string | string[]) => void
  variant?: "separated" | "flush"
}

function normalizeValues(val: string | string[] | undefined): string[] {
  if (val === undefined) return []
  return Array.isArray(val) ? val : [val]
}

export function Accordion({
  type = "single",
  collapsible = true,
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = "flush",
  className,
  children,
  ...props
}: AccordionProps) {
  const [internalValues, setInternalValues] = React.useState<string[]>(() =>
    normalizeValues(defaultValue)
  )
  const isControlled = controlledValue !== undefined
  const openValues = isControlled
    ? normalizeValues(controlledValue)
    : internalValues

  const toggleItem = React.useCallback(
    (itemValue: string) => {
      const isOpen = openValues.includes(itemValue)
      let nextValues: string[]

      if (type === "single") {
        if (isOpen) {
          nextValues = collapsible ? [] : openValues
        } else {
          nextValues = [itemValue]
        }
      } else {
        nextValues = isOpen
          ? openValues.filter((v) => v !== itemValue)
          : [...openValues, itemValue]
      }

      if (!isControlled) {
        setInternalValues(nextValues)
      }

      if (onValueChange) {
        onValueChange(type === "single" ? (nextValues[0] ?? "") : nextValues)
      }
    },
    [collapsible, isControlled, onValueChange, openValues, type]
  )

  return (
    <AccordionContext.Provider value={{ openValues, toggleItem, variant }}>
      <div
        data-variant={variant}
        className={cn(
          "flex w-full flex-col",
          variant === "separated"
            ? "gap-2.5"
            : "divide-y divide-(--color-border)",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export interface AccordionItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  disabled?: boolean
}

export function AccordionItem({
  value,
  disabled = false,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const ctx = React.useContext(AccordionContext)
  if (!ctx) {
    throw new Error("AccordionItem must be used within an Accordion")
  }

  const baseId = React.useId()
  const isOpen = ctx.openValues.includes(value)

  return (
    <AccordionItemContext.Provider
      value={{
        value,
        isOpen,
        disabled,
        triggerId: `${baseId}-trigger`,
        contentId: `${baseId}-content`,
      }}
    >
      <div
        data-state={isOpen ? "open" : "closed"}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "bg-transparent transition-[background-color,box-shadow] duration-(--motion-dur-base) ease-(--motion-ease-out)",
          ctx.variant === "separated" &&
            "squircle-corners rounded-[16px]",
          ctx.variant === "separated" &&
            (isOpen
              ? "bg-[color-mix(in_srgb,var(--color-fg)_5%,transparent)] shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-fg)_26%,transparent)]"
              : "shadow-[inset_0_0_0_1.5px_var(--color-border)] hover:shadow-[inset_0_0_0_1.5px_var(--color-border-strong)]"),
          className
        )}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  )
}

export interface AccordionTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function AccordionTrigger({
  className,
  style,
  children,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  ...props
}: AccordionTriggerProps) {
  const accordion = React.useContext(AccordionContext)
  const item = React.useContext(AccordionItemContext)
  const prefersReducedMotion = useReducedMotion()
  const [pressed, setPressed] = React.useState(false)

  if (!accordion || !item) {
    throw new Error("AccordionTrigger must be used within an AccordionItem")
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (item.disabled) return
    playClickSound()
    accordion.toggleItem(item.value)
    onClick?.(e)
  }

  return (
    <button
      id={item.triggerId}
      type="button"
      aria-expanded={item.isOpen}
      aria-controls={item.contentId}
      disabled={item.disabled}
      onClick={handleClick}
      onPointerDown={(e) => {
        if (!item.disabled) setPressed(true)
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
        "group/trigger flex w-full min-h-12 cursor-pointer items-center justify-between gap-4 text-left text-sm font-medium text-(--color-fg) transition-colors select-none touch-manipulation",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-inset",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
        accordion.variant === "separated"
          ? "squircle-corners rounded-[16px] px-4 py-3.5"
          : "px-1 py-3.5",
        className
      )}
      style={{ WebkitTapHighlightColor: "transparent", ...style }}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={{
          rotate: item.isOpen ? 45 : 0,
          scale: pressed && !item.disabled && !prefersReducedMotion ? 0.84 : 1,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : pressed
              ? springs.press
              : ICON_BOUNCE_SPRING
        }
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-full"
        style={{
          background: item.isOpen ? "var(--color-fg)" : "transparent",
          color: item.isOpen ? "var(--color-bg)" : "var(--color-muted)",
          boxShadow: item.isOpen
            ? "none"
            : "inset 0 0 0 1.5px var(--color-border-strong)",
          transition: prefersReducedMotion
            ? "none"
            : "background-color 220ms ease, color 220ms ease, box-shadow 220ms ease",
        }}
      >
        <Plus className="size-3.5" />
      </motion.span>
    </button>
  )
}

export interface AccordionContentProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function AccordionContent({
  className,
  style,
  children,
  ...props
}: AccordionContentProps) {
  const accordion = React.useContext(AccordionContext)
  const item = React.useContext(AccordionItemContext)
  const prefersReducedMotion = useReducedMotion()

  if (!accordion || !item) {
    throw new Error("AccordionContent must be used within an AccordionItem")
  }

  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const heightMV = useMotionValue<number | string>(item.isOpen ? "auto" : 0)
  const isFirstRenderRef = React.useRef(true)
  const animIdRef = React.useRef(0)
  const controlsRef = React.useRef<ReturnType<typeof animate> | null>(null)

  React.useEffect(() => {
    return () => {
      controlsRef.current?.stop()
    }
  }, [])

  React.useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const animId = ++animIdRef.current
    const measured = innerRef.current?.getBoundingClientRect().height ?? 0

    if (prefersReducedMotion) {
      controlsRef.current?.stop()
      controlsRef.current = null
      heightMV.jump(item.isOpen ? "auto" : 0)
      return
    }

    if (heightMV.get() === "auto") {
      heightMV.jump(measured)
    }

    if (item.isOpen) {
      controlsRef.current = animate(heightMV, measured, {
        ...OPEN_HEIGHT_SPRING,
        onComplete: () => {
          if (animIdRef.current === animId) {
            controlsRef.current = null
            heightMV.jump("auto")
          }
        },
      })
    } else {
      controlsRef.current = animate(heightMV, 0, {
        ...CLOSE_HEIGHT_SPRING,
        onComplete: () => {
          if (animIdRef.current === animId) {
            controlsRef.current = null
          }
        },
      })
    }
  }, [heightMV, item.isOpen, prefersReducedMotion])

  return (
    <motion.div
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      aria-hidden={!item.isOpen}
      inert={!item.isOpen}
      style={{ height: heightMV, overflow: "hidden" }}
    >
      <motion.div
        ref={innerRef}
        initial={false}
        animate={
          item.isOpen
            ? { y: 0, scale: 1, opacity: 1 }
            : { y: -5, scale: 0.985, opacity: 0 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : item.isOpen
              ? {
                  y: CONTENT_OPEN_SPRING,
                  scale: CONTENT_OPEN_SPRING,
                  opacity: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                }
              : {
                  y: CONTENT_CLOSE_SPRING,
                  scale: CONTENT_CLOSE_SPRING,
                  opacity: { duration: 0.18, ease: [0.4, 0, 1, 1] },
                }
        }
        style={{ transformOrigin: "top center", ...style }}
        className={cn(
          "text-sm leading-relaxed text-(--color-muted)",
          accordion.variant === "separated"
            ? "px-4 pb-4 pt-0"
            : "px-1 pb-4 pt-0",
          className
        )}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}
