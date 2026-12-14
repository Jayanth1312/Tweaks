import * as React from "react"
import { Check } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

interface DropdownContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  menuId: string
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null)

interface DropdownListContextValue {
  activeId: string | null
  setActiveId: (id: string | null) => void
  flashHighlight: () => void
}

const DropdownListContext =
  React.createContext<DropdownListContextValue | null>(null)

export interface DropdownProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

export function Dropdown({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DropdownProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const menuId = React.useId()

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next)
      }
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open, setOpen])

  return (
    <DropdownContext.Provider value={{ open, setOpen, triggerRef, menuId }}>
      <div ref={rootRef} className="relative inline-flex">
        {children}
      </div>
    </DropdownContext.Provider>
  )
}

export interface DropdownTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function DropdownTrigger({
  className,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  children,
  ...props
}: DropdownTriggerProps) {
  const ctx = React.useContext(DropdownContext)
  const prefersReducedMotion = useReducedMotion()
  const [pressed, setPressed] = React.useState(false)
  if (!ctx) {
    throw new Error("DropdownTrigger must be used within a Dropdown")
  }

  return (
    <button
      ref={ctx.triggerRef}
      type="button"
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.menuId}
      onClick={(e) => {
        playClickSound()
        ctx.setOpen(!ctx.open)
        onClick?.(e)
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" && !ctx.open) {
          e.preventDefault()
          playClickSound()
          ctx.setOpen(true)
        }
        onKeyDown?.(e)
      }}
      onPointerDown={(e) => {
        if (!props.disabled) setPressed(true)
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
        "squircle-corners inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-3.5 text-sm font-medium text-(--color-fg) select-none touch-manipulation",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        "disabled:pointer-events-none disabled:opacity-45",
        "motion-reduce:!transition-none motion-reduce:!transform-none",
        className
      )}
      style={{
        transform:
          pressed && !props.disabled && !prefersReducedMotion
            ? "scaleX(1.025) scaleY(0.935)"
            : "scaleX(1) scaleY(1)",
        background: ctx.open
          ? "color-mix(in srgb, var(--color-fg) 8%, transparent)"
          : "transparent",
        boxShadow: `inset 0 0 0 1.5px ${
          ctx.open
            ? "color-mix(in srgb, var(--color-fg) 28%, transparent)"
            : "var(--color-border-strong)"
        }`,
        transition: prefersReducedMotion
          ? "none"
          : "transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease, box-shadow 180ms ease",
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  )
}

export interface DropdownContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end"
  side?: "bottom" | "top"
}

