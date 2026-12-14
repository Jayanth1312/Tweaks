import * as React from "react"
import { createPortal } from "react-dom"
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CornerDownLeft,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/hooks/use-mounted"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const WEEKDAYS_MON = ["M", "T", "W", "T", "F", "S", "S"] as const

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

const MONTH_NAMES_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

const MONTH_LOOKUP: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
}

export interface DateRangeValue {
  from: Date
  to: Date
  /** Optional preset or expression label shown in the Period input (e.g. "Last 7 Days", "45m"). */
  periodLabel?: string
}

export interface PeriodPreset {
  id: string
  label: string
  resolve: (now: Date) => { from: Date; to: Date }
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0)
}

function endOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 0, 0)
}

function withTime(d: Date, hours: number, minutes: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours, minutes, 0, 0)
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

function formatTimeHHMM(d: Date): string {
  const h = String(d.getHours()).padStart(2, "0")
  const m = String(d.getMinutes()).padStart(2, "0")
  return `${h}:${m}`
}

function hasCustomTimeBounds(from: Date, to: Date): boolean {
  return (
    from.getHours() !== 0 ||
    from.getMinutes() !== 0 ||
    to.getHours() !== 23 ||
    to.getMinutes() !== 59
  )
}

function formatInputDate(d: Date): string {
  const month = MONTH_NAMES_SHORT[d.getMonth()]
  const day = String(d.getDate()).padStart(2, "0")
  return `${month} ${day}, ${d.getFullYear()}`
}

function formatAccessibleDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

function formatTriggerRange(range: DateRangeValue, referenceYear: number): string {
  const { from, to } = range
  const showTime = hasCustomTimeBounds(from, to)
  const crossYear =
    from.getFullYear() !== to.getFullYear() ||
    from.getFullYear() !== referenceYear

  const fromMonth = MONTH_NAMES_SHORT[from.getMonth()]
  const toMonth = MONTH_NAMES_SHORT[to.getMonth()]
  const fromDay = from.getDate()
  const toDay = to.getDate()

  if (showTime) {
    const fromPart = crossYear
      ? `${fromMonth} ${fromDay}, ${from.getFullYear()}, ${formatTimeHHMM(from)}`
      : `${fromMonth} ${fromDay}, ${formatTimeHHMM(from)}`
    const toPart = crossYear
      ? `${toMonth} ${toDay}, ${to.getFullYear()}, ${formatTimeHHMM(to)}`
      : `${toMonth} ${toDay}, ${formatTimeHHMM(to)}`
    return `${fromPart} - ${toPart}`
  }

  if (isSameDay(from, to)) {
    return crossYear
      ? `${fromMonth} ${fromDay}, ${from.getFullYear()}`
      : `${fromMonth} ${fromDay}`
  }

  if (
    from.getFullYear() === to.getFullYear() &&
    from.getMonth() === to.getMonth()
  ) {
    return crossYear
      ? `${fromMonth} ${fromDay} - ${toDay}, ${from.getFullYear()}`
      : `${fromMonth} ${fromDay} - ${toDay}`
  }

  if (from.getFullYear() === to.getFullYear()) {
    return crossYear
      ? `${fromMonth} ${fromDay} - ${toMonth} ${toDay}, ${from.getFullYear()}`
      : `${fromMonth} ${fromDay} - ${toMonth} ${toDay}`
  }

  return `${fromMonth} ${fromDay}, ${from.getFullYear()} - ${toMonth} ${toDay}, ${to.getFullYear()}`
}

function parseTimeString(raw: string): { hours: number; minutes: number } | null {
  const trimmed = raw.trim()
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null
  }
  return { hours, minutes }
}

function parseSingleDateInput(
  raw: string,
  referenceDate: Date
): Date | null {
  const s = raw.trim()
  if (!s) return null

  // ISO YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s)
  if (isoMatch) {
    const y = Number(isoMatch[1])
    const m = Number(isoMatch[2]) - 1
    const d = Number(isoMatch[3])
    const candidate = new Date(y, m, d)
    if (
      candidate.getFullYear() === y &&
      candidate.getMonth() === m &&
      candidate.getDate() === d
    ) {
      return candidate
    }
    return null
  }

  // Numeric M/D or M/D/YYYY
  const slashMatch = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/.exec(s)
  if (slashMatch) {
    const m = Number(slashMatch[1]) - 1
    const d = Number(slashMatch[2])
    let y = slashMatch[3] ? Number(slashMatch[3]) : referenceDate.getFullYear()
    if (y < 100) y += 2000
    const candidate = new Date(y, m, d)
    if (
      candidate.getFullYear() === y &&
      candidate.getMonth() === m &&
      candidate.getDate() === d
    ) {
      return candidate
    }
    return null
  }

  // Named month: "Jan 1", "Dec 01, 2026", "December 1 2026"
  const namedMatch = /^([a-zA-Z]+)\s+(\d{1,2})(?:[,\s]+(\d{4}))?$/.exec(s)
  if (namedMatch) {
    const month = MONTH_LOOKUP[namedMatch[1].toLowerCase()]
    if (month === undefined) return null
    const d = Number(namedMatch[2])
    const y = namedMatch[3] ? Number(namedMatch[3]) : referenceDate.getFullYear()
    const candidate = new Date(y, month, d)
    if (
      candidate.getFullYear() === y &&
      candidate.getMonth() === month &&
      candidate.getDate() === d
    ) {
      return candidate
    }
    return null
  }

  return null
}

function getLastMonthBounds(now: Date): { from: Date; to: Date } {
  const firstOfPrev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastOfPrev = new Date(now.getFullYear(), now.getMonth(), 0)
  return {
    from: startOfDay(firstOfPrev),
    to: endOfDay(lastOfPrev),
  }
}

export const DEFAULT_PERIOD_PRESETS: PeriodPreset[] = [
  {
    id: "last-3-days",
    label: "Last 3 Days",
    resolve: (now) => ({
      from: startOfDay(addDays(now, -3)),
      to: endOfDay(now),
    }),
  },
  {
    id: "last-7-days",
    label: "Last 7 Days",
    resolve: (now) => ({
      from: startOfDay(addDays(now, -7)),
      to: endOfDay(now),
    }),
  },
  {
    id: "last-14-days",
    label: "Last 14 Days",
    resolve: (now) => ({
      from: startOfDay(addDays(now, -14)),
      to: endOfDay(now),
    }),
  },
  {
    id: "last-month",
    label: "Last Month",
    resolve: (now) => getLastMonthBounds(now),
  },
]

