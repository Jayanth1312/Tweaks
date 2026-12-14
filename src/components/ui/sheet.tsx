import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"
import { X } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from "motion/react"
import { useMounted } from "@/hooks/use-mounted"
import { useRestoreFocus, useScrollLock } from "@/hooks/use-overlay"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

export type SheetSide = "right" | "left" | "bottom" | "top"

const BOUNCE_ENTER = {
  type: "spring",
  stiffness: 420,
  damping: 21,
  mass: 0.85,
} as const

const SNAPPY_EXIT = {
  type: "spring",
  stiffness: 500,
  damping: 36,
  mass: 0.75,
} as const

interface SheetContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  titleId: string
  descriptionId: string
  triggerRef: React.RefObject<HTMLElement | null>
  setTriggerRef: (node: HTMLElement | null) => void
}

const SheetContext = React.createContext<SheetContextValue | null>(null)

export interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Sheet({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: SheetProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen

  const titleId = React.useId()
  const descriptionId = React.useId()
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const setTriggerRef = React.useCallback((node: HTMLElement | null) => {
    triggerRef.current = node
  }, [])

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  return (
    <SheetContext.Provider
      value={{ open, setOpen, titleId, descriptionId, triggerRef, setTriggerRef }}
    >
      {children}
    </SheetContext.Provider>
  )
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

export interface SheetTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const SheetTrigger = React.forwardRef<
  HTMLButtonElement,
  SheetTriggerProps
>(function SheetTrigger(
  { asChild = false, onClick, children, ...props },
  forwardedRef
) {
  const ctx = React.useContext(SheetContext)
  if (!ctx) {
    throw new Error("SheetTrigger must be used within a Sheet")
  }

  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      ref={(node: HTMLButtonElement | null) => {
        ctx.setTriggerRef(node)
        assignRef(forwardedRef, node)
      }}
      type={asChild ? undefined : "button"}
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        playClickSound()
        ctx.setTriggerRef(e.currentTarget)
        ctx.setOpen(true)
        onClick?.(e)
      }}
      {...props}
    >
      {children}
    </Comp>
  )
})

export interface SheetCloseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const SheetClose = React.forwardRef<HTMLButtonElement, SheetCloseProps>(
  function SheetClose({ asChild = false, onClick, children, ...props }, ref) {
    const ctx = React.useContext(SheetContext)
    if (!ctx) {
      throw new Error("SheetClose must be used within a Sheet")
    }

    const Comp = asChild ? Slot : "button"

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          playClickSound()
          ctx.setOpen(false)
          onClick?.(e)
        }}
        {...props}
      >
        {children}
      </Comp>
    )
  }
)

export interface SheetContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Edge from which the sheet enters (default 'right'). */
  side?: SheetSide
  /** Insets the sheet from viewport edges so all 4 squircle corners show (default true). */
  floating?: boolean
  /** Enables swipe/drag-to-dismiss along the sheet's entry axis (default true). */
  dismissible?: boolean
  /** Renders the top-right squircle close button (default true). */
  showCloseButton?: boolean
  /** Closes when clicking the dimmed backdrop (default true). */
  closeOnBackdropClick?: boolean
}

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not(:disabled):not([tabindex="-1"])',
  'input:not(:disabled):not([tabindex="-1"])',
  'select:not(:disabled):not([tabindex="-1"])',
  'textarea:not(:disabled):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ")

function getSideMotion(side: SheetSide, reduceMotion: boolean) {
  if (reduceMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    }
  }
  switch (side) {
    case "left":
      return {
        initial: { x: "-104%", scale: 0.96, opacity: 0 },
        animate: { x: 0, scale: 1, opacity: 1 },
        exit: { x: "-104%", scale: 0.97, opacity: 0 },
      }
    case "bottom":
      return {
        initial: { y: "104%", scale: 0.96, opacity: 0 },
        animate: { y: 0, scale: 1, opacity: 1 },
        exit: { y: "104%", scale: 0.97, opacity: 0 },
      }
    case "top":
      return {
        initial: { y: "-104%", scale: 0.96, opacity: 0 },
        animate: { y: 0, scale: 1, opacity: 1 },
        exit: { y: "-104%", scale: 0.97, opacity: 0 },
      }
    case "right":
    default:
      return {
        initial: { x: "104%", scale: 0.96, opacity: 0 },
        animate: { x: 0, scale: 1, opacity: 1 },
        exit: { x: "104%", scale: 0.97, opacity: 0 },
      }
  }
}

