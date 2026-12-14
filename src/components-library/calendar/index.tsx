import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react"
import { GripVertical } from "lucide-react"
import { motion, useMotionValue } from "motion/react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { Calendar, type DateRangeValue } from "@/components/ui/calendar"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { playClickSound } from "@/lib/sound"

const PAD_X = 16
const PAD_TOP = 16
const PAD_BOTTOM = 76
const DRAG_THRESHOLD = 4
const COMPONENT_W = 342
const COMPONENT_H = 82

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export default function CalendarShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [range, setRange] = useState<DateRangeValue | undefined>(undefined)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 })

  const x = useMotionValue(PAD_X)
  const y = useMotionValue(PAD_TOP)

  const dragStateRef = useRef<{
    active: boolean
    moved: boolean
    pointerId: number
    startClientX: number
    startClientY: number
    originX: number
    originY: number
  } | null>(null)

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      setStageSize({ width: rect.width, height: rect.height })
    }

    updateSize()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [view])

  const effectiveWidth =
    stageSize.width > 0
      ? Math.min(COMPONENT_W, Math.max(220, stageSize.width - PAD_X * 2))
      : COMPONENT_W
  const effectivePadBottom =
    stageSize.width > 0 && stageSize.width < 640 ? 116 : PAD_BOTTOM

  const maxX =
    stageSize.width > 0
      ? Math.max(PAD_X, stageSize.width - PAD_X - effectiveWidth)
      : PAD_X
  const maxY =
    stageSize.height > 0
      ? Math.max(PAD_TOP, stageSize.height - effectivePadBottom - COMPONENT_H)
      : PAD_TOP

  const defaultPos = useMemo(() => {
    if (stageSize.width === 0 || stageSize.height === 0) {
      return { x: PAD_X, y: PAD_TOP }
    }
    return {
      x: clamp(Math.round((stageSize.width - effectiveWidth) / 2), PAD_X, maxX),
      y: clamp(
        Math.round((stageSize.height - effectivePadBottom - COMPONENT_H) * 0.42),
        PAD_TOP,
        maxY
      ),
    }
  }, [stageSize.width, stageSize.height, effectiveWidth, effectivePadBottom, maxX, maxY])

  const activePos = pos ?? defaultPos
  const clampedPos =
    stageSize.width > 0 && stageSize.height > 0
      ? {
          x: clamp(activePos.x, PAD_X, maxX),
          y: clamp(activePos.y, PAD_TOP, maxY),
        }
      : activePos

  useLayoutEffect(() => {
    if (isDragging) return
    x.set(clampedPos.x)
    y.set(clampedPos.y)
  }, [clampedPos.x, clampedPos.y, isDragging, x, y])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 || stageSize.width === 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      dragStateRef.current = {
        active: true,
        moved: false,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: x.get(),
        originY: y.get(),
      }
    },
    [stageSize.width, x, y]
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragStateRef.current
      if (!drag || !drag.active || e.pointerId !== drag.pointerId) return
      const dx = e.clientX - drag.startClientX
      const dy = e.clientY - drag.startClientY

      if (!drag.moved) {
        if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        drag.moved = true
        setIsDragging(true)
      }

      const boundMaxX = Math.max(PAD_X, stageSize.width - PAD_X - effectiveWidth)
      const boundMaxY = Math.max(
        PAD_TOP,
        stageSize.height - effectivePadBottom - COMPONENT_H
      )
      x.set(clamp(drag.originX + dx, PAD_X, boundMaxX))
      y.set(clamp(drag.originY + dy, PAD_TOP, boundMaxY))
      window.dispatchEvent(new Event("tweak:reposition"))
    },
    [stageSize.width, stageSize.height, effectiveWidth, effectivePadBottom, x, y]
  )

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragStateRef.current
      if (!drag || !drag.active || e.pointerId !== drag.pointerId) return
      dragStateRef.current = null
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
      if (!drag.moved) return
      setIsDragging(false)
      setPos({ x: x.get(), y: y.get() })
      playClickSound()
    },
    [x, y]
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

  return (
    <div
      ref={stageRef}
      className="detail-preview-enter relative h-full w-full overflow-visible"
    >
      {stageSize.width > 0 && (
        <motion.div
          style={{ x, y, width: effectiveWidth }}
          className="group absolute top-0 left-0 z-20 flex items-center gap-1.5"
        >
          <button
            type="button"
            aria-label="Drag calendar to test top or bottom placement"
            title="Drag to reposition"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className={
              isDragging
                ? "squircle-corners flex h-10 w-6 shrink-0 cursor-grabbing touch-none items-center justify-center rounded-[8px] text-(--color-fg) opacity-100"
                : "squircle-corners flex h-10 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-[8px] text-(--color-muted) opacity-35 transition-opacity [@media(hover:none)]:opacity-70 [@media(hover:hover)]:group-hover:opacity-90 [@media(hover:hover)]:hover:text-(--color-fg) focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-(--color-accent)"
            }
          >
            <GripVertical className="size-4" aria-hidden="true" />
          </button>

          <Calendar
            value={range}
            onValueChange={setRange}
            side="bottom"
            align="start"
            className="min-w-0 flex-1 w-full"
          />
        </motion.div>
      )}
    </div>
  )
}
