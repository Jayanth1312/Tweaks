import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, Search, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

interface SelectContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  value?: string
  onValueChange: (value: string, label?: string) => void
  selectedLabel?: string
  registerLabel: (value: string, label: string) => void
  disabled?: boolean
  error?: boolean
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
  listboxId: string
  searchQuery: string
  setSearchQuery: (q: string) => void
}

const SelectContext = React.createContext<SelectContextValue | null>(null)

interface SelectListContextValue {
  activeId: string | null
  setActiveId: (id: string | null) => void
  flashHighlight: () => void
}

const SelectListContext =
  React.createContext<SelectListContextValue | null>(null)

export interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  error?: boolean
  children: React.ReactNode
}

export function Select({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  error = false,
  children,
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [labels, setLabels] = React.useState<Record<string, string>>({})
  const [searchQuery, setSearchQuery] = React.useState("")
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const listboxId = React.useId()

  const isValueControlled = controlledValue !== undefined
  const value = isValueControlled ? controlledValue : internalValue

  const isOpenControlled = controlledOpen !== undefined
  const open = isOpenControlled ? controlledOpen : internalOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled && next) return
      if (!isOpenControlled) {
        setInternalOpen(next)
      }
      if (!next) {
        setSearchQuery("")
      }
      onOpenChange?.(next)
    },
    [disabled, isOpenControlled, onOpenChange]
  )

  const handleValueChange = React.useCallback(
    (nextValue: string, label?: string) => {
      if (!isValueControlled) {
        setInternalValue(nextValue)
      }
      if (label) {
        setLabels((prev) =>
          prev[nextValue] === label ? prev : { ...prev, [nextValue]: label }
        )
      }
      onValueChange?.(nextValue)
      setOpen(false)
      triggerRef.current?.focus()
    },
    [isValueControlled, onValueChange, setOpen]
  )

  const registerLabel = React.useCallback((val: string, label: string) => {
    setLabels((prev) => (prev[val] === label ? prev : { ...prev, [val]: label }))
  }, [])

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (
        rootRef.current?.contains(target) ||
        contentRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown, true)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown, true)
    }
  }, [open, setOpen])

  return (
    <SelectContext.Provider
      value={{
        open,
        setOpen,
        value,
        onValueChange: handleValueChange,
        selectedLabel: value !== undefined ? labels[value] : undefined,
        registerLabel,
        disabled,
        error,
        triggerRef,
        contentRef,
        listboxId,
        searchQuery,
        setSearchQuery,
      }}
    >
      <div ref={rootRef} className="relative w-full">
        {children}
      </div>
    </SelectContext.Provider>
  )
}

export interface SelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md"
}