const RELATIVE_EXAMPLES = [
  "45m",
  "12 hours",
  "10d",
  "2 weeks",
  "last month",
  "yesterday",
  "today",
] as const

const FIXED_EXAMPLES = [
  "Jan 1",
  "Jan 1 - Jan 2",
  "1/1",
  "1/1 - 1/2",
] as const

export function parsePeriodExpression(
  input: string,
  now: Date = new Date()
): { from: Date; to: Date; periodLabel: string } | null {
  const raw = input.trim()
  if (!raw) return null
  const lower = raw.toLowerCase()

  // Named keywords
  if (lower === "today") {
    return {
      from: startOfDay(now),
      to: endOfDay(now),
      periodLabel: "Today",
    }
  }
  if (lower === "yesterday") {
    const y = addDays(now, -1)
    return {
      from: startOfDay(y),
      to: endOfDay(y),
      periodLabel: "Yesterday",
    }
  }
  if (lower === "last month") {
    const bounds = getLastMonthBounds(now)
    return { ...bounds, periodLabel: "Last Month" }
  }
  if (lower === "last week") {
    return {
      from: startOfDay(addDays(now, -7)),
      to: endOfDay(now),
      periodLabel: "Last Week",
    }
  }

  // "last N days" / "last N hours" / "last N minutes" / "last N weeks"
  const relMatch =
    /^(?:last\s+)?(\d+)\s*(m|min|mins|minute|minutes|h|hr|hrs|hour|hours|d|day|days|w|wk|wks|week|weeks|mo|month|months)$/.exec(
      lower
    )
  if (relMatch) {
    const amount = Number(relMatch[1])
    if (Number.isNaN(amount) || amount <= 0) return null
    const unit = relMatch[2]

    if (
      unit === "m" ||
      unit === "min" ||
      unit === "mins" ||
      unit === "minute" ||
      unit === "minutes"
    ) {
      const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), 0, 0)
      const from = new Date(to.getTime() - amount * 60 * 1000)
      return { from, to, periodLabel: raw }
    }

    if (
      unit === "h" ||
      unit === "hr" ||
      unit === "hrs" ||
      unit === "hour" ||
      unit === "hours"
    ) {
      const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), 0, 0)
      const from = new Date(to.getTime() - amount * 60 * 60 * 1000)
      return { from, to, periodLabel: raw }
    }

    if (unit === "d" || unit === "day" || unit === "days") {
      return {
        from: startOfDay(addDays(now, -amount)),
        to: endOfDay(now),
        periodLabel: raw,
      }
    }

    if (unit === "w" || unit === "wk" || unit === "wks" || unit === "week" || unit === "weeks") {
      return {
        from: startOfDay(addDays(now, -amount * 7)),
        to: endOfDay(now),
        periodLabel: raw,
      }
    }

    if (unit === "mo" || unit === "month" || unit === "months") {
      const fromDate = new Date(
        now.getFullYear(),
        now.getMonth() - amount,
        now.getDate()
      )
      return {
        from: startOfDay(fromDate),
        to: endOfDay(now),
        periodLabel: raw,
      }
    }
  }

  // Fixed range: "Jan 1 - Jan 2", "1/1 - 1/2", "Dec 1 - 8"
  const rangeParts = raw.split(/\s*[-–—]\s*|\s+to\s+/i)
  if (rangeParts.length === 2) {
    const startParsed = parseSingleDateInput(rangeParts[0], now)
    if (startParsed) {
      let endParsed = parseSingleDateInput(rangeParts[1], startParsed)
      if (!endParsed && /^\d{1,2}$/.test(rangeParts[1].trim())) {
        const dayNum = Number(rangeParts[1].trim())
        const candidate = new Date(
          startParsed.getFullYear(),
          startParsed.getMonth(),
          dayNum
        )
        if (candidate.getMonth() === startParsed.getMonth()) {
          endParsed = candidate
        }
      }
      if (endParsed) {
        const orderedFrom = startParsed <= endParsed ? startParsed : endParsed
        const orderedTo = startParsed <= endParsed ? endParsed : startParsed
        return {
          from: startOfDay(orderedFrom),
          to: endOfDay(orderedTo),
          periodLabel: raw,
        }
      }
    }
  }

  // Single fixed date: "Jan 1", "1/1", "2026-12-01"
  const single = parseSingleDateInput(raw, now)
  if (single) {
    return {
      from: startOfDay(single),
      to: endOfDay(single),
      periodLabel: raw,
    }
  }

  return null
}

interface CalendarCell {
  date: Date
  outside: boolean
}

