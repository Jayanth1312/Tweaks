import * as React from "react"
import { createPortal } from "react-dom"
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/hooks/use-mounted"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const

const MONTH_NAMES_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

const MIN_YEAR = 1950
const MAX_YEAR = 2050
const YEARS = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, idx) => MIN_YEAR + idx
)

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)
}

function addMonths(d: Date, months: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + months, 1)
}

function isSameDay(a?: Date, b?: Date): boolean {
  if (!a || !b) return false
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function formatFieldDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0")
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const y = d.getFullYear()
  return `${day}/${m}/${y}`
}

function formatAccessibleDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

interface CalendarCell {
  date: Date
  outside: boolean
}

function buildMonthGrid(monthDate: Date): CalendarCell[] {
  const firstOfMonth = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth(),
    1
  )
  const startOffset = firstOfMonth.getDay()
  const daysInMonth = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth() + 1,
    0
  ).getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7
  const gridStart = addDays(firstOfMonth, -startOffset)
  const cells: CalendarCell[] = []
  for (let i = 0; i < totalCells; i++) {
    const date = addDays(gridStart, i)
    cells.push({
      date,
      outside: date.getMonth() !== monthDate.getMonth(),
    })
  }
  return cells
}

export interface DatePickerProps {
  /** Controlled selected date. */
  value?: Date
  /** Initial selected date for uncontrolled usage. */
  defaultValue?: Date
  /** Callback fired when a date is selected. */
  onValueChange?: (date: Date | undefined) => void
  /** Controlled popover open state. */
  open?: boolean
  /** Initial popover open state. */
  defaultOpen?: boolean
  /** Fired when popover open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Placeholder text when no date is selected. */
  placeholder?: string
  /** Disables the trigger and calendar. */
  disabled?: boolean
  /** Preferred vertical placement relative to the trigger (default 'top'). */
  side?: "top" | "bottom"
  /** Horizontal alignment of the floating calendar relative to the trigger (default 'start'). */
  align?: "start" | "center" | "end"
  /** Closes the calendar popover shortly after picking a day (default true). */
  closeOnSelect?: boolean
  className?: string
}