export function DropdownContent({
  align = "start",
  side = "bottom",
  className,
  children,
  onPointerLeave,
  onBlur,
  ...props
}: DropdownContentProps) {
  const ctx = React.useContext(DropdownContext)
  const prefersReducedMotion = useReducedMotion()
  const menuRef = React.useRef<HTMLDivElement | null>(null)
  const highlightRef = React.useRef<HTMLSpanElement | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [prevOpen, setPrevOpen] = React.useState(false)

  if (!ctx) {
    throw new Error("DropdownContent must be used within a Dropdown")
  }

  if (prevOpen !== ctx.open) {
    setPrevOpen(ctx.open)
    if (!ctx.open && activeId !== null) {
      setActiveId(null)
    }
  }

  React.useEffect(() => {
    if (!ctx.open) return
    const firstItem = menuRef.current?.querySelector<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)'
    )
    firstItem?.focus()
  }, [ctx.open])

  // Slide the single shared highlight across items cleanly.
  useIsomorphicLayoutEffect(() => {
    const highlight = highlightRef.current
    const row = activeId ? document.getElementById(activeId) : null
    if (!highlight) return
    if (!row || !menuRef.current?.contains(row)) {
      highlight.style.opacity = "0"
      highlight.removeAttribute("data-destructive")
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    if (row.getAttribute("data-destructive") === "true") {
      highlight.setAttribute("data-destructive", "")
    } else {
      highlight.removeAttribute("data-destructive")
    }
    highlight.style.translate = `0 ${row.offsetTop}px`
    highlight.style.height = `${row.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [activeId, ctx.open])

  const flashHighlight = React.useCallback(() => {
    const highlight = highlightRef.current
    if (!highlight || prefersReducedMotion) return
    highlight.setAttribute("data-running", "")
    window.setTimeout(() => highlight.removeAttribute("data-running"), 120)
  }, [prefersReducedMotion])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)'
      ) ?? []
    )
    if (items.length === 0) return

    const currentIndex = items.findIndex((el) => el === document.activeElement)
    let nextItem: HTMLButtonElement | undefined
    if (e.key === "ArrowDown") {
      e.preventDefault()
      nextItem = items[(currentIndex + 1) % items.length]
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      nextItem = items[(currentIndex - 1 + items.length) % items.length]
    } else if (e.key === "Home") {
      e.preventDefault()
      nextItem = items[0]
    } else if (e.key === "End") {
      e.preventDefault()
      nextItem = items[items.length - 1]
    }
    if (nextItem) {
      nextItem.focus()
      if (nextItem.id) setActiveId(nextItem.id)
    }
  }

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0"

  const sideClass = side === "top" ? "bottom-full mb-2" : "top-full mt-2"

  return (
    <DropdownListContext.Provider
      value={{ activeId, setActiveId, flashHighlight }}
    >
      <AnimatePresence>
        {ctx.open && (
          <motion.div
            ref={menuRef}
            id={ctx.menuId}
            role="menu"
            onKeyDown={handleKeyDown}
            onPointerLeave={(e) => {
              setActiveId(null)
              onPointerLeave?.(e)
            }}
            onBlur={(e) => {
              if (!menuRef.current?.contains(e.relatedTarget as Node | null)) {
                setActiveId(null)
              }
              onBlur?.(e)
            }}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: side === "top" ? 6 : -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: side === "top" ? 4 : -4 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
            }
            style={{
              transformOrigin: side === "top" ? "bottom center" : "top center",
            }}
            className={cn(
              "squircle-corners absolute z-50 min-w-52 max-w-[calc(100vw-2rem)] rounded-[16px] border border-(--color-border) bg-(--color-panel-float) p-1.5",
              "shadow-[0_2px_6px_rgb(0_0_0/0.04),0_12px_28px_-4px_rgb(0_0_0/0.12)] dark:shadow-[0_12px_32px_-4px_rgb(0_0_0/0.55)]",
              sideClass,
              alignClass,
              className
            )}
            {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
          >
            <span
              ref={highlightRef}
              aria-hidden="true"
              data-slot="dropdown-highlight"
              className={cn(
                "squircle-corners pointer-events-none absolute inset-x-1.5 top-0 z-0 rounded-[10px] opacity-0",
                "bg-(--color-surface-2)/90 data-destructive:bg-(--color-error)/10",
                "transition-[translate,height,opacity,background-color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity,background-color]",
                "data-running:scale-[0.99]"
              )}
            />
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </DropdownListContext.Provider>
  )
}

export interface DropdownItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode
  shortcut?: React.ReactNode
  destructive?: boolean
  closeOnSelect?: boolean
}

export function DropdownItem({
  icon,
  shortcut,
  destructive = false,
  closeOnSelect = true,
  disabled = false,
  className,
  children,
  id,
  onClick,
  onPointerMove,
  onFocus,
  ...props
}: DropdownItemProps) {
  const ctx = React.useContext(DropdownContext)
  const listCtx = React.useContext(DropdownListContext)
  const generatedId = React.useId()
  const itemId = id ?? generatedId

  return (
    <button
      id={itemId}
      type="button"
      role="menuitem"
      disabled={disabled}
      data-destructive={destructive || undefined}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (e.pointerType === "touch") return
        if (!disabled && listCtx && listCtx.activeId !== itemId) {
          playHoverSound()
          listCtx.setActiveId(itemId)
        }
      }}
      onFocus={(e) => {
        onFocus?.(e)
        if (!disabled && listCtx && e.currentTarget.matches(":focus-visible")) {
          listCtx.setActiveId(itemId)
        }
      }}
      onClick={(e) => {
        if (disabled) return
        playClickSound()
        listCtx?.flashHighlight()
        onClick?.(e)
        if (closeOnSelect) {
          ctx?.setOpen(false)
          ctx?.triggerRef.current?.focus()
        }
      }}
      className={cn(
        "squircle-corners relative z-10 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-sm transition-[color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out) active:scale-[0.98] select-none touch-manipulation",
        "focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-45",
        destructive ? "text-(--color-error)" : "text-(--color-fg)",
        className
      )}
      {...props}
    >
      {icon && (
        <span
          className={cn(
            "inline-flex size-4 shrink-0 items-center justify-center",
            destructive ? "text-(--color-error)" : "text-(--color-muted)"
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate leading-4">{children}</span>
      {shortcut && (
        <span className="ml-auto inline-flex min-w-5 shrink-0 items-center justify-center font-mono text-[11px] leading-none text-(--color-subtle)">
          {shortcut}
        </span>
      )}
    </button>
  )
}

export interface DropdownCheckboxItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function DropdownCheckboxItem({
  checked = false,
  onCheckedChange,
  disabled = false,
  className,
  children,
  id,
  onClick,
  onPointerMove,
  onFocus,
  ...props
}: DropdownCheckboxItemProps) {
  const prefersReducedMotion = useReducedMotion()
  const listCtx = React.useContext(DropdownListContext)
  const [pressed, setPressed] = React.useState(false)
  const generatedId = React.useId()
  const itemId = id ?? generatedId

  return (
    <button
      id={itemId}
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      disabled={disabled}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (e.pointerType === "touch") return
        if (!disabled && listCtx && listCtx.activeId !== itemId) {
          playHoverSound()
          listCtx.setActiveId(itemId)
        }
      }}
      onFocus={(e) => {
        onFocus?.(e)
        if (!disabled && listCtx && e.currentTarget.matches(":focus-visible")) {
          listCtx.setActiveId(itemId)
        }
      }}
      onClick={(e) => {
        if (disabled) return
        playClickSound()
        listCtx?.flashHighlight()
        onCheckedChange?.(!checked)
        onClick?.(e)
      }}
      onPointerDown={() => {
        if (!disabled) setPressed(true)
      }}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      className={cn(
        "squircle-corners relative z-10 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-sm text-(--color-fg) transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out) select-none touch-manipulation",
        "focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-45",
        className
      )}
      {...props}
    >
      <span
        className="squircle-corners inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] motion-reduce:!transition-none motion-reduce:!transform-none"
        style={{
          transform:
            pressed && !disabled && !prefersReducedMotion
              ? "scale(0.84)"
              : "scale(1)",
          background: checked ? "var(--color-fg)" : "transparent",
          color: "var(--color-bg)",
          boxShadow: checked
            ? "none"
            : "inset 0 0 0 1.5px var(--color-border-strong)",
          transition: prefersReducedMotion
            ? "none"
            : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
        }}
        aria-hidden="true"
      >
        <span
          className="inline-flex items-center justify-center motion-reduce:!transition-none"
          style={{
            transform: `scale(${
              checked
                ? pressed && !disabled && !prefersReducedMotion
                  ? 0.75
                  : 1
                : 0
            })`,
            transition: prefersReducedMotion
              ? "none"
              : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}`,
          }}
        >
          <Check className="size-3 stroke-[2.5]" />
        </span>
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </button>
  )
}

export function DropdownLabel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative z-10 px-2.5 py-1.5 text-[11px] font-medium tracking-wider text-(--color-subtle) uppercase select-none",
        className
      )}
      {...props}
    />
  )
}

export function DropdownSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      className={cn("relative z-10 my-1 h-0 border-t border-(--color-border)", className)}
      {...props}
    />
  )
}
