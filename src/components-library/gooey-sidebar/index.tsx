import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  BarChart3,
  ChevronsUpDown,
  Database,
  FileText,
  Folder,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Mail,
  MoreHorizontal,
  MoreVertical,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react"
import { motion, useMotionValue } from "motion/react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakNumber, useTweakString } from "@/components/detail/tweaks-config"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  GooeySidebar,
  GooeySidebarContent,
  GooeySidebarFooter,
  GooeySidebarGroup,
  GooeySidebarHeader,
  GooeySidebarItem,
  GooeySidebarSeparator,
  type GooeySidebarSide,
  type GooeySidebarVariant,
  type GooeySidebarVerticalSide,
} from "@/components/ui/gooey-sidebar"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const TRIGGER_SIZE = 48
const OFFSET_X = Math.round(TRIGGER_SIZE * 0.5)
const OFFSET_Y = Math.round(TRIGGER_SIZE * 0.75)
const PAD_X = 8
const PAD_TOP = 16
const PAD_BOTTOM = 64
const DRAG_THRESHOLD = 6
const MAX_FULL_HEIGHT = 624
const MIN_SIDEBAR_WIDTH = 180
const MIN_SIDEBAR_HEIGHT = 180

const NAV_PRIMARY = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "lifecycle", label: "Lifecycle", icon: ListChecks },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "projects", label: "Projects", icon: Folder, badge: "12" },
  { id: "team", label: "Team", icon: Users },
] as const

const NAV_DOCUMENTS = [
  { id: "data-library", label: "Data Library", icon: Database },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "word-assistant", label: "Word Assistant", icon: Sparkles, tag: "New" },
  { id: "more", label: "More", icon: MoreHorizontal },
] as const

const NAV_UTILITY = [
  { id: "settings", label: "Settings", icon: Settings },
  { id: "help", label: "Get Help", icon: HelpCircle },
] as const

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function getBestPlacement(
  pos: { x: number; y: number },
  stage: { width: number; height: number },
  preferredWidth: number,
  padBottom: number = PAD_BOTTOM
): {
  side: GooeySidebarSide
  verticalSide: GooeySidebarVerticalSide
  width: number
  height: number
} {
  if (stage.width === 0 || stage.height === 0) {
    return {
      side: "left",
      verticalSide: "top",
      width: preferredWidth,
      height: MAX_FULL_HEIGHT,
    }
  }

  // Available space if expanding rightward (side="left") vs leftward (side="right")
  const spaceRight = stage.width - PAD_X - (pos.x + OFFSET_X)
  const spaceLeft = pos.x + TRIGGER_SIZE - OFFSET_X - PAD_X
  const side: GooeySidebarSide =
    spaceRight >= preferredWidth || spaceRight >= spaceLeft ? "left" : "right"
  const availW = Math.max(0, side === "left" ? spaceRight : spaceLeft)
  const width = Math.round(
    clamp(availW, Math.min(MIN_SIDEBAR_WIDTH, availW), preferredWidth)
  )

  // Available space if expanding downward (verticalSide="top") vs upward (verticalSide="bottom")
  const spaceBelow = stage.height - padBottom - (pos.y + OFFSET_Y)
  const spaceAbove = pos.y + TRIGGER_SIZE - OFFSET_Y - PAD_TOP
  const verticalSide: GooeySidebarVerticalSide =
    spaceBelow >= MAX_FULL_HEIGHT || spaceBelow >= spaceAbove
      ? "top"
      : "bottom"
  const availH = Math.max(0, verticalSide === "top" ? spaceBelow : spaceAbove)
  const height = Math.round(
    clamp(availH, Math.min(MIN_SIDEBAR_HEIGHT, availH), MAX_FULL_HEIGHT)
  )

  return { side, verticalSide, width, height }
}

