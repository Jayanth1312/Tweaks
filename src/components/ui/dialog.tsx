import * as React from "react"
import { createPortal } from "react-dom"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useMounted } from "@/hooks/use-mounted"
import { useRestoreFocus, useScrollLock } from "@/hooks/use-overlay"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const BOUNCE_ENTER = {
  type: "spring",
  stiffness: 440,
  damping: 22,
  mass: 0.85,
} as const

const SNAPPY_EXIT = {
  type: "spring",
  stiffness: 520,
  damping: 36,
  mass: 0.75,
} as const

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not(:disabled):not([tabindex="-1"])',
  'input:not(:disabled):not([tabindex="-1"])',
  'select:not(:disabled):not([tabindex="-1"])',
  'textarea:not(:disabled):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(", ")

interface DialogContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  titleId: string
  descriptionId: string
  triggerRef: React.RefObject<HTMLElement | null>
  setTriggerRef: (node: HTMLElement | null) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

export interface DialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Dialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) {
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
    <DialogContext.Provider
      value={{ open, setOpen, titleId, descriptionId, triggerRef, setTriggerRef }}
    >
      {children}
    </DialogContext.Provider>
  )
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

export interface DialogTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const DialogTrigger = React.forwardRef<
  HTMLButtonElement,
  DialogTriggerProps
>(function DialogTrigger(
  { asChild = false, onClick, children, ...props },
  forwardedRef
) {
  const ctx = React.useContext(DialogContext)
  if (!ctx) {
    throw new Error("DialogTrigger must be used within a Dialog")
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
        ctx.setOpen(true)
        onClick?.(e)
      }}
      {...props}
    >
      {children}
    </Comp>
  )
})

export interface DialogCloseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
}

export const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose({ asChild = false, onClick, children, ...props }, ref) {
    const ctx = React.useContext(DialogContext)
    if (!ctx) {
      throw new Error("DialogClose must be used within a Dialog")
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

const dialogContentVariants = cva(
  [
    "squircle-corners relative flex w-full flex-col overflow-hidden overscroll-contain rounded-[24px]",
    "border-[0.5px] border-(--color-border-strong)/70 bg-(--color-panel-float) p-5 sm:p-6 text-(--color-fg) outline-none",
    "shadow-[0_4px_12px_rgb(0_0_0/0.06),0_20px_48px_-8px_rgb(0_0_0/0.16)] dark:shadow-[0_24px_56px_-8px_rgb(0_0_0/0.7)]",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
)

export interface DialogContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogContentVariants> {
  /** Renders the top-right squircle close button (default true). */
  showCloseButton?: boolean
  /** Closes the dialog when clicking the dimmed backdrop (default true). */
  closeOnBackdropClick?: boolean
  /** Closes the dialog when pressing Escape (default true). */
  closeOnEscape?: boolean
  /** Uses alertdialog semantics for confirmation prompts (default 'dialog'). */
  role?: "dialog" | "alertdialog"
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  function DialogContent(
    {
      size = "md",
      showCloseButton = true,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      role = "dialog",
      className,
      children,
      ...props
    },
    forwardedRef
  ) {
    const ctx = React.useContext(DialogContext)
    if (!ctx) {
      throw new Error("DialogContent must be used within a Dialog")
    }

    const { open, setOpen, titleId, descriptionId, triggerRef } = ctx
    const mounted = useMounted()
    const reduceMotion = useReducedMotion() ?? false
    const panelRef = React.useRef<HTMLDivElement | null>(null)
    const [nudging, setNudging] = React.useState(false)
    const nudgeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
      null
    )

    useScrollLock(open)
    useRestoreFocus(open, triggerRef)

    React.useEffect(() => {
      return () => {
        if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current)
      }
    }, [])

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
        if (e.key === "Escape" && closeOnEscape) {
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
    }, [open, setOpen, closeOnEscape])

    if (!mounted) return null

    const handleBackdropClick = () => {
      if (closeOnBackdropClick) {
        playClickSound()
        setOpen(false)
      } else if (!reduceMotion) {
        setNudging(true)
        if (nudgeTimerRef.current) clearTimeout(nudgeTimerRef.current)
        nudgeTimerRef.current = setTimeout(() => setNudging(false), 260)
      }
    }

    return createPortal(
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={handleBackdropClick}
              className="fixed inset-0 touch-manipulation bg-black/35 backdrop-blur-[2px] dark:bg-black/60"
            />

            <motion.div
              ref={(node) => {
                panelRef.current = node
                assignRef(forwardedRef, node)
              }}
              role={role}
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              tabIndex={-1}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.93, y: 12 }
              }
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : nudging
                    ? { opacity: 1, scale: [1, 1.015, 0.99, 1], y: 0 }
                    : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.96,
                      y: 6,
                      transition: SNAPPY_EXIT,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0.01 }
                  : nudging
                    ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                    : BOUNCE_ENTER
              }
              className={cn(
                dialogContentVariants({ size }),
                "max-h-[calc(100dvh-2rem)]",
                className
              )}
              {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
            >
              {showCloseButton && (
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={() => {
                    playClickSound()
                    setOpen(false)
                  }}
                  className={cn(
                    "hit-area-44 squircle-corners absolute top-4 end-4 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-(--color-muted) transition-[background-color,color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out) touch-manipulation",
                    "[@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] [@media(hover:hover)]:hover:text-(--color-fg) active:scale-[0.92]",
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

export function DialogHeader({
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

export function DialogTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const ctx = React.useContext(DialogContext)
  return (
    <h2
      id={ctx?.titleId}
      className={cn(
        "text-base leading-tight font-medium tracking-tight text-balance text-(--color-fg)",
        className
      )}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  const ctx = React.useContext(DialogContext)
  return (
    <p
      id={ctx?.descriptionId}
      className={cn(
        "text-sm leading-relaxed text-pretty text-(--color-muted)",
        className
      )}
      {...props}
    />
  )
}

export function DialogBody({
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

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-5 flex flex-wrap items-center justify-end gap-2",
        className
      )}
      {...props}
    />
  )
}