export function SelectTrigger({
  size = "md",
  className,
  children,
  onClick,
  onKeyDown,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  ...props
}: SelectTriggerProps) {
  const ctx = React.useContext(SelectContext)
  const prefersReducedMotion = useReducedMotion()
  const [pressed, setPressed] = React.useState(false)
  if (!ctx) {
    throw new Error("SelectTrigger must be used within a Select")
  }

  return (
    <button
      ref={ctx.triggerRef}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={ctx.open}
      aria-controls={ctx.listboxId}
      aria-invalid={ctx.error || undefined}
      disabled={ctx.disabled}
      onClick={(e) => {
        playClickSound()
        ctx.setOpen(!ctx.open)
        onClick?.(e)
      }}
      onKeyDown={(e) => {
        if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !ctx.open) {
          e.preventDefault()
          playClickSound()
          ctx.setOpen(true)
        }
        onKeyDown?.(e)
      }}
      onPointerDown={(e) => {
        if (!ctx.disabled) setPressed(true)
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
        "squircle-corners flex w-full cursor-pointer items-center justify-between gap-2 text-(--color-fg) select-none touch-manipulation",
        size === "sm"
          ? "h-9 rounded-[10px] px-3 text-xs"
          : "h-11 rounded-[12px] px-3.5 text-sm",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-fg)/10",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-(--color-surface) disabled:opacity-45",
        "motion-reduce:!transition-none motion-reduce:!transform-none",
        className
      )}
      style={{
        transform:
          pressed && !ctx.disabled && !prefersReducedMotion
            ? "scaleX(1.015) scaleY(0.95)"
            : "scaleX(1) scaleY(1)",
        background: ctx.open
          ? "color-mix(in srgb, var(--color-fg) 6%, transparent)"
          : "transparent",
        boxShadow: `inset 0 0 0 1.5px ${
          ctx.error
            ? "var(--color-error)"
            : ctx.open
              ? "color-mix(in srgb, var(--color-fg) 32%, transparent)"
              : "var(--color-border-strong)"
        }`,
        transition: prefersReducedMotion
          ? "none"
          : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate text-left">{children}</span>
      <ChevronDown
        className={cn(
          "shrink-0 text-(--color-muted) motion-reduce:!transition-none motion-reduce:!transform-none",
          size === "sm" ? "size-3.5" : "size-4"
        )}
        style={{
          transform: ctx.open ? "rotate(180deg)" : "rotate(0deg)",
          transition: prefersReducedMotion
            ? "none"
            : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}`,
        }}
        aria-hidden="true"
      />
    </button>
  )
}

export function SelectValue({
  placeholder = "Select an option...",
}: {
  placeholder?: string
}) {
  const ctx = React.useContext(SelectContext)
  if (!ctx) {
    throw new Error("SelectValue must be used within a Select")
  }

  if (ctx.selectedLabel) {
    return <span>{ctx.selectedLabel}</span>
  }
  if (ctx.value) {
    return <span>{ctx.value}</span>
  }
  return <span className="text-(--color-subtle)">{placeholder}</span>
}

export interface SelectContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  searchable?: boolean
  searchPlaceholder?: string
  /** Renders the dropdown in a viewport portal so parent overflow never clips or pushes layout (default true). */
  portal?: boolean
  /** Position the menu inside a relatively positioned dialog instead of the document. */
  portalContainer?: React.RefObject<HTMLElement | null>
}

interface FloatingCoords {
  left: number
  width: number
  top?: number
  bottom?: number
  placement: "bottom" | "top"
  maxListHeight: number
}

export function SelectContent({
  searchable = false,
  searchPlaceholder = "Filter options...",
  portal = true,
  portalContainer,
  className,
  children,
  style,
  ...props
}: SelectContentProps) {
  const ctx = React.useContext(SelectContext)
  const prefersReducedMotion = useReducedMotion()
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const highlightRef = React.useRef<HTMLSpanElement | null>(null)
  const searchRef = React.useRef<HTMLInputElement | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [prevOpen, setPrevOpen] = React.useState(false)
  const [coords, setCoords] = React.useState<FloatingCoords | null>(null)

  if (!ctx) {
    throw new Error("SelectContent must be used within a Select")
  }

  if (prevOpen !== ctx.open) {
    setPrevOpen(ctx.open)
    if (!ctx.open && activeId !== null) {
      setActiveId(null)
    }
  }

  const updateFloatingPosition = React.useCallback(() => {
    if (!portal) return
    const trigger = ctx.triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const host = portalContainer?.current
    const bounds = host?.getBoundingClientRect()
    const x = (bounds?.left ?? 0) + (host?.clientLeft ?? 0)
    const y = (bounds?.top ?? 0) + (host?.clientTop ?? 0)
    const vw = host?.clientWidth ?? window.innerWidth
    const vh = host?.clientHeight ?? window.innerHeight
    const margin = 8
    const gap = 6
    const width = Math.min(rect.width, vw - margin * 2)
    const left = Math.min(Math.max(rect.left - x, margin), vw - width - margin)
    const spaceBelow = vh - (rect.bottom - y) - margin - gap
    const spaceAbove = rect.top - y - margin - gap
    const placement: "bottom" | "top" =
      spaceBelow < 200 && spaceAbove > spaceBelow ? "top" : "bottom"
    const availSpace = placement === "bottom" ? spaceBelow : spaceAbove
    const chromeOffset = searchable ? 54 : 14
    const maxListHeight = Math.max(
      110,
      Math.min(240, Math.floor(availSpace - chromeOffset))
    )
    setCoords({
      left,
      width,
      placement,
      maxListHeight,
      top: placement === "bottom" ? rect.bottom - y + gap : undefined,
      bottom: placement === "top" ? vh - (rect.top - y) + gap : undefined,
    })
  }, [ctx.triggerRef, portal, portalContainer, searchable])

  useIsomorphicLayoutEffect(() => {
    if (!ctx.open || !portal) return
    updateFloatingPosition()
    window.addEventListener("resize", updateFloatingPosition)
    window.addEventListener("scroll", updateFloatingPosition, true)
    return () => {
      window.removeEventListener("resize", updateFloatingPosition)
      window.removeEventListener("scroll", updateFloatingPosition, true)
    }
  }, [ctx.open, portal, updateFloatingPosition])

  React.useEffect(() => {
    if (!ctx.open) return
    if (searchable) {
      searchRef.current?.focus()
    } else {
      const selected = listRef.current?.querySelector<HTMLButtonElement>(
        '[role="option"][aria-selected="true"]'
      )
      const first = listRef.current?.querySelector<HTMLButtonElement>(
        '[role="option"]:not(:disabled)'
      )
      ;(selected ?? first)?.focus()
    }
  }, [ctx.open, searchable])

  useIsomorphicLayoutEffect(() => {
    const highlight = highlightRef.current
    const row = activeId ? document.getElementById(activeId) : null
    if (!highlight) return
    if (!row || !innerRef.current?.contains(row)) {
      highlight.style.opacity = "0"
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `0 ${row.offsetTop}px`
    highlight.style.height = `${row.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [activeId, ctx.open, ctx.searchQuery])

  const flashHighlight = React.useCallback(() => {
    const highlight = highlightRef.current
    if (!highlight || prefersReducedMotion) return
    highlight.setAttribute("data-running", "")
    window.setTimeout(() => highlight.removeAttribute("data-running"), 120)
  }, [prefersReducedMotion])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="option"]:not(:disabled)'
      ) ?? []
    )
    if (options.length === 0) return

    const currentIndex = options.findIndex(
      (el) => el === document.activeElement
    )
    let nextOption: HTMLButtonElement | undefined
    if (e.key === "ArrowDown") {
      e.preventDefault()
      nextOption = options[(currentIndex + 1) % options.length]
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      nextOption = options[(currentIndex - 1 + options.length) % options.length]
    } else if (e.key === "Home") {
      e.preventDefault()
      nextOption = options[0]
    } else if (e.key === "End") {
      e.preventDefault()
      nextOption = options[options.length - 1]
    }
    if (nextOption) {
      nextOption.focus()
      if (nextOption.id) setActiveId(nextOption.id)
    }
  }

  const isTop = portal && coords?.placement === "top"
  const dropdownTree = (
    <SelectListContext.Provider
      value={{ activeId, setActiveId, flashHighlight }}
    >
      <AnimatePresence>
        {ctx.open && (!portal || coords !== null) && (
          <motion.div
            ref={(node) => {
              listRef.current = node
              ctx.contentRef.current = node
            }}
            id={ctx.listboxId}
            role="listbox"
            data-select-portal=""
            data-overlay-portal=""
            onKeyDown={handleKeyDown}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: isTop ? 6 : -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97, y: isTop ? 4 : -4 }
            }
            transition={
              prefersReducedMotion ? { duration: 0 } : springs.overshoot
            }
            style={{
              transformOrigin: isTop ? "bottom center" : "top center",
              ...(portal && coords
                ? {
                    position: portalContainer?.current ? "absolute" : "fixed",
                    left: coords.left,
                    width: coords.width,
                    top: coords.top,
                    bottom: coords.bottom,
                  }
                : null),
              ...style,
            }}
            className={cn(
              "squircle-corners z-60 overflow-hidden rounded-[16px] border border-(--color-border) bg-(--color-panel-float)",
              !portal && "absolute top-full left-0 mt-2 w-full",
              "shadow-[0_2px_6px_rgb(0_0_0/0.04),0_12px_28px_-4px_rgb(0_0_0/0.12)] dark:shadow-[0_12px_32px_-4px_rgb(0_0_0/0.55)]",
              className
            )}
            {...(props as React.ComponentPropsWithoutRef<typeof motion.div>)}
          >
            {searchable && (
              <div className="border-b border-(--color-border) p-1.5">
                <div className="squircle-corners group/search flex h-9 items-center gap-2 rounded-[10px] bg-[color-mix(in_srgb,var(--color-fg)_5%,transparent)] px-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-fg)_10%,transparent)] transition-[background-color,box-shadow] duration-200 focus-within:bg-[color-mix(in_srgb,var(--color-fg)_7%,transparent)] focus-within:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-fg)_26%,transparent)]">
                  <Search
                    className="size-3.5 shrink-0 text-(--color-muted) transition-colors duration-200 group-focus-within/search:text-(--color-fg)"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchRef}
                    type="text"
                    value={ctx.searchQuery}
                    onChange={(e) => ctx.setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="min-w-0 flex-1 bg-transparent text-base sm:text-[13px] text-(--color-fg) placeholder:text-(--color-subtle) focus:outline-none"
                  />
                  {ctx.searchQuery.length > 0 && (
                    <button
                      type="button"
                      aria-label="Clear filter"
                      onClick={() => {
                        playClickSound()
                        ctx.setSearchQuery("")
                        searchRef.current?.focus()
                      }}
                      className="hit-area-44 inline-flex size-5 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-(--color-muted) transition-[background-color,color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-fg)_10%,transparent)] hover:text-(--color-fg) active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
            <div
              className="no-scrollbar overflow-y-auto p-1.5"
              style={{
                maxHeight:
                  portal && coords ? coords.maxListHeight : 240,
              }}
            >
              <div
                ref={innerRef}
                className="relative"
                onPointerLeave={() => setActiveId(null)}
                onBlur={(e) => {
                  if (!innerRef.current?.contains(e.relatedTarget as Node | null)) {
                    setActiveId(null)
                  }
                }}
              >
                <span
                  ref={highlightRef}
                  aria-hidden="true"
                  data-slot="select-highlight"
                  className={cn(
                    "squircle-corners pointer-events-none absolute inset-x-0 top-0 z-0 rounded-[10px] bg-(--color-surface-2)/90 opacity-0",
                    "transition-[translate,height,opacity,background-color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity,background-color]",
                    "data-running:scale-[0.99]"
                  )}
                />
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SelectListContext.Provider>
  )

  if (portal && typeof document !== "undefined") {
    return createPortal(dropdownTree, portalContainer?.current ?? document.body)
  }
  return dropdownTree
}

export interface SelectItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  label?: string
}

export function SelectItem({
  value,
  label,
  disabled = false,
  className,
  children,
  id,
  onClick,
  onPointerMove,
  onFocus,
  ...props
}: SelectItemProps) {
  const ctx = React.useContext(SelectContext)
  const listCtx = React.useContext(SelectListContext)
  const prefersReducedMotion = useReducedMotion()
  const generatedId = React.useId()
  const itemId = id ?? generatedId

  if (!ctx) {
    throw new Error("SelectItem must be used within a Select")
  }

  const textLabel =
    label ?? (typeof children === "string" ? children : value)

  React.useEffect(() => {
    ctx.registerLabel(value, textLabel)
  }, [ctx, textLabel, value])

  if (
    ctx.searchQuery.trim().length > 0 &&
    !textLabel.toLowerCase().includes(ctx.searchQuery.trim().toLowerCase())
  ) {
    return null
  }

  const isSelected = ctx.value === value

  return (
    <button
      id={itemId}
      type="button"
      role="option"
      aria-selected={isSelected}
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
        onClick?.(e)
        ctx.onValueChange(value, textLabel)
      }}
      className={cn(
        "squircle-corners relative z-10 flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-left text-sm transition-[color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out) active:scale-[0.98] select-none",
        "focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-45",
        isSelected
          ? "bg-[color-mix(in_srgb,var(--color-fg)_5%,transparent)] font-medium text-(--color-fg)"
          : "text-(--color-fg)",
        className
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {isSelected && (
        <motion.span
          initial={prefersReducedMotion ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            prefersReducedMotion ? { duration: 0 } : springs.overshoot
          }
          className="inline-flex shrink-0"
          aria-hidden="true"
        >
          <Check className="size-4 text-(--color-fg)" />
        </motion.span>
      )}
    </button>
  )
}

export function SelectGroup({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="group"
      className={cn("relative z-10 py-0.5", className)}
      {...props}
    />
  )
}

export function SelectLabel({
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