export function DatePicker({
  value: controlledValue,
  defaultValue,
  onValueChange,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placeholder = "DD/MM/YYYY",
  disabled = false,
  side = "top",
  align = "start",
  closeOnSelect = true,
  className,
}: DatePickerProps) {
  const mounted = useMounted()
  const prefersReducedMotion = useReducedMotion() ?? false

  const [today] = React.useState(() => startOfDay(new Date()))

  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isOpenControlled = controlledOpen !== undefined
  const open = isOpenControlled ? controlledOpen : internalOpen

  const [internalValue, setInternalValue] = React.useState<Date | undefined>(
    defaultValue
  )
  const isValueControlled = controlledValue !== undefined
  const selectedDate = isValueControlled ? controlledValue : internalValue

  const [viewMonth, setViewMonth] = React.useState<Date>(() => {
    const anchor = selectedDate ?? today
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  })
  const [headerMenu, setHeaderMenu] = React.useState<"month" | "year" | null>(
    null
  )
  const [hoveredMenuKey, setHoveredMenuKey] = React.useState<string | null>(
    null
  )
  const [triggerPressed, setTriggerPressed] = React.useState(false)
  const [clickedDayKey, setClickedDayKey] = React.useState<string | null>(null)
  const [hoveredDayKey, setHoveredDayKey] = React.useState<string | null>(null)
  const [coords, setCoords] = React.useState<{
    top: number
    left: number
    origin: string
    placedAbove: boolean
    maxHeight: number
  } | null>(null)
  const [menuCoords, setMenuCoords] = React.useState<{
    top?: number
    bottom?: number
    left: number
    maxHeight: number
    placedAbove: boolean
    origin: string
  } | null>(null)

  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const popoverRef = React.useRef<HTMLDivElement | null>(null)
  const headerBarRef = React.useRef<HTMLDivElement | null>(null)
  const monthButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const yearButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const headerMenuRef = React.useRef<HTMLDivElement | null>(null)
  const menuListRef = React.useRef<HTMLDivElement | null>(null)
  const menuHighlightRef = React.useRef<HTMLSpanElement | null>(null)
  const menuItemRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map())

  const dayGridRef = React.useRef<HTMLDivElement | null>(null)
  const dayHighlightRef = React.useRef<HTMLSpanElement | null>(null)
  const dayRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map())
  const clickPopTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = React.useCallback(() => {
    if (clickPopTimerRef.current) {
      clearTimeout(clickPopTimerRef.current)
      clickPopTimerRef.current = null
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  React.useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (disabled && next) return
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      setHoveredDayKey(null)
      setHeaderMenu(null)
      setHoveredMenuKey(null)
      if (next) {
        const anchor = selectedDate ?? today
        setViewMonth(new Date(anchor.getFullYear(), anchor.getMonth(), 1))
      }
      if (!isOpenControlled) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [disabled, selectedDate, today, isOpenControlled, onOpenChange]
  )

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const popEl = popoverRef.current
    const popWidth = popEl?.offsetWidth || 268
    const popHeight = popEl?.scrollHeight || popEl?.offsetHeight || 292
    const margin = 12
    const gap = 8

    let left =
      align === "start"
        ? rect.left
        : align === "center"
          ? rect.left + rect.width / 2 - popWidth / 2
          : rect.right - popWidth

    left = Math.max(
      margin,
      Math.min(left, window.innerWidth - popWidth - margin)
    )

    const spaceAbove = Math.max(0, rect.top - gap - margin)
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - gap - margin)
    const fitsAbove = spaceAbove >= popHeight
    const fitsBelow = spaceBelow >= popHeight

    const placedAbove =
      side === "top"
        ? fitsAbove || (!fitsBelow && spaceAbove >= spaceBelow)
        : !fitsBelow && (fitsAbove || spaceAbove > spaceBelow)

    const availableH = placedAbove ? spaceAbove : spaceBelow
    const maxHeight = Math.max(180, availableH)
    const effectiveH = Math.min(popHeight, maxHeight)

    const top = placedAbove
      ? Math.max(margin, rect.top - gap - effectiveH)
      : Math.min(rect.bottom + gap, window.innerHeight - effectiveH - margin)

    const triggerCenterX = rect.left + rect.width / 2
    const originX = `${Math.max(0, Math.min(100, ((triggerCenterX - left) / popWidth) * 100))}%`
    const originY = placedAbove ? "100%" : "0%"
    setCoords({
      top,
      left,
      origin: `${originX} ${originY}`,
      placedAbove,
      maxHeight,
    })
  }, [align, side])

  const updateMenuPosition = React.useCallback(() => {
    if (!open || !headerMenu) return
    const anchor =
      headerMenu === "month" ? monthButtonRef.current : yearButtonRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const menuWidth = Math.min(160, window.innerWidth - 24)
    const desiredHeight = 206
    const margin = 12
    const gap = 6

    const left = Math.max(
      margin,
      Math.min(rect.left, window.innerWidth - menuWidth - margin)
    )

    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - gap - margin)
    const spaceAbove = Math.max(0, rect.top - gap - margin)
    const placedAbove = spaceBelow < desiredHeight && spaceAbove > spaceBelow
    const availableH = placedAbove ? spaceAbove : spaceBelow
    const maxHeight = Math.max(120, Math.min(204, availableH))

    setMenuCoords({
      top: placedAbove ? undefined : rect.bottom + gap,
      bottom: placedAbove ? window.innerHeight - rect.top + gap : undefined,
      left,
      maxHeight,
      placedAbove,
      origin: placedAbove ? "bottom left" : "top left",
    })
  }, [open, headerMenu])

  useIsomorphicLayoutEffect(() => {
    if (!open) return
    updatePosition()
    const raf = requestAnimationFrame(updatePosition)
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    window.addEventListener("tweak:reposition", updatePosition)
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && triggerRef.current
        ? new ResizeObserver(updatePosition)
        : null
    if (resizeObserver && triggerRef.current) {
      resizeObserver.observe(triggerRef.current)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
      window.removeEventListener("tweak:reposition", updatePosition)
      resizeObserver?.disconnect()
    }
  }, [open, updatePosition, viewMonth])

  useIsomorphicLayoutEffect(() => {
    if (!open || !headerMenu) return
    updateMenuPosition()
    const raf = requestAnimationFrame(updateMenuPosition)
    window.addEventListener("resize", updateMenuPosition)
    window.addEventListener("scroll", updateMenuPosition, true)
    window.addEventListener("tweak:reposition", updateMenuPosition)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", updateMenuPosition)
      window.removeEventListener("scroll", updateMenuPosition, true)
      window.removeEventListener("tweak:reposition", updateMenuPosition)
    }
  }, [open, headerMenu, updateMenuPosition, viewMonth, coords])

  // Auto-scroll active month or year into view when menu opens
  useIsomorphicLayoutEffect(() => {
    if (!open || !headerMenu) return
    const activeKey =
      headerMenu === "month"
        ? `m-${viewMonth.getMonth()}`
        : `y-${viewMonth.getFullYear()}`
    const el = menuItemRefs.current.get(activeKey)
    const list = menuListRef.current
    if (el && list) {
      list.scrollTop =
        el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
    }
  }, [open, headerMenu])

  // Slide shared hover highlight in Month/Year menu
  useIsomorphicLayoutEffect(() => {
    const highlight = menuHighlightRef.current
    const btn = hoveredMenuKey ? menuItemRefs.current.get(hoveredMenuKey) : null
    if (!highlight) return
    if (!open || !headerMenu || !btn || !menuListRef.current?.contains(btn)) {
      highlight.style.opacity = "0"
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `${btn.offsetLeft}px ${btn.offsetTop}px`
    highlight.style.width = `${btn.offsetWidth}px`
    highlight.style.height = `${btn.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [hoveredMenuKey, headerMenu, open])

  // Slide one shared hover highlight smoothly across the 7-column day grid.
  useIsomorphicLayoutEffect(() => {
    const highlight = dayHighlightRef.current
    const btn = hoveredDayKey ? dayRefs.current.get(hoveredDayKey) : null
    if (!highlight) return
    if (!open || headerMenu || !btn || !dayGridRef.current?.contains(btn)) {
      highlight.style.opacity = "0"
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `${btn.offsetLeft}px ${btn.offsetTop}px`
    highlight.style.width = `${btn.offsetWidth}px`
    highlight.style.height = `${btn.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [hoveredDayKey, open, viewMonth, headerMenu])

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (
        headerMenu &&
        !headerMenuRef.current?.contains(target) &&
        !headerBarRef.current?.contains(target)
      ) {
        setHeaderMenu(null)
        setHoveredMenuKey(null)
      }
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target) ||
        headerMenuRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        playClickSound()
        if (headerMenu) {
          const prevMenu = headerMenu
          setHeaderMenu(null)
          setHoveredMenuKey(null)
          if (prevMenu === "month") monthButtonRef.current?.focus()
          else yearButtonRef.current?.focus()
          return
        }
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
  }, [open, setOpen, headerMenu])

  const handleDayClick = (date: Date) => {
    playClickSound()
    const key = toDateKey(date)
    setClickedDayKey(key)
    if (clickPopTimerRef.current) clearTimeout(clickPopTimerRef.current)
    clickPopTimerRef.current = setTimeout(() => setClickedDayKey(null), 320)

    if (!isValueControlled) setInternalValue(date)
    onValueChange?.(date)

    if (
      date.getMonth() !== viewMonth.getMonth() ||
      date.getFullYear() !== viewMonth.getFullYear()
    ) {
      setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }

    if (closeOnSelect) {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
      if (prefersReducedMotion) {
        setOpen(false)
        triggerRef.current?.focus()
      } else {
        closeTimerRef.current = setTimeout(() => {
          setOpen(false)
          triggerRef.current?.focus()
        }, 200)
      }
    }
  }

  const cells = React.useMemo(() => buildMonthGrid(viewMonth), [viewMonth])
  const currentMonthName = MONTH_NAMES_FULL[viewMonth.getMonth()]
  const currentYear = viewMonth.getFullYear()

  return (
    <div className={cn("relative inline-flex w-60 max-w-full", className)}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          playClickSound()
          setOpen(!open)
        }}
        onPointerDown={() => {
          if (!disabled) setTriggerPressed(true)
        }}
        onPointerUp={() => setTriggerPressed(false)}
        onPointerLeave={() => setTriggerPressed(false)}
        onPointerCancel={() => setTriggerPressed(false)}
        onBlur={() => setTriggerPressed(false)}
        className={cn(
          "squircle-corners inline-flex h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] px-3.5 text-sm font-medium tabular-nums select-none touch-manipulation",
          "bg-(--color-panel-float) text-(--color-fg)",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          "motion-reduce:!transition-none motion-reduce:!transform-none"
        )}
        style={{
          transform:
            triggerPressed && !disabled && !prefersReducedMotion
              ? "scaleX(1.015) scaleY(0.95)"
              : "scaleX(1) scaleY(1)",
          boxShadow: open
            ? "inset 0 0 0 1px color-mix(in srgb, var(--color-fg) 28%, transparent)"
            : "inset 0 0 0 1px var(--color-border-strong)",
          transition: prefersReducedMotion
            ? "none"
            : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, box-shadow 180ms ease`,
          WebkitTapHighlightColor: "transparent",
        }}
      >
        <span
          className={cn(
            "truncate",
            selectedDate ? "text-(--color-fg)" : "text-(--color-muted)"
          )}
        >
          {selectedDate ? formatFieldDate(selectedDate) : placeholder}
        </span>
        <CalendarIcon
          className="size-4 shrink-0 text-(--color-muted)"
          aria-hidden="true"
        />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popoverRef}
                role="dialog"
                aria-label="Choose date"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.94,
                        y: coords?.placedAbove === false ? -6 : 6,
                      }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.96,
                        y: coords?.placedAbove === false ? -4 : 4,
                      }
                }
                transition={
                  prefersReducedMotion ? { duration: 0.01 } : springs.bouncy
                }
                onAnimationComplete={() => {
                  if (headerMenu) updateMenuPosition()
                }}
                style={{
                  position: "fixed",
                  top: coords?.top ?? 0,
                  left: coords?.left ?? 0,
                  maxHeight: coords?.maxHeight,
                  transformOrigin: coords?.origin ?? "bottom left",
                  visibility: coords ? "visible" : "hidden",
                }}
                className={cn(
                  "squircle-corners z-50 w-[268px] max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-[18px]",
                  "border-[0.5px] border-(--color-border-strong)/80 bg-(--color-panel-float) p-3.5 text-(--color-fg)",
                  "shadow-[0_4px_12px_rgb(0_0_0/0.06),0_16px_36px_-8px_rgb(0_0_0/0.14)] dark:shadow-[0_20px_48px_-8px_rgb(0_0_0/0.68)]"
                )}
              >
                {/* Month & Year Header with clickable dropdown buttons */}
                <div
                  ref={headerBarRef}
                  className="relative flex items-center justify-between gap-1.5 pb-3"
                >
                  <Button
                    variant="soft"
                    size="icon-sm"
                    aria-label="Previous month"
                    onClick={() => {
                      setHeaderMenu(null)
                      setHoveredDayKey(null)
                      setViewMonth((m) => addMonths(m, -1))
                    }}
                    className="hit-area-44 rounded-[10px] text-(--color-muted) hover:text-(--color-fg)"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>

                  <div className="flex min-w-0 items-center justify-center gap-1">
                    <Button
                      ref={monthButtonRef}
                      variant="ghost"
                      size="sm"
                      aria-haspopup="listbox"
                      aria-expanded={headerMenu === "month"}
                      aria-label={`Select month (${currentMonthName})`}
                      onClick={() => {
                        setHoveredMenuKey(null)
                        setHeaderMenu((prev) =>
                          prev === "month" ? null : "month"
                        )
                      }}
                      className={cn(
                        "h-7 min-h-7 gap-1 rounded-[8px] px-2 text-sm font-semibold tracking-tight text-(--color-fg)",
                        headerMenu === "month" && "bg-(--color-fg)/8"
                      )}
                    >
                      <span className="truncate">{currentMonthName}</span>
                      <ChevronDown
                        className={cn(
                          "size-3 shrink-0 text-(--color-muted) transition-transform duration-150",
                          headerMenu === "month" && "rotate-180"
                        )}
                        aria-hidden="true"
                      />
                    </Button>

                    <Button
                      ref={yearButtonRef}
                      variant="ghost"
                      size="sm"
                      aria-haspopup="listbox"
                      aria-expanded={headerMenu === "year"}
                      aria-label={`Select year (${currentYear})`}
                      onClick={() => {
                        setHoveredMenuKey(null)
                        setHeaderMenu((prev) =>
                          prev === "year" ? null : "year"
                        )
                      }}
                      className={cn(
                        "h-7 min-h-7 gap-1 rounded-[8px] px-2 text-sm font-semibold tracking-tight text-(--color-fg) tabular-nums",
                        headerMenu === "year" && "bg-(--color-fg)/8"
                      )}
                    >
                      <span>{currentYear}</span>
                      <ChevronDown
                        className={cn(
                          "size-3 shrink-0 text-(--color-muted) transition-transform duration-150",
                          headerMenu === "year" && "rotate-180"
                        )}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>

                  <Button
                    variant="soft"
                    size="icon-sm"
                    aria-label="Next month"
                    onClick={() => {
                      setHeaderMenu(null)
                      setHoveredDayKey(null)
                      setViewMonth((m) => addMonths(m, 1))
                    }}
                    className="hit-area-44 rounded-[10px] text-(--color-muted) hover:text-(--color-fg)"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>

                {/* Weekday header */}
                <div className="grid grid-cols-7 pb-1 text-center">
                  {WEEKDAYS.map((day, index) => (
                    <div
                      key={`${day}-${index}`}
                      className="flex h-7 items-center justify-center text-[11px] font-medium text-(--color-muted) select-none"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Day grid */}
                <div
                  ref={dayGridRef}
                  onPointerLeave={() => setHoveredDayKey(null)}
                  onBlur={(e) => {
                    if (
                      !dayGridRef.current?.contains(
                        e.relatedTarget as Node | null
                      )
                    ) {
                      setHoveredDayKey(null)
                    }
                  }}
                  className="relative grid grid-cols-7 gap-y-0.5 text-center"
                >
                  <span
                    ref={dayHighlightRef}
                    aria-hidden="true"
                    data-slot="date-picker-highlight"
                    className={cn(
                      "squircle-corners pointer-events-none absolute top-0 left-0 z-0 rounded-[10px] bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] opacity-0",
                      "transition-[translate,width,height,opacity] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
                    )}
                  />
                  {cells.map(({ date, outside }) => {
                    const key = toDateKey(date)
                    const isSelected = isSameDay(date, selectedDate)
                    const isToday = isSameDay(date, today)
                    const isJustClicked = clickedDayKey === key
                    const isHovered = hoveredDayKey === key

                    return (
                      <div
                        key={key}
                        className="flex h-8.5 items-center justify-center"
                      >
                        <motion.button
                          ref={(node) => {
                            if (node) dayRefs.current.set(key, node)
                            else dayRefs.current.delete(key)
                          }}
                          type="button"
                          onPointerMove={(e) => {
                            if (e.pointerType === "touch") return
                            if (hoveredDayKey !== key) {
                              playHoverSound()
                              setHoveredDayKey(key)
                            }
                          }}
                          onFocus={(e) => {
                            if (e.currentTarget.matches(":focus-visible")) {
                              setHoveredDayKey(key)
                            }
                          }}
                          onClick={() => handleDayClick(date)}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.82 }
                          }
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : isJustClicked
                                ? { scale: [0.82, 1.12, 1] }
                                : { scale: 1 }
                          }
                          transition={springs.bouncy}
                          aria-label={formatAccessibleDate(date)}
                          aria-pressed={isSelected}
                          data-hovered={isHovered || undefined}
                          className={cn(
                            "squircle-corners relative z-10 inline-flex size-8.5 cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-medium tabular-nums select-none touch-manipulation transition-[color,opacity] duration-150",
                            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-accent)",
                            isSelected
                              ? "bg-(--color-accent) font-semibold text-white dark:text-neutral-950"
                              : isToday
                                ? "bg-[color-mix(in_srgb,var(--color-fg)_5%,transparent)] text-(--color-fg)"
                                : outside
                                  ? "text-(--color-subtle) opacity-55 data-hovered:opacity-90"
                                  : "text-(--color-fg)"
                          )}
                        >
                          {date.getDate()}
                        </motion.button>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Floating Scrollable Month / Year Dropdown Menu (portaled outside DatePicker card) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && headerMenu && (
              <motion.div
                ref={headerMenuRef}
                role="listbox"
                aria-label={
                  headerMenu === "month" ? "Select month" : "Select year"
                }
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.96,
                        y: menuCoords?.placedAbove ? 4 : -4,
                      }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.96,
                        y: menuCoords?.placedAbove ? 4 : -4,
                      }
                }
                transition={
                  prefersReducedMotion ? { duration: 0.01 } : springs.fast
                }
                style={{
                  position: "fixed",
                  top: menuCoords?.top,
                  bottom: menuCoords?.bottom,
                  left: menuCoords?.left ?? 0,
                  transformOrigin: menuCoords?.origin ?? "top left",
                  visibility: menuCoords ? "visible" : "hidden",
                }}
                className={cn(
                  "squircle-corners z-[60] w-40 max-w-[calc(100vw-24px)] overflow-hidden rounded-[12px] p-0",
                  "border-[0.5px] border-(--color-border-strong) bg-(--color-panel-float) text-(--color-fg)",
                  "shadow-[0_6px_18px_rgb(0_0_0/0.14)] dark:shadow-[0_14px_32px_rgb(0_0_0/0.72)]"
                )}
              >
                <div
                  ref={menuListRef}
                  onPointerLeave={() => setHoveredMenuKey(null)}
                  style={{ maxHeight: menuCoords?.maxHeight ?? 204 }}
                  className={cn(
                    "relative overflow-y-auto overscroll-contain p-1",
                    "[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent",
                    "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-(--color-fg)/22 hover:[&::-webkit-scrollbar-thumb]:bg-(--color-fg)/38"
                  )}
                >
                  <span
                    ref={menuHighlightRef}
                    aria-hidden="true"
                    className={cn(
                      "squircle-corners pointer-events-none absolute top-0 left-0 z-0 rounded-[8px] bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] opacity-0",
                      "transition-[translate,width,height,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
                    )}
                  />

                  {headerMenu === "month"
                    ? MONTH_NAMES_FULL.map((name, idx) => {
                        const key = `m-${idx}`
                        const isActive = idx === viewMonth.getMonth()
                        return (
                          <button
                            key={key}
                            ref={(node) => {
                              if (node) menuItemRefs.current.set(key, node)
                              else menuItemRefs.current.delete(key)
                            }}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onPointerMove={(e) => {
                              if (e.pointerType === "touch") return
                              if (hoveredMenuKey !== key) {
                                playHoverSound()
                                setHoveredMenuKey(key)
                              }
                            }}
                            onClick={() => {
                              playClickSound()
                              setViewMonth(
                                (m) => new Date(m.getFullYear(), idx, 1)
                              )
                              setHeaderMenu(null)
                              setHoveredMenuKey(null)
                            }}
                            className={cn(
                              "squircle-corners relative z-10 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] touch-manipulation transition-colors",
                              isActive
                                ? "font-medium text-(--color-fg)"
                                : "text-(--color-fg)/80"
                            )}
                          >
                            <span className="truncate">{name}</span>
                            {isActive && (
                              <Check
                                className="size-3.5 shrink-0 text-(--color-accent)"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )
                      })
                    : YEARS.map((yr) => {
                        const key = `y-${yr}`
                        const isActive = yr === viewMonth.getFullYear()
                        return (
                          <button
                            key={key}
                            ref={(node) => {
                              if (node) menuItemRefs.current.set(key, node)
                              else menuItemRefs.current.delete(key)
                            }}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onPointerMove={(e) => {
                              if (e.pointerType === "touch") return
                              if (hoveredMenuKey !== key) {
                                playHoverSound()
                                setHoveredMenuKey(key)
                              }
                            }}
                            onClick={() => {
                              playClickSound()
                              setViewMonth(
                                (m) => new Date(yr, m.getMonth(), 1)
                              )
                              setHeaderMenu(null)
                              setHoveredMenuKey(null)
                            }}
                            className={cn(
                              "squircle-corners relative z-10 flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] tabular-nums touch-manipulation transition-colors",
                              isActive
                                ? "font-medium text-(--color-fg)"
                                : "text-(--color-fg)/80"
                            )}
                          >
                            <span>{yr}</span>
                            {isActive && (
                              <Check
                                className="size-3.5 shrink-0 text-(--color-accent)"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )
                      })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