function buildMondayMonthGrid(monthDate: Date): CalendarCell[] {
  const firstOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
  // Monday-first index (Mon = 0 ... Sun = 6)
  const startOffset = (firstOfMonth.getDay() + 6) % 7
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

export interface CalendarProps {
  /** Controlled date & time range value. */
  value?: DateRangeValue
  /** Initial range for uncontrolled usage. */
  defaultValue?: DateRangeValue
  /** Callback fired when the selected range or time interval changes. */
  onValueChange?: (range: DateRangeValue | undefined) => void
  /** Callback fired when the user clicks Apply or presses Enter in the calendar popover. */
  onApply?: (range: DateRangeValue | undefined) => void
  /** Custom preset items for the period dropdown. */
  presets?: PeriodPreset[]
  /** Placeholder text for the Period input (default "Select Period"). */
  periodPlaceholder?: string
  /** Placeholder text for the Date Range row (default "Select Date Range"). */
  rangePlaceholder?: string
  /** Disables the entire control. */
  disabled?: boolean
  /** Preferred vertical placement of floating popovers (default "bottom"). */
  side?: "top" | "bottom"
  /** Horizontal alignment of floating popovers relative to the trigger (default "start"). */
  align?: "start" | "center" | "end"
  className?: string
}

export function Calendar({
  value: controlledValue,
  defaultValue,
  onValueChange,
  onApply,
  presets = DEFAULT_PERIOD_PRESETS,
  periodPlaceholder = "Select Period",
  rangePlaceholder = "Select Date Range",
  disabled = false,
  side = "bottom",
  align = "start",
  className,
}: CalendarProps) {
  const mounted = useMounted()
  const prefersReducedMotion = useReducedMotion() ?? false
  const startDateId = React.useId()
  const endDateId = React.useId()

  const [today] = React.useState(() => startOfDay(new Date()))
  const [nowAtOpen, setNowAtOpen] = React.useState(() => new Date())

  const [internalValue, setInternalValue] = React.useState<
    DateRangeValue | undefined
  >(defaultValue)
  const isControlled = controlledValue !== undefined
  const selectedRange = isControlled ? controlledValue : internalValue

  const [activePopover, setActivePopover] = React.useState<
    "period" | "calendar" | null
  >(null)
  const periodOpen = activePopover === "period"
  const calendarOpen = activePopover === "calendar"

  // Period text input state
  const [periodInput, setPeriodInput] = React.useState(
    selectedRange?.periodLabel ?? ""
  )
  const [periodError, setPeriodError] = React.useState(false)
  const [hoveredPresetId, setHoveredPresetId] = React.useState<string | null>(
    null
  )

  // Calendar draft state
  const [viewMonth, setViewMonth] = React.useState<Date>(() => {
    const anchor = selectedRange?.from ?? today
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  })
  const [draftFrom, setDraftFrom] = React.useState<Date | undefined>(
    selectedRange?.from
  )
  const [draftTo, setDraftTo] = React.useState<Date | undefined>(
    selectedRange?.to
  )
  const [selectionAnchor, setSelectionAnchor] = React.useState<Date | null>(null)
  const [startDateText, setStartDateText] = React.useState(() =>
    selectedRange?.from ? formatInputDate(selectedRange.from) : ""
  )
  const [startTimeText, setStartTimeText] = React.useState(() =>
    selectedRange?.from ? formatTimeHHMM(selectedRange.from) : "00:00"
  )
  const [endDateText, setEndDateText] = React.useState(() =>
    selectedRange?.to ? formatInputDate(selectedRange.to) : ""
  )
  const [endTimeText, setEndTimeText] = React.useState(() =>
    selectedRange?.to ? formatTimeHHMM(selectedRange.to) : "23:59"
  )
  const [headerMenu, setHeaderMenu] = React.useState<"month" | "year" | null>(
    null
  )
  const [hoveredMenuKey, setHoveredMenuKey] = React.useState<string | null>(
    null
  )
  const [hoveredDayKey, setHoveredDayKey] = React.useState<string | null>(null)
  const [hoveredDayDate, setHoveredDayDate] = React.useState<Date | null>(null)
  const [clickedDayKey, setClickedDayKey] = React.useState<string | null>(null)

  // Positioning state for active popover
  const [coords, setCoords] = React.useState<{
    top: number
    left: number
    origin: string
    placedAbove: boolean
    maxHeight: number
  } | null>(null)

  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const periodRowRef = React.useRef<HTMLDivElement | null>(null)
  const periodInputRef = React.useRef<HTMLInputElement | null>(null)
  const rangeRowRef = React.useRef<HTMLDivElement | null>(null)
  const rangeButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const periodPopoverRef = React.useRef<HTMLDivElement | null>(null)
  const calendarPopoverRef = React.useRef<HTMLDivElement | null>(null)

  const presetListRef = React.useRef<HTMLDivElement | null>(null)
  const presetHighlightRef = React.useRef<HTMLSpanElement | null>(null)
  const presetRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map())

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

  React.useEffect(() => {
    return () => {
      if (clickPopTimerRef.current) clearTimeout(clickPopTimerRef.current)
    }
  }, [])

  const commitRange = React.useCallback(
    (next: DateRangeValue | undefined) => {
      if (!isControlled) setInternalValue(next)
      onValueChange?.(next)
    },
    [isControlled, onValueChange]
  )

  const syncDraftFromRange = React.useCallback(
    (range: DateRangeValue | undefined) => {
      if (range) {
        setDraftFrom(range.from)
        setDraftTo(range.to)
        setStartDateText(formatInputDate(range.from))
        setStartTimeText(formatTimeHHMM(range.from))
        setEndDateText(formatInputDate(range.to))
        setEndTimeText(formatTimeHHMM(range.to))
        setViewMonth(
          new Date(range.from.getFullYear(), range.from.getMonth(), 1)
        )
      } else {
        setDraftFrom(undefined)
        setDraftTo(undefined)
        setStartDateText("")
        setStartTimeText("00:00")
        setEndDateText("")
        setEndTimeText("23:59")
        setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1))
      }
      setSelectionAnchor(null)
    },
    [today]
  )

  const openPeriodPopover = React.useCallback(() => {
    if (disabled) return
    setNowAtOpen(new Date())
    setPeriodError(false)
    setHoveredPresetId(null)
    setPeriodInput(selectedRange?.periodLabel ?? "")
    setActivePopover("period")
  }, [disabled, selectedRange?.periodLabel])

  const openCalendarPopover = React.useCallback(() => {
    if (disabled) return
    setHeaderMenu(null)
    setHoveredMenuKey(null)
    setHoveredDayKey(null)
    setHoveredDayDate(null)
    syncDraftFromRange(selectedRange)
    setActivePopover("calendar")
  }, [disabled, selectedRange, syncDraftFromRange])

  const closePopovers = React.useCallback(() => {
    setActivePopover(null)
    setHeaderMenu(null)
    setHoveredMenuKey(null)
    setHoveredPresetId(null)
    setHoveredDayKey(null)
    setHoveredDayDate(null)
    setSelectionAnchor(null)
  }, [])

  const updatePosition = React.useCallback(() => {
    const anchorEl = periodOpen
      ? periodRowRef.current
      : calendarOpen
        ? rangeRowRef.current
        : null
    const popEl = periodOpen
      ? periodPopoverRef.current
      : calendarOpen
        ? calendarPopoverRef.current
        : null

    if (!anchorEl) return
    const rect = anchorEl.getBoundingClientRect()
    const popWidth = popEl?.offsetWidth || (periodOpen ? 468 : 296)
    const popHeight =
      popEl?.scrollHeight || popEl?.offsetHeight || (periodOpen ? 236 : 412)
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
  }, [align, side, periodOpen, calendarOpen])

  useIsomorphicLayoutEffect(() => {
    if (!activePopover) return
    updatePosition()
    const raf = requestAnimationFrame(updatePosition)
    window.addEventListener("resize", updatePosition)
    window.addEventListener("scroll", updatePosition, true)
    window.addEventListener("tweak:reposition", updatePosition)
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && containerRef.current
        ? new ResizeObserver(updatePosition)
        : null
    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", updatePosition)
      window.removeEventListener("scroll", updatePosition, true)
      window.removeEventListener("tweak:reposition", updatePosition)
      resizeObserver?.disconnect()
    }
  }, [activePopover, updatePosition, viewMonth, periodInput])

  // Auto-scroll active month or year into view when menu opens
  useIsomorphicLayoutEffect(() => {
    if (!headerMenu) return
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
  }, [headerMenu])

  // Slide shared hover highlight in Month/Year menu
  useIsomorphicLayoutEffect(() => {
    const highlight = menuHighlightRef.current
    const btn = hoveredMenuKey ? menuItemRefs.current.get(hoveredMenuKey) : null
    if (!highlight) return
    if (!headerMenu || !btn || !menuListRef.current?.contains(btn)) {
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
  }, [hoveredMenuKey, headerMenu])

  // Slide shared hover highlight in Period preset list
  useIsomorphicLayoutEffect(() => {
    const highlight = presetHighlightRef.current
    const btn = hoveredPresetId
      ? presetRefs.current.get(hoveredPresetId)
      : null
    if (!highlight) return
    if (!periodOpen || !btn || !presetListRef.current?.contains(btn)) {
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
  }, [hoveredPresetId, periodOpen])

  // Slide shared hover highlight across the 7-column calendar grid
  useIsomorphicLayoutEffect(() => {
    const highlight = dayHighlightRef.current
    const btn = hoveredDayKey ? dayRefs.current.get(hoveredDayKey) : null
    if (!highlight) return
    if (!calendarOpen || headerMenu || !btn || !dayGridRef.current?.contains(btn)) {
      highlight.style.opacity = "0"
      return
    }
    const cell = btn.parentElement
    const offsetX = (cell ? cell.offsetLeft : 0) + btn.offsetLeft
    const offsetY = (cell ? cell.offsetTop : 0) + btn.offsetTop
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `${offsetX}px ${offsetY}px`
    highlight.style.width = `${btn.offsetWidth}px`
    highlight.style.height = `${btn.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [hoveredDayKey, calendarOpen, viewMonth, headerMenu])

  // Close on outside pointerdown or Escape
  React.useEffect(() => {
    if (!activePopover) return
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
        containerRef.current?.contains(target) ||
        periodPopoverRef.current?.contains(target) ||
        calendarPopoverRef.current?.contains(target)
      ) {
        return
      }
      closePopovers()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        playClickSound()
        if (headerMenu) {
          const prev = headerMenu
          setHeaderMenu(null)
          setHoveredMenuKey(null)
          if (prev === "month") monthButtonRef.current?.focus()
          else yearButtonRef.current?.focus()
          return
        }
        const wasPeriod = activePopover === "period"
        closePopovers()
        if (wasPeriod) periodInputRef.current?.focus()
        else rangeButtonRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [activePopover, closePopovers, headerMenu])

  const liveParsedPeriod = React.useMemo(
    () => parsePeriodExpression(periodInput, nowAtOpen),
    [periodInput, nowAtOpen]
  )

  const applyPreset = (preset: PeriodPreset) => {
    playClickSound()
    const resolved = preset.resolve(new Date())
    const next: DateRangeValue = {
      from: resolved.from,
      to: resolved.to,
      periodLabel: preset.label,
    }
    setPeriodInput(preset.label)
    setPeriodError(false)
    commitRange(next)
    closePopovers()
  }

  const applyPeriodQuery = (query: string) => {
    const parsed = parsePeriodExpression(query, new Date())
    if (!parsed) {
      setPeriodError(true)
      return false
    }
    playClickSound()
    const next: DateRangeValue = {
      from: parsed.from,
      to: parsed.to,
      periodLabel: parsed.periodLabel,
    }
    setPeriodInput(parsed.periodLabel)
    setPeriodError(false)
    commitRange(next)
    closePopovers()
    return true
  }

  const getStartTimeOrDefault = () =>
    parseTimeString(startTimeText) ?? { hours: 0, minutes: 0 }

  const getEndTimeOrDefault = () =>
    parseTimeString(endTimeText) ?? { hours: 23, minutes: 59 }

  const handleDayClick = (date: Date) => {
    playClickSound()
    const key = toDateKey(date)
    setClickedDayKey(key)
    if (clickPopTimerRef.current) clearTimeout(clickPopTimerRef.current)
    clickPopTimerRef.current = setTimeout(() => setClickedDayKey(null), 320)

    if (
      date.getMonth() !== viewMonth.getMonth() ||
      date.getFullYear() !== viewMonth.getFullYear()
    ) {
      setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }

    const sTime = getStartTimeOrDefault()
    const eTime = getEndTimeOrDefault()

    // First click starts a new anchor selection
    if (!selectionAnchor) {
      const nextFrom = withTime(date, sTime.hours, sTime.minutes)
      setSelectionAnchor(date)
      setDraftFrom(nextFrom)
      setDraftTo(undefined)
      setStartDateText(formatInputDate(nextFrom))
      setEndDateText("")
      return
    }

    // Second click completes the range
    const orderedStart = selectionAnchor <= date ? selectionAnchor : date
    const orderedEnd = selectionAnchor <= date ? date : selectionAnchor
    const nextFrom = withTime(orderedStart, sTime.hours, sTime.minutes)
    const nextTo = withTime(orderedEnd, eTime.hours, eTime.minutes)

    setSelectionAnchor(null)
    setDraftFrom(nextFrom)
    setDraftTo(nextTo)
    setStartDateText(formatInputDate(nextFrom))
    setEndDateText(formatInputDate(nextTo))
    setPeriodInput("")
    commitRange({ from: nextFrom, to: nextTo, periodLabel: undefined })
  }

  const handleStartTimeChange = (raw: string) => {
    setStartTimeText(raw)
    const parsed = parseTimeString(raw)
    if (!parsed || !draftFrom) return
    const nextFrom = withTime(draftFrom, parsed.hours, parsed.minutes)
    setDraftFrom(nextFrom)
    if (draftTo) {
      const ordered =
        nextFrom <= draftTo
          ? { from: nextFrom, to: draftTo }
          : { from: draftTo, to: nextFrom }
      setPeriodInput("")
      commitRange({ ...ordered, periodLabel: undefined })
    }
  }

  const handleEndTimeChange = (raw: string) => {
    setEndTimeText(raw)
    const parsed = parseTimeString(raw)
    if (!parsed || !draftTo) return
    const nextTo = withTime(draftTo, parsed.hours, parsed.minutes)
    setDraftTo(nextTo)
    if (draftFrom) {
      const ordered =
        draftFrom <= nextTo
          ? { from: draftFrom, to: nextTo }
          : { from: nextTo, to: draftFrom }
      setPeriodInput("")
      commitRange({ ...ordered, periodLabel: undefined })
    }
  }

  const handleStartDateCommit = (raw: string) => {
    const parsed = parseSingleDateInput(raw, draftFrom ?? today)
    if (!parsed) {
      setStartDateText(draftFrom ? formatInputDate(draftFrom) : "")
      return
    }
    const sTime = getStartTimeOrDefault()
    const nextFrom = withTime(parsed, sTime.hours, sTime.minutes)
    setDraftFrom(nextFrom)
    setStartDateText(formatInputDate(nextFrom))
    setViewMonth(new Date(nextFrom.getFullYear(), nextFrom.getMonth(), 1))
    if (draftTo) {
      const ordered =
        nextFrom <= draftTo
          ? { from: nextFrom, to: draftTo }
          : { from: draftTo, to: nextFrom }
      setPeriodInput("")
      commitRange({ ...ordered, periodLabel: undefined })
    }
  }

  const handleEndDateCommit = (raw: string) => {
    const parsed = parseSingleDateInput(raw, draftTo ?? draftFrom ?? today)
    if (!parsed) {
      setEndDateText(draftTo ? formatInputDate(draftTo) : "")
      return
    }
    const eTime = getEndTimeOrDefault()
    const nextTo = withTime(parsed, eTime.hours, eTime.minutes)
    setDraftTo(nextTo)
    setEndDateText(formatInputDate(nextTo))
    if (draftFrom) {
      const ordered =
        draftFrom <= nextTo
          ? { from: draftFrom, to: nextTo }
          : { from: nextTo, to: draftFrom }
      setPeriodInput("")
      commitRange({ ...ordered, periodLabel: undefined })
    }
  }

  const handleApply = (withSound = true) => {
    if (withSound) playClickSound()

    // Normalize start/end inputs before committing
    const sTime = parseTimeString(startTimeText) ?? { hours: 0, minutes: 0 }
    const eTime = parseTimeString(endTimeText) ?? { hours: 23, minutes: 59 }
    setStartTimeText(
      `${String(sTime.hours).padStart(2, "0")}:${String(sTime.minutes).padStart(2, "0")}`
    )
    setEndTimeText(
      `${String(eTime.hours).padStart(2, "0")}:${String(eTime.minutes).padStart(2, "0")}`
    )

    const resolvedStartDay =
      parseSingleDateInput(startDateText, draftFrom ?? today) ?? draftFrom
    const resolvedEndDay =
      parseSingleDateInput(endDateText, draftTo ?? resolvedStartDay ?? today) ??
      draftTo ??
      resolvedStartDay

    if (resolvedStartDay && resolvedEndDay) {
      let nextFrom = withTime(resolvedStartDay, sTime.hours, sTime.minutes)
      let nextTo = withTime(resolvedEndDay, eTime.hours, eTime.minutes)
      if (nextFrom > nextTo) {
        ;[nextFrom, nextTo] = [nextTo, nextFrom]
      }
      const next: DateRangeValue = {
        from: nextFrom,
        to: nextTo,
        periodLabel: undefined,
      }
      setPeriodInput("")
      commitRange(next)
      onApply?.(next)
    } else {
      onApply?.(selectedRange)
    }

    closePopovers()
    rangeButtonRef.current?.focus()
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (disabled) return
    playClickSound()
    setPeriodInput("")
    setPeriodError(false)
    syncDraftFromRange(undefined)
    commitRange(undefined)
    closePopovers()
  }

  const cells = React.useMemo(() => buildMondayMonthGrid(viewMonth), [viewMonth])

  // Compute visual range bounds in calendar (live preview while dragging/hovering second date)
  const effectiveStart = React.useMemo(() => {
    if (selectionAnchor && !draftTo && hoveredDayDate) {
      return startOfDay(
        selectionAnchor <= hoveredDayDate ? selectionAnchor : hoveredDayDate
      )
    }
    return draftFrom ? startOfDay(draftFrom) : undefined
  }, [selectionAnchor, draftTo, hoveredDayDate, draftFrom])

  const effectiveEnd = React.useMemo(() => {
    if (selectionAnchor && !draftTo && hoveredDayDate) {
      return startOfDay(
        selectionAnchor <= hoveredDayDate ? hoveredDayDate : selectionAnchor
      )
    }
    if (draftTo) return startOfDay(draftTo)
    return effectiveStart
  }, [selectionAnchor, draftTo, hoveredDayDate, effectiveStart])

  const isPreviewRange = Boolean(selectionAnchor && !draftTo && hoveredDayDate)

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative inline-flex w-[312px] max-w-full flex-col",
        className
      )}
    >
      {/* Stacked two-row trigger shell */}
      <div
        className={cn(
          "squircle-corners flex w-full flex-col rounded-[12px] bg-(--color-panel-float) text-(--color-fg)",
          "shadow-[inset_0_0_0_1px_var(--color-border-strong)]",
          disabled && "pointer-events-none opacity-45"
        )}
      >
        {/* Top Row: Period selector + natural-language input */}
        <div
          ref={periodRowRef}
          className={cn(
            "squircle-corners relative flex h-10 items-center gap-2.5 rounded-t-[12px] border-b border-(--color-border) px-3 transition-[box-shadow] duration-150",
            periodOpen &&
              "z-10 rounded-[12px] border-b-transparent shadow-[0_0_0_1.5px_color-mix(in_srgb,var(--color-fg)_38%,transparent),0_0_0_4px_color-mix(in_srgb,var(--color-fg)_8%,transparent)]"
          )}
        >
          <Clock
            className="size-4 shrink-0 text-(--color-muted)"
            aria-hidden="true"
          />
          <input
            ref={periodInputRef}
            type="text"
            disabled={disabled}
            value={periodOpen ? periodInput : (selectedRange?.periodLabel ?? "")}
            placeholder={periodPlaceholder}
            aria-label="Select period or type relative time"
            aria-expanded={periodOpen}
            aria-haspopup="dialog"
            spellCheck={false}
            autoComplete="off"
            onFocus={() => {
              if (!periodOpen) openPeriodPopover()
            }}
            onClick={() => {
              if (!periodOpen) {
                playClickSound()
                openPeriodPopover()
              }
            }}
            onChange={(e) => {
              setPeriodInput(e.target.value)
              setPeriodError(false)
              if (!periodOpen) openPeriodPopover()
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                applyPeriodQuery(periodInput)
              } else if (e.key === "ArrowDown" && !periodOpen) {
                e.preventDefault()
                openPeriodPopover()
              }
            }}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-base sm:text-[13.5px] font-medium text-(--color-fg) placeholder:text-(--color-muted) focus:outline-none",
              "selection:bg-(--color-fg)/15"
            )}
          />
          <button
            type="button"
            disabled={disabled}
            aria-label={periodOpen ? "Close period menu" : "Open period menu"}
            aria-expanded={periodOpen}
            onClick={() => {
              playClickSound()
              if (periodOpen) {
                closePopovers()
              } else {
                openPeriodPopover()
                periodInputRef.current?.focus()
              }
            }}
            className="hit-area-44 inline-flex size-6 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[6px] text-(--color-muted) transition-colors hover:text-(--color-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
          >
            <motion.span
              animate={{ rotate: periodOpen ? 180 : 0 }}
              transition={
                prefersReducedMotion ? { duration: 0.01 } : springs.fast
              }
              className="inline-flex items-center justify-center"
            >
              <ChevronDown className="size-4" aria-hidden="true" />
            </motion.span>
          </button>
        </div>

        {/* Bottom Row: Date Range trigger + optional clear button */}
        <div
          ref={rangeRowRef}
          className={cn(
            "squircle-corners relative flex h-10 items-center rounded-b-[12px] transition-[box-shadow] duration-150",
            calendarOpen &&
              "z-10 rounded-[12px] shadow-[0_0_0_1.5px_color-mix(in_srgb,var(--color-fg)_38%,transparent),0_0_0_4px_color-mix(in_srgb,var(--color-fg)_8%,transparent)]"
          )}
        >
          <button
            ref={rangeButtonRef}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={calendarOpen}
            onClick={() => {
              playClickSound()
              if (calendarOpen) closePopovers()
              else openCalendarPopover()
            }}
            className={cn(
              "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 px-3 text-start text-[13.5px] font-medium tabular-nums select-none touch-manipulation",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-(--color-accent) rounded-[12px]",
              selectedRange ? "text-(--color-fg)" : "text-(--color-muted)"
            )}
          >
            <CalendarIcon
              className="size-4 shrink-0 text-(--color-muted)"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate">
              {selectedRange
                ? formatTriggerRange(selectedRange, today.getFullYear())
                : rangePlaceholder}
            </span>
          </button>

          {selectedRange && (
            <button
              type="button"
              disabled={disabled}
              aria-label="Clear date range"
              onClick={handleClear}
              className="hit-area-44 me-2 inline-flex size-6 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[6px] text-(--color-muted) transition-[color,transform] duration-150 hover:text-(--color-fg) active:scale-[0.9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Portal: Period Presets + Natural Language Hints Popover */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {periodOpen && (
              <motion.div
                ref={periodPopoverRef}
                role="dialog"
                aria-label="Select period"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.95,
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
                style={{
                  position: "fixed",
                  top: coords?.top ?? 0,
                  left: coords?.left ?? 0,
                  maxHeight: coords?.maxHeight,
                  transformOrigin: coords?.origin ?? "top left",
                  visibility: coords ? "visible" : "hidden",
                }}
                className={cn(
                  "squircle-corners z-50 w-[468px] max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-[16px]",
                  "border-[0.5px] border-(--color-border-strong)/80 bg-(--color-panel-float) text-(--color-fg)",
                  "shadow-[0_4px_12px_rgb(0_0_0/0.06),0_16px_36px_-8px_rgb(0_0_0/0.14)] dark:shadow-[0_20px_48px_-8px_rgb(0_0_0/0.68)]"
                )}
              >
                <div className="grid grid-cols-1 sm:grid-cols-[176px_1fr]">
                  {/* Left: Presets list with sliding hover highlight */}
                  <div
                    ref={presetListRef}
                    onPointerLeave={() => setHoveredPresetId(null)}
                    className="relative flex flex-col border-b border-(--color-border) p-2 sm:border-e sm:border-b-0"
                  >
                    <span
                      ref={presetHighlightRef}
                      aria-hidden="true"
                      className={cn(
                        "squircle-corners pointer-events-none absolute top-0 left-0 z-0 rounded-[8px] bg-[color-mix(in_srgb,var(--color-fg)_7%,transparent)] opacity-0",
                        "transition-[translate,width,height,opacity] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
                      )}
                    />
                    {presets.map((preset) => {
                      const isActive =
                        selectedRange?.periodLabel?.toLowerCase() ===
                        preset.label.toLowerCase()
                      return (
                        <button
                          key={preset.id}
                          ref={(node) => {
                            if (node) presetRefs.current.set(preset.id, node)
                            else presetRefs.current.delete(preset.id)
                          }}
                          type="button"
                          onPointerMove={(e) => {
                            if (e.pointerType === "touch") return
                            if (hoveredPresetId !== preset.id) {
                              playHoverSound()
                              setHoveredPresetId(preset.id)
                            }
                          }}
                          onFocus={(e) => {
                            if (e.currentTarget.matches(":focus-visible")) {
                              setHoveredPresetId(preset.id)
                            }
                          }}
                          onClick={() => applyPreset(preset)}
                          className={cn(
                            "squircle-corners relative z-10 flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-start text-[13px] font-medium transition-colors",
                            "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-(--color-accent)",
                            isActive
                              ? "text-(--color-fg)"
                              : "text-(--color-fg)/85"
                          )}
                        >
                          <span className="truncate">{preset.label}</span>
                          {isActive && (
                            <Check
                              className="size-3.5 shrink-0 text-(--color-accent)"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      )
                    })}

                    {periodInput.trim() !== "" && liveParsedPeriod && (
                      <button
                        type="button"
                        onClick={() => applyPeriodQuery(periodInput)}
                        className="squircle-corners mt-auto flex touch-manipulation items-center justify-between gap-1.5 rounded-[8px] border border-(--color-border) bg-(--color-surface) px-2.5 py-1.5 text-start text-[11.5px] text-(--color-fg) transition-colors hover:bg-(--color-surface-2)"
                      >
                        <span className="min-w-0 truncate tabular-nums">
                          {formatTriggerRange(
                            liveParsedPeriod,
                            today.getFullYear()
                          )}
                        </span>
                        <CornerDownLeft
                          className="size-3 shrink-0 text-(--color-muted)"
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    {periodError && (
                      <p className="mt-2 px-2 text-[11px] text-(--color-error)">
                        Try 45m, 10d, or Jan 1 - Jan 2
                      </p>
                    )}
                  </div>

                  {/* Right: Relative & fixed quick-type chips */}
                  <div className="flex flex-col gap-4 p-3.5">
                    <div>
                      <p className="mb-2 text-xs font-medium text-(--color-muted)">
                        Type relative times
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {RELATIVE_EXAMPLES.map((example) => (
                          <button
                            key={example}
                            type="button"
                            onClick={() => applyPeriodQuery(example)}
                            className="squircle-corners min-h-8 sm:min-h-0 cursor-pointer touch-manipulation rounded-[6px] border border-(--color-border) bg-(--color-surface-2) px-2.5 py-1 sm:px-2 sm:py-0.5 font-mono text-[11.5px] text-(--color-fg)/90 tabular-nums transition-[background-color,border-color,transform] duration-120 hover:border-(--color-border-strong) hover:bg-(--color-fg)/10 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-accent)"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-medium text-(--color-muted)">
                        Type fixed times
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {FIXED_EXAMPLES.map((example) => (
                          <button
                            key={example}
                            type="button"
                            onClick={() => applyPeriodQuery(example)}
                            className="squircle-corners min-h-8 sm:min-h-0 cursor-pointer touch-manipulation rounded-[6px] border border-(--color-border) bg-(--color-surface-2) px-2.5 py-1 sm:px-2 sm:py-0.5 font-mono text-[11.5px] text-(--color-fg)/90 tabular-nums transition-[background-color,border-color,transform] duration-120 hover:border-(--color-border-strong) hover:bg-(--color-fg)/10 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-accent)"
                          >
                            {example}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Portal: Range Calendar + Manual Start/End Date & Time Popover */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {calendarOpen && (
              <motion.div
                ref={calendarPopoverRef}
                role="dialog"
                aria-label="Choose date and time range"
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
                style={{
                  position: "fixed",
                  top: coords?.top ?? 0,
                  left: coords?.left ?? 0,
                  maxHeight: coords?.maxHeight,
                  transformOrigin: coords?.origin ?? "top left",
                  visibility: coords ? "visible" : "hidden",
                }}
                className={cn(
                  "squircle-corners z-50 w-[296px] max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-[18px]",
                  "border-[0.5px] border-(--color-border-strong)/80 bg-(--color-panel-float) p-3.5 text-(--color-fg)",
                  "shadow-[0_4px_12px_rgb(0_0_0/0.06),0_16px_36px_-8px_rgb(0_0_0/0.14)] dark:shadow-[0_20px_48px_-8px_rgb(0_0_0/0.68)]"
                )}
              >
                {/* Month & Year Header (Clickable dropdowns left, Button nav arrows right) */}
                <div
                  ref={headerBarRef}
                  className="relative flex items-center justify-between gap-2 pb-2.5"
                >
                  <div className="flex min-w-0 items-center gap-0.5">
                    <Button
                      ref={monthButtonRef}
                      variant="ghost"
                      size="sm"
                      aria-haspopup="listbox"
                      aria-expanded={headerMenu === "month"}
                      aria-label={`Select month (${MONTH_NAMES_FULL[viewMonth.getMonth()]})`}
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
                      <span className="truncate">
                        {MONTH_NAMES_FULL[viewMonth.getMonth()]}
                      </span>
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
                      aria-label={`Select year (${viewMonth.getFullYear()})`}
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
                      <span>{viewMonth.getFullYear()}</span>
                      <ChevronDown
                        className={cn(
                          "size-3 shrink-0 text-(--color-muted) transition-transform duration-150",
                          headerMenu === "year" && "rotate-180"
                        )}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Previous month"
                      onClick={() => {
                        setHeaderMenu(null)
                        setHoveredDayKey(null)
                        setViewMonth((m) => addMonths(m, -1))
                      }}
                      className="hit-area-44 size-7.5 rounded-[8px] text-(--color-muted) hover:text-(--color-fg)"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Next month"
                      onClick={() => {
                        setHeaderMenu(null)
                        setHoveredDayKey(null)
                        setViewMonth((m) => addMonths(m, 1))
                      }}
                      className="hit-area-44 size-7.5 rounded-[8px] text-(--color-muted) hover:text-(--color-fg)"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>

                  {/* Scrollable Month / Year Dropdown Menu */}
                  <AnimatePresence>
                    {headerMenu && (
                      <motion.div
                        ref={headerMenuRef}
                        role="listbox"
                        aria-label={
                          headerMenu === "month"
                            ? "Select month"
                            : "Select year"
                        }
                        initial={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.96, y: -4 }
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.96, y: -4 }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : springs.fast
                        }
                        className={cn(
                          "squircle-corners absolute top-8.5 z-30 w-40 overflow-hidden rounded-[12px] p-0",
                          "border-[0.5px] border-(--color-border-strong) bg-(--color-panel-float) text-(--color-fg)",
                          "shadow-[0_6px_18px_rgb(0_0_0/0.12)] dark:shadow-[0_14px_32px_rgb(0_0_0/0.65)]",
                          headerMenu === "month" ? "start-0" : "start-16"
                        )}
                      >
                        <div
                          ref={menuListRef}
                          onPointerLeave={() => setHoveredMenuKey(null)}
                          className={cn(
                            "relative max-h-[204px] overflow-y-auto overscroll-contain p-1",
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
                                        (m) =>
                                          new Date(m.getFullYear(), idx, 1)
                                      )
                                      setHeaderMenu(null)
                                      setHoveredMenuKey(null)
                                    }}
                                    className={cn(
                                      "squircle-corners relative z-10 flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] transition-colors",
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
                                      "squircle-corners relative z-10 flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-start text-[13px] tabular-nums transition-colors",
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
                  </AnimatePresence>
                </div>

                {/* Weekday Header (Monday-first) */}
                <div className="grid grid-cols-7 pb-1 text-center">
                  {WEEKDAYS_MON.map((day, index) => (
                    <div
                      key={`${day}-${index}`}
                      className="flex h-7 items-center justify-center text-[11px] font-medium text-(--color-muted) select-none"
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {/* Day Grid */}
                <div
                  ref={dayGridRef}
                  onPointerLeave={() => {
                    setHoveredDayKey(null)
                    setHoveredDayDate(null)
                  }}
                  onBlur={(e) => {
                    if (
                      !dayGridRef.current?.contains(
                        e.relatedTarget as Node | null
                      )
                    ) {
                      setHoveredDayKey(null)
                      setHoveredDayDate(null)
                    }
                  }}
                  className="relative grid grid-cols-7 gap-y-1 text-center"
                >
                  <span
                    ref={dayHighlightRef}
                    aria-hidden="true"
                    data-slot="calendar-hover-highlight"
                    className={cn(
                      "squircle-corners pointer-events-none absolute top-0 left-0 z-[1] rounded-[8px] bg-[color-mix(in_srgb,var(--color-fg)_12%,transparent)] opacity-0",
                      "transition-[translate,width,height,opacity] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
                    )}
                  />

                  {cells.map(({ date, outside }, idx) => {
                    const key = toDateKey(date)
                    const col = idx % 7
                    const isToday = isSameDay(date, today)
                    const isStart = Boolean(
                      effectiveStart && isSameDay(date, effectiveStart)
                    )
                    const isEnd = Boolean(
                      effectiveEnd && isSameDay(date, effectiveEnd)
                    )
                    const isSingle = isStart && isEnd
                    const cellDay = startOfDay(date).getTime()
                    const startDay = effectiveStart?.getTime()
                    const endDay = effectiveEnd?.getTime()
                    const isMiddle =
                      startDay !== undefined &&
                      endDay !== undefined &&
                      cellDay > startDay &&
                      cellDay < endDay

                    const showBand =
                      !isSingle && (isMiddle || (isStart && col !== 6) || (isEnd && col !== 0))
                    const isJustClicked = clickedDayKey === key
                    const isHovered = hoveredDayKey === key

                    return (
                      <div
                        key={key}
                        className="relative flex h-8.5 items-center justify-center"
                      >
                        {showBand && (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none absolute inset-y-0 z-0",
                              isPreviewRange
                                ? "bg-(--color-fg)/6"
                                : "bg-(--color-fg)/10",
                              isStart ? "inset-s-1/2 inset-e-0" : "inset-x-0",
                              isEnd && !isStart && "inset-s-0 inset-e-1/2",
                              col === 0 && !isStart && "rounded-s-[8px]",
                              col === 6 && !isEnd && "rounded-e-[8px]"
                            )}
                          />
                        )}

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
                              setHoveredDayDate(date)
                            }
                          }}
                          onFocus={(e) => {
                            if (e.currentTarget.matches(":focus-visible")) {
                              setHoveredDayKey(key)
                              setHoveredDayDate(date)
                            }
                          }}
                          onClick={() => handleDayClick(date)}
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.84 }
                          }
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : isJustClicked
                                ? { scale: [0.84, 1.1, 1] }
                                : { scale: 1 }
                          }
                          transition={springs.bouncy}
                          aria-label={formatAccessibleDate(date)}
                          aria-pressed={isStart || isEnd}
                          data-hovered={isHovered || undefined}
                          className={cn(
                            "squircle-corners relative z-10 inline-flex size-8.5 cursor-pointer touch-manipulation items-center justify-center rounded-[8px] text-[13px] font-medium tabular-nums select-none transition-[color,opacity] duration-150",
                            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--color-accent)",
                            isStart || isEnd
                              ? "bg-(--color-fg) font-semibold text-(--color-bg)"
                              : isToday
                                ? "bg-(--color-accent) font-semibold text-white dark:text-neutral-950"
                                : isMiddle
                                  ? "text-(--color-fg)"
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

                {/* Start / End Date & Time Inputs + Apply */}
                <div className="mt-3 space-y-2.5 border-t border-(--color-border) pt-3">
                  <div>
                    <label
                      htmlFor={startDateId}
                      className="mb-1 block text-xs font-medium text-(--color-muted)"
                    >
                      Start
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={startDateId}
                        type="text"
                        value={startDateText}
                        placeholder="MMM DD, YYYY"
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(e) => setStartDateText(e.target.value)}
                        onBlur={(e) => handleStartDateCommit(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleStartDateCommit(e.currentTarget.value)
                            handleApply()
                          }
                        }}
                        className="squircle-corners h-8.5 min-w-0 flex-1 rounded-[8px] border border-(--color-border-strong) bg-(--color-bg)/60 px-2.5 text-base sm:text-[13px] font-medium text-(--color-fg) tabular-nums placeholder:text-(--color-muted) focus:border-(--color-fg)/45 focus:outline-none"
                      />
                      <input
                        aria-label="Start time"
                        type="text"
                        value={startTimeText}
                        placeholder="00:00"
                        spellCheck={false}
                        autoComplete="off"
                        inputMode="numeric"
                        onChange={(e) => handleStartTimeChange(e.target.value)}
                        onBlur={(e) => {
                          const parsed = parseTimeString(e.target.value)
                          if (parsed) {
                            setStartTimeText(
                              `${String(parsed.hours).padStart(2, "0")}:${String(parsed.minutes).padStart(2, "0")}`
                            )
                          } else {
                            setStartTimeText(
                              draftFrom ? formatTimeHHMM(draftFrom) : "00:00"
                            )
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleApply()
                          }
                        }}
                        className="squircle-corners h-8.5 w-[76px] shrink-0 rounded-[8px] border border-(--color-border-strong) bg-(--color-bg)/60 px-2 text-center text-base sm:text-[13px] font-medium text-(--color-fg) tabular-nums placeholder:text-(--color-muted) focus:border-(--color-fg)/45 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={endDateId}
                      className="mb-1 block text-xs font-medium text-(--color-muted)"
                    >
                      End
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={endDateId}
                        type="text"
                        value={endDateText}
                        placeholder="MMM DD, YYYY"
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(e) => setEndDateText(e.target.value)}
                        onBlur={(e) => handleEndDateCommit(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleEndDateCommit(e.currentTarget.value)
                            handleApply()
                          }
                        }}
                        className="squircle-corners h-8.5 min-w-0 flex-1 rounded-[8px] border border-(--color-border-strong) bg-(--color-bg)/60 px-2.5 text-base sm:text-[13px] font-medium text-(--color-fg) tabular-nums placeholder:text-(--color-muted) focus:border-(--color-fg)/45 focus:outline-none"
                      />
                      <input
                        aria-label="End time"
                        type="text"
                        value={endTimeText}
                        placeholder="23:59"
                        spellCheck={false}
                        autoComplete="off"
                        inputMode="numeric"
                        onChange={(e) => handleEndTimeChange(e.target.value)}
                        onBlur={(e) => {
                          const parsed = parseTimeString(e.target.value)
                          if (parsed) {
                            setEndTimeText(
                              `${String(parsed.hours).padStart(2, "0")}:${String(parsed.minutes).padStart(2, "0")}`
                            )
                          } else {
                            setEndTimeText(
                              draftTo ? formatTimeHHMM(draftTo) : "23:59"
                            )
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            handleApply()
                          }
                        }}
                        className="squircle-corners h-8.5 w-[76px] shrink-0 rounded-[8px] border border-(--color-border-strong) bg-(--color-bg)/60 px-2 text-center text-base sm:text-[13px] font-medium text-(--color-fg) tabular-nums placeholder:text-(--color-muted) focus:border-(--color-fg)/45 focus:outline-none"
                      />
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => handleApply(false)}
                    className="w-full cursor-pointer gap-2 rounded-[10px] text-[13px] font-medium"
                  >
                    <span>Apply</span>
                    <CornerDownLeft
                      className="size-3.5 text-(--color-muted)"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}