function getLayoutClasses(side: SheetSide, floating: boolean): string {
  if (floating) {
    switch (side) {
      case "left":
        return "inset-y-3 start-3 w-[calc(100%-1.5rem)] max-w-sm rounded-[24px]"
      case "bottom":
        return "inset-x-3 bottom-3 mx-auto max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-lg rounded-[24px]"
      case "top":
        return "inset-x-3 top-3 mx-auto max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-lg rounded-[24px]"
      case "right":
      default:
        return "inset-y-3 end-3 w-[calc(100%-1.5rem)] max-w-sm rounded-[24px]"
    }
  }
  switch (side) {
    case "left":
      return "inset-y-0 start-0 w-full max-w-sm rounded-e-[24px]"
    case "bottom":
      return "inset-x-0 bottom-0 mx-auto max-h-[88dvh] w-full max-w-2xl rounded-t-[24px]"
    case "top":
      return "inset-x-0 top-0 mx-auto max-h-[88dvh] w-full max-w-2xl rounded-b-[24px]"
    case "right":
    default:
      return "inset-y-0 end-0 w-full max-w-sm rounded-s-[24px]"
  }
}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  function SheetContent(
    {
      side = "right",
      floating = true,
      dismissible = true,
      showCloseButton = true,
      closeOnBackdropClick = true,
      className,
      children,
      ...props
    },
    forwardedRef
  ) {
    const ctx = React.useContext(SheetContext)
    if (!ctx) {
      throw new Error("SheetContent must be used within a Sheet")
    }

    const { open, setOpen, titleId, descriptionId, triggerRef } = ctx
    const mounted = useMounted()
    const reduceMotion = useReducedMotion() ?? false
    const panelRef = React.useRef<HTMLDivElement | null>(null)

    useScrollLock(open)
    useRestoreFocus(open, triggerRef)

    React.useEffect(() => {
      if (!open) return
      const panel = panelRef.current
      if (!panel) return

      const raf = requestAnimationFrame(() => {
        const focusables =
          panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        if (focusables.length > 0) {
          focusables[0].focus()
        } else {
          panel.focus()
        }
      })

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault()
          playClickSound()
          setOpen(false)
          return
        }
        if (e.key === "Tab") {
          const focusables = Array.from(
            panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
          )
          if (focusables.length === 0) {
            e.preventDefault()
            return
          }
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }

      document.addEventListener("keydown", onKeyDown)
      return () => {
        cancelAnimationFrame(raf)
        document.removeEventListener("keydown", onKeyDown)
      }
    }, [open, setOpen])

    if (!mounted) return null

    const motionSpec = getSideMotion(side, reduceMotion)
    const isVertical = side === "bottom" || side === "top"
    const canDrag = dismissible && !reduceMotion

    const dragConstraints =
      side === "bottom"
        ? { top: 0 }
        : side === "top"
          ? { bottom: 0 }
          : side === "right"
            ? { left: 0 }
            : { right: 0 }

    const handleDragEnd = (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      const dist = isVertical ? info.offset.y : info.offset.x
      const vel = isVertical ? info.velocity.y : info.velocity.x
      const dismissTowardPositive = side === "bottom" || side === "right"
      const signedDist = dismissTowardPositive ? dist : -dist
      const signedVel = dismissTowardPositive ? vel : -vel

      if (signedDist > 96 || signedVel > 320) {
        playClickSound()
        ctx.setOpen(false)
      }
    }

    return createPortal(
      <AnimatePresence>
        {ctx.open && (
          <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={() => {
                if (closeOnBackdropClick) {
                  playClickSound()
                  ctx.setOpen(false)
                }
              }}
              className="fixed inset-0 touch-manipulation bg-black/35 backdrop-blur-[2px] dark:bg-black/60"
            />

            {/* Bouncy Squircle Sheet Panel */}
            <motion.div
              key={side}
              ref={(node) => {
                panelRef.current = node
                assignRef(forwardedRef, node)
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              tabIndex={-1}
              data-side={side}
              initial={motionSpec.initial}
              animate={motionSpec.animate}
              exit={{
                ...motionSpec.exit,
                transition: reduceMotion ? { duration: 0.01 } : SNAPPY_EXIT,
              }}
              transition={reduceMotion ? { duration: 0.01 } : BOUNCE_ENTER}
              drag={canDrag ? (isVertical ? "y" : "x") : false}
              dragConstraints={dragConstraints}
              dragElastic={0.14}
              dragSnapToOrigin
              onDragEnd={canDrag ? handleDragEnd : undefined}
              className={cn(
                "squircle-corners fixed flex flex-col overflow-hidden overscroll-contain border-[0.5px] border-(--color-border-strong)/70 bg-(--color-panel-float) p-5 sm:p-6 text-(--color-fg) outline-none",
                "shadow-[0_4px_12px_rgb(0_0_0/0.05),0_20px_48px_-8px_rgb(0_0_0/0.14)] dark:shadow-[0_24px_56px_-8px_rgb(0_0_0/0.65)]",
                getLayoutClasses(side, floating),
                side === "bottom" &&
                  !floating &&
                  "pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6",
                className
              )}
              {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
            >
              {isVertical && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mx-auto h-1 w-9 shrink-0 rounded-full bg-(--color-border-strong)",
                    side === "bottom" ? "-mt-2 mb-4" : "order-last mt-4 -mb-2"
                  )}
                />
              )}

              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close sheet"
                  onClick={() => {
                    playClickSound()
                    ctx.setOpen(false)
                  }}
                  className={cn(
                    "hit-area-44 squircle-corners absolute top-4 end-4 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-(--color-muted) transition-[background-color,color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out) touch-manipulation",
                    "[@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] [@media(hover:hover)]:hover:text-(--color-fg) active:scale-[0.94]",
                    "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
                  )}
                >
                  <X className="size-4" />
                </button>
              )}

              {children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    )
  }
)

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1.5 pe-8 text-start", className)}
      {...props}
    />
  )
}

export function SheetTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const ctx = React.useContext(SheetContext)
  return (
    <h2
      id={ctx?.titleId}
      className={cn(
        "text-base leading-tight font-medium tracking-tight text-(--color-fg)",
        className
      )}
      {...props}
    />
  )
}

export function SheetDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const ctx = React.useContext(SheetContext)
  return (
    <p
      id={ctx?.descriptionId}
      className={cn(
        "text-sm leading-relaxed text-(--color-muted)",
        className
      )}
      {...props}
    />
  )
}

export function SheetBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "no-scrollbar -mx-5 my-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-1 sm:-mx-6 sm:px-6",
        className
      )}
      {...props}
    />
  )
}

export function SheetFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-auto flex flex-wrap items-center justify-end gap-2 pt-2",
        className
      )}
      {...props}
    />
  )
}