export default function GooeySidebarShowcase({
  meta,
}: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<GooeySidebarVariant>(
    meta.slug,
    "variant",
    "surface"
  )
  const [preferredWidth] = useTweakNumber(meta.slug, "width", 272)
  const [panelRadius] = useTweakNumber(meta.slug, "panelRadius", 20)
  const [gooeyStdDeviation] = useTweakNumber(
    meta.slug,
    "gooeyStdDeviation",
    5
  )

  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<string>("dashboard")
  const [query, setQuery] = useState("")
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [grabMode, setGrabMode] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const [stageSize, setStageSize] = useState({
    width: 0,
    height: 0,
    centerX: 0,
  })

  const x = useMotionValue(PAD_X)
  const y = useMotionValue(PAD_TOP)

  const dragStateRef = useRef<{
    active: boolean
    moved: boolean
    isDoubleTap: boolean
    pointerId: number
    startClientX: number
    startClientY: number
    originX: number
    originY: number
  } | null>(null)
  const suppressClickRef = useRef(false)
  const lastTapTimeRef = useRef(0)

  // Measure stage dimensions for free-drag bounds and best-fit orientation
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      const isAtRightEdge =
        typeof window !== "undefined" && rect.right >= window.innerWidth - 48
      const centerX = isAtRightEdge
        ? window.innerWidth / 2 - rect.left
        : rect.width / 2
      setStageSize({ width: rect.width, height: rect.height, centerX })
    }

    updateSize()

    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [view])

  const effectivePadBottom =
    stageSize.width > 0 && stageSize.width < 640 ? 112 : PAD_BOTTOM

  const maxX =
    stageSize.width > 0
      ? Math.max(PAD_X, stageSize.width - PAD_X - TRIGGER_SIZE)
      : PAD_X
  const maxY =
    stageSize.height > 0
      ? Math.max(PAD_TOP, stageSize.height - effectivePadBottom - TRIGGER_SIZE)
      : PAD_TOP

  const defaultPos = useMemo(() => {
    if (stageSize.width === 0 || stageSize.height === 0) {
      return { x: PAD_X, y: PAD_TOP }
    }
    return {
      x: clamp(
        Math.round(stageSize.centerX - preferredWidth / 2) - OFFSET_X,
        PAD_X,
        maxX
      ),
      y: clamp(Math.round(stageSize.height * 0.2), PAD_TOP, maxY),
    }
  }, [stageSize.width, stageSize.height, stageSize.centerX, preferredWidth, maxX, maxY])

  const activePos = pos ?? defaultPos

  const clampedPos =
    stageSize.width > 0 && stageSize.height > 0
      ? {
          x: clamp(activePos.x, PAD_X, maxX),
          y: clamp(activePos.y, PAD_TOP, maxY),
        }
      : activePos

  // Keep motion values synced to clamped coordinates when container resizes
  useLayoutEffect(() => {
    if (isDragging) return
    x.set(clampedPos.x)
    y.set(clampedPos.y)
  }, [clampedPos.x, clampedPos.y, isDragging, x, y])

  // Exit grab mode when pressing Escape or clicking outside the trigger
  useEffect(() => {
    if (!grabMode) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGrabMode(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-slot='gooey-sidebar']")) {
        setGrabMode(false)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [grabMode])

  // Page-scoped Ctrl+B (or Cmd+B) shortcut to toggle the Gooey Sidebar
  useEffect(() => {
    if (view === "blueprint") return

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === "b"
      ) {
        e.preventDefault()
        e.stopPropagation()
        playClickSound()
        setOpen((prev) => !prev)
      }
    }

    document.addEventListener("keydown", onKeyDown, { capture: true })
    return () =>
      document.removeEventListener("keydown", onKeyDown, { capture: true })
  }, [view])

  const handleTriggerPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      suppressClickRef.current = false
      if (e.button !== 0 || stageSize.width === 0) return

      const now = performance.now()
      const isDoubleTap = now - lastTapTimeRef.current < 350
      if (isDoubleTap) {
        lastTapTimeRef.current = 0
        setGrabMode(true)
        setOpen(false)
      }

      e.currentTarget.setPointerCapture(e.pointerId)
      dragStateRef.current = {
        active: true,
        moved: false,
        isDoubleTap,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: x.get(),
        originY: y.get(),
      }
    },
    [stageSize.width, x, y]
  )

  const handleTriggerPointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragStateRef.current
      if (!drag || !drag.active || e.pointerId !== drag.pointerId) return

      const dx = e.clientX - drag.startClientX
      const dy = e.clientY - drag.startClientY

      if (!drag.moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        drag.moved = true
        setIsDragging(true)
        setOpen(false)
      }

      const boundMaxX = Math.max(PAD_X, stageSize.width - PAD_X - TRIGGER_SIZE)
      const boundMaxY = Math.max(
        PAD_TOP,
        stageSize.height - effectivePadBottom - TRIGGER_SIZE
      )
      x.set(clamp(drag.originX + dx, PAD_X, boundMaxX))
      y.set(clamp(drag.originY + dy, PAD_TOP, boundMaxY))
    },
    [stageSize.width, stageSize.height, effectivePadBottom, x, y]
  )

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragStateRef.current
      if (!drag || !drag.active || e.pointerId !== drag.pointerId) return
      dragStateRef.current = null

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }

      if (!drag.moved) {
        if (drag.isDoubleTap) {
          suppressClickRef.current = true
          playClickSound()
        } else {
          lastTapTimeRef.current = performance.now()
          if (grabMode) {
            suppressClickRef.current = true
            setGrabMode(false)
          }
        }
        return
      }

      suppressClickRef.current = true
      const finalX = x.get()
      const finalY = y.get()
      setIsDragging(false)
      setGrabMode(false)
      setPos({ x: finalX, y: finalY })
      playClickSound()
    },
    [grabMode, x, y]
  )

  const handleTriggerClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (suppressClickRef.current || e.detail >= 2) {
        suppressClickRef.current = false
        e.preventDefault()
        if (e.detail >= 2) {
          setGrabMode(true)
          setOpen(false)
        }
      }
    },
    []
  )

  const normalizedQuery = query.trim().toLowerCase()

  const filteredPrimary = useMemo(
    () =>
      normalizedQuery
        ? NAV_PRIMARY.filter((i) =>
            i.label.toLowerCase().includes(normalizedQuery)
          )
        : NAV_PRIMARY,
    [normalizedQuery]
  )

  const filteredDocuments = useMemo(
    () =>
      normalizedQuery
        ? NAV_DOCUMENTS.filter((i) =>
            i.label.toLowerCase().includes(normalizedQuery)
          )
        : NAV_DOCUMENTS,
    [normalizedQuery]
  )

  const filteredUtility = useMemo(
    () =>
      normalizedQuery
        ? NAV_UTILITY.filter((i) =>
            i.label.toLowerCase().includes(normalizedQuery)
          )
        : NAV_UTILITY,
    [normalizedQuery]
  )

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const { side, verticalSide, width, height } = getBestPlacement(
    clampedPos,
    stageSize,
    preferredWidth,
    effectivePadBottom
  )
  const isInverted = variant === "inverted"

  const hasMatches =
    filteredPrimary.length > 0 ||
    filteredDocuments.length > 0 ||
    filteredUtility.length > 0

  return (
    <TooltipProvider>
      <div
        ref={stageRef}
        className="detail-preview-enter relative h-full w-full overflow-visible"
      >
        {stageSize.width > 0 && (
          <motion.div
            style={{ x, y, width: TRIGGER_SIZE, height: TRIGGER_SIZE }}
            className="absolute top-0 left-0 z-30"
          >
            <GooeySidebar
              open={open}
              onOpenChange={setOpen}
              side={side}
              verticalSide={verticalSide}
              variant={variant}
              width={width}
              height={height}
              panelRadius={panelRadius}
              gooeyStdDeviation={gooeyStdDeviation}
              tooltip={
                grabMode
                  ? "Drag to move"
                  : open
                    ? "Close sidebar"
                    : "Open sidebar"
              }
              tooltipShortcut={grabMode ? undefined : "Ctrl+B"}
              tooltipDisabled={isDragging}
              triggerClassName={
                isDragging
                  ? "cursor-grabbing"
                  : grabMode
                    ? "cursor-grab"
                    : "cursor-pointer"
              }
              onTriggerPointerDown={handleTriggerPointerDown}
              onTriggerPointerMove={handleTriggerPointerMove}
              onTriggerPointerUp={finishDrag}
              onTriggerPointerCancel={finishDrag}
              onTriggerClick={handleTriggerClick}
            >
              {/* Sticky Sidebar Header */}
              <GooeySidebarHeader>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "h-8 w-full justify-between rounded-[12px] px-2",
                    isInverted &&
                      "text-(--color-bg) hover:bg-(--color-bg)/12"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border",
                        isInverted
                          ? "border-(--color-bg)/25 bg-(--color-bg)/12"
                          : "border-(--color-border-strong) bg-(--color-fg)/8"
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          isInverted ? "bg-(--color-bg)" : "bg-(--color-fg)"
                        )}
                      />
                    </span>
                    <span
                      className={cn(
                        "truncate text-[13px] font-normal",
                        isInverted ? "text-(--color-bg)" : "text-(--color-fg)"
                      )}
                    >
                      Acme Inc.
                    </span>
                    <Badge variant="accent" size="sm" dot>
                      Pro
                    </Badge>
                  </span>
                  <ChevronsUpDown
                    className={cn(
                      "size-3.5 shrink-0",
                      isInverted
                        ? "text-(--color-bg)/60"
                        : "text-(--color-muted)"
                    )}
                    aria-hidden="true"
                  />
                </Button>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="solid"
                    size="sm"
                    className={cn(
                      "h-8 min-w-0 flex-1 justify-start gap-2 rounded-[12px] px-2.5 text-xs",
                      isInverted &&
                        "bg-(--color-bg) text-(--color-fg) hover:bg-(--color-bg)/90"
                    )}
                  >
                    <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Quick Create</span>
                  </Button>
                  <Tooltip content="Inbox" shortcut="3" side="bottom" variant="surface">
                    <Button
                      variant="soft"
                      size="icon-sm"
                      aria-label="Inbox"
                      className={cn(
                        "size-8 shrink-0 rounded-[12px]",
                        isInverted &&
                          "bg-(--color-bg)/12 text-(--color-bg) hover:bg-(--color-bg)/20"
                      )}
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                    </Button>
                  </Tooltip>
                </div>

                <Input
                  size="sm"
                  clearable
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onClear={() => setQuery("")}
                  placeholder="Search navigation..."
                  aria-label="Search sidebar navigation"
                  leadingIcon={<Search className="size-3.5" />}
                  className={cn(
                    "h-8 rounded-[12px]",
                    isInverted && "bg-(--color-bg)/12 text-(--color-bg)"
                  )}
                />
              </GooeySidebarHeader>

              {/* Scrollable Sidebar Content */}
              <GooeySidebarContent>
                {!hasMatches ? (
                  <div
                    className={cn(
                      "px-2.5 py-6 text-center text-xs",
                      isInverted
                        ? "text-(--color-bg)/60"
                        : "text-(--color-muted)"
                    )}
                  >
                    No matches for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  <>
                    {filteredPrimary.length > 0 && (
                      <GooeySidebarGroup>
                        {filteredPrimary.map((item) => {
                          const Icon = item.icon
                          return (
                            <GooeySidebarItem
                              key={item.id}
                              active={activeId === item.id}
                              icon={<Icon className="size-4" />}
                              badge={
                                "badge" in item ? (
                                  <Badge
                                    variant="secondary"
                                    size="sm"
                                    className="tabular-nums"
                                  >
                                    {item.badge}
                                  </Badge>
                                ) : undefined
                              }
                              onClick={() => setActiveId(item.id)}
                            >
                              {item.label}
                            </GooeySidebarItem>
                          )
                        })}
                      </GooeySidebarGroup>
                    )}

                    {filteredPrimary.length > 0 &&
                      filteredDocuments.length > 0 && <GooeySidebarSeparator />}

                    {filteredDocuments.length > 0 && (
                      <GooeySidebarGroup label="Documents">
                        {filteredDocuments.map((item) => {
                          const Icon = item.icon
                          return (
                            <GooeySidebarItem
                              key={item.id}
                              active={activeId === item.id}
                              icon={<Icon className="size-4" />}
                              badge={
                                "tag" in item ? (
                                  <Badge variant="soft" size="sm">
                                    {item.tag}
                                  </Badge>
                                ) : undefined
                              }
                              onClick={() => setActiveId(item.id)}
                            >
                              {item.label}
                            </GooeySidebarItem>
                          )
                        })}
                      </GooeySidebarGroup>
                    )}

                    {(filteredPrimary.length > 0 ||
                      filteredDocuments.length > 0) &&
                      filteredUtility.length > 0 && <GooeySidebarSeparator />}

                    {filteredUtility.length > 0 && (
                      <GooeySidebarGroup label="Support">
                        {filteredUtility.map((item) => {
                          const Icon = item.icon
                          return (
                            <GooeySidebarItem
                              key={item.id}
                              active={activeId === item.id}
                              icon={<Icon className="size-4" />}
                              onClick={() => setActiveId(item.id)}
                            >
                              {item.label}
                            </GooeySidebarItem>
                          )
                        })}
                      </GooeySidebarGroup>
                    )}
                  </>
                )}
              </GooeySidebarContent>

              {/* Sticky Sidebar Footer */}
              <GooeySidebarFooter>
                <Button
                  variant="ghost"
                  className={cn(
                    "h-auto w-full justify-start gap-2.5 rounded-[12px] px-2 py-1.5 text-start",
                    isInverted &&
                      "text-(--color-bg) hover:bg-(--color-bg)/12"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px]",
                      isInverted
                        ? "bg-(--color-bg)/15 text-(--color-bg)"
                        : "bg-(--color-fg)/10 text-(--color-fg)"
                    )}
                  >
                    AK
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className={cn(
                        "truncate text-[12.5px] leading-tight font-normal",
                        isInverted ? "text-(--color-bg)" : "text-(--color-fg)"
                      )}
                    >
                      Alex Kim
                    </span>
                    <span
                      className={cn(
                        "truncate text-[11px] leading-tight",
                        isInverted
                          ? "text-(--color-bg)/60"
                          : "text-(--color-muted)"
                      )}
                    >
                      alex@acme.dev
                    </span>
                  </span>
                  <MoreVertical
                    className={cn(
                      "size-3.5 shrink-0",
                      isInverted
                        ? "text-(--color-bg)/60"
                        : "text-(--color-muted)"
                    )}
                    aria-hidden="true"
                  />
                </Button>
              </GooeySidebarFooter>
            </GooeySidebar>
          </motion.div>
        )}
      </div>
    </TooltipProvider>
  )
}
