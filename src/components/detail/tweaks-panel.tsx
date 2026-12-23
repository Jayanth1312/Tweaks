import { useEffect, useId, useRef } from "react"
import { RotateCcw, SlidersHorizontal } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import type { ComponentMeta } from "@/components-library/registry"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MASCOT_SHAPE_SPECS, type MascotShape } from "@/components/ui/mascot"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useViewportBounds } from "@/hooks/use-viewport-bounds"
import { springs } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"
import {
  usePreviewControl,
  usePreviewControlContext,
} from "./preview-controls"
import { bottomBarIconButtonClass } from "./bottom-bar-button"
import { Tooltip } from "./tooltip"
import {
  getComponentTweaks,
  tweakControlKey,
  type ColorSwatchesTweakControl,
  type MascotShapeTweakControl,
  type SegmentedTweakControl,
  type SelectTweakControl,
  type SliderTweakControl,
  type TextTweakControl,
  type ToggleTweakControl,
  type TweakControl,
} from "./tweaks-config"

function clamp(n: number, lo: number, hi: number) {
  return Math.min(Math.max(n, lo), hi)
}

function SegmentedRow({
  slug,
  control,
}: {
  slug: string
  control: SegmentedTweakControl
}) {
  const { getValue, setValue } = usePreviewControlContext()
  const key = tweakControlKey(slug, control.key)
  const value = getValue(key, control.defaultValue)

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-(--color-fg) select-none">
        {control.label}
      </span>
      <Tabs
        variant="segmented"
        size="sm"
        value={value}
        onValueChange={(next) => {
          setValue(key, next)
          const option = control.options.find((item) => item.value === next)
          for (const [otherKey, otherValue] of Object.entries(option?.updates ?? {})) {
            setValue(tweakControlKey(slug, otherKey), otherValue)
          }
        }}
      >
        <TabsList aria-label={control.label} className="w-full">
          {control.options.map((opt) => (
            <TabsTrigger
              key={opt.value}
              value={opt.value}
              className="min-w-0 flex-1 touch-manipulation px-1.5"
            >
              {opt.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}

function SelectRow({
  slug,
  control,
}: {
  slug: string
  control: SelectTweakControl
}) {
  const labelId = useId()
  const [value, setValue] = usePreviewControl(
    tweakControlKey(slug, control.key),
    control.defaultValue
  )
  const activeOption =
    control.options.find((opt) => opt.value === value) ?? control.options[0]

  return (
    <div className="flex flex-col gap-2">
      <span
        id={labelId}
        className="text-xs font-medium text-(--color-fg) select-none"
      >
        {control.label}
      </span>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger size="sm" aria-labelledby={labelId}>
          <span className="truncate font-medium">
            {activeOption?.label ?? value}
          </span>
        </SelectTrigger>
        <SelectContent
          portal
          searchable={control.options.length > 8}
          searchPlaceholder={`Filter ${control.label.toLowerCase()}...`}
        >
          {control.options.map((opt) => (
            <SelectItem
              key={opt.value}
              value={opt.value}
              className="py-1.5 text-xs"
            >
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function SliderRow({
  slug,
  control,
}: {
  slug: string
  control: SliderTweakControl
}) {
  const [raw, setRaw] = usePreviewControl(
    tweakControlKey(slug, control.key),
    String(control.defaultValue)
  )
  const parsed = Number(raw)
  const value = clamp(
    Number.isFinite(parsed) ? parsed : control.defaultValue,
    control.min,
    control.max
  )
  const step = control.step ?? 1
  const decimals = (step.toString().split(".")[1] ?? "").length

  return (
    <Slider
      size="sm"
      label={control.label}
      showValue
      min={control.min}
      max={control.max}
      step={step}
      value={value}
      formatValue={(v) => {
        const formatted = decimals > 0 ? v.toFixed(decimals) : String(v)
        return `${formatted}${control.unit ?? ""}`
      }}
      onValueChange={(next) => setRaw(String(next))}
    />
  )
}

function TextRow({
  slug,
  control,
}: {
  slug: string
  control: TextTweakControl
}) {
  const [value, setValue] = usePreviewControl(
    tweakControlKey(slug, control.key),
    control.defaultValue
  )

  return (
    <Input
      size="sm"
      label={control.label}
      value={value}
      maxLength={control.maxLength}
      placeholder={control.placeholder}
      clearable
      onClear={() => setValue("")}
      onChange={(e) => setValue(e.target.value)}
      containerClassName="gap-2"
      inputClassName="text-base sm:text-xs"
    />
  )
}

function ToggleRow({
  slug,
  control,
}: {
  slug: string
  control: ToggleTweakControl
}) {
  const [raw, setRaw] = usePreviewControl(
    tweakControlKey(slug, control.key),
    control.defaultValue ? "true" : "false"
  )
  const checked = raw === "true"

  return (
    <Switch
      size="sm"
      label={
        <span className="text-xs font-medium text-(--color-fg)">
          {control.label}
        </span>
      }
      checked={checked}
      onCheckedChange={(next) => setRaw(next ? "true" : "false")}
    />
  )
}

function MascotShapeRow({
  slug,
  control,
}: {
  slug: string
  control: MascotShapeTweakControl
}) {
  const [value, setValue] = usePreviewControl(
    tweakControlKey(slug, control.key),
    control.defaultValue
  )
  const [color] = usePreviewControl(tweakControlKey(slug, "color"), "#EFECE4")

  const isLightColor = (() => {
    if (!color.startsWith("#") || color.length !== 7) return false
    const r = Number.parseInt(color.slice(1, 3), 16)
    const g = Number.parseInt(color.slice(3, 5), 16)
    const b = Number.parseInt(color.slice(5, 7), 16)
    return 0.299 * r + 0.587 * g + 0.114 * b > 190
  })()

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-(--color-fg) select-none">
        {control.label}
      </span>
      <div
        role="radiogroup"
        aria-label={control.label}
        className="grid grid-cols-4 gap-1.5"
      >
        {control.options.map((opt) => {
          const shape = opt.value as MascotShape
          const spec = MASCOT_SHAPE_SPECS[shape]
          const selected = value === opt.value
          const eyeWidth = 4
          const leftEyeX = 20 - spec.eyeGap / 2 - eyeWidth
          const rightEyeX = 20 + spec.eyeGap / 2

          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setValue(opt.value)
              }}
              className={cn(
                "squircle-corners flex cursor-pointer touch-manipulation flex-col items-center gap-1 rounded-xl border px-1.5 py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
                selected
                  ? "border-(--color-fg) bg-(--color-surface-2)"
                  : "border-transparent hover:bg-(--color-surface-2)/60"
              )}
            >
              <svg
                viewBox="0 0 40 40"
                className="size-8 shrink-0"
                aria-hidden="true"
              >
                <path d={spec.path} fill={color} />
                <rect
                  x={leftEyeX}
                  y={spec.eyeY}
                  width={eyeWidth}
                  height={spec.eyeHeight}
                  rx={eyeWidth / 2}
                  fill={isLightColor ? "#111113" : "#ffffff"}
                />
                <rect
                  x={rightEyeX}
                  y={spec.eyeY}
                  width={eyeWidth}
                  height={spec.eyeHeight}
                  rx={eyeWidth / 2}
                  fill={isLightColor ? "#111113" : "#ffffff"}
                />
              </svg>
              <span
                className={cn(
                  "text-[11px] leading-tight",
                  selected
                    ? "font-medium text-(--color-fg)"
                    : "text-(--color-muted)"
                )}
              >
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ColorSwatchesRow({
  slug,
  control,
}: {
  slug: string
  control: ColorSwatchesTweakControl
}) {
  const [value, setValue] = usePreviewControl(
    tweakControlKey(slug, control.key),
    control.defaultValue
  )

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-(--color-fg) select-none">
        {control.label}
      </span>
      <div
        role="radiogroup"
        aria-label={control.label}
        className="grid grid-cols-6 gap-2.5"
      >
        {control.options.map((opt) => {
          const selected = value.toLowerCase() === opt.value.toLowerCase()
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={opt.label}
              title={opt.label}
              onClick={() => {
                setValue(opt.value)
              }}
              className={cn(
                "size-7 cursor-pointer touch-manipulation rounded-full border border-black/15 transition-transform outline-none dark:border-white/15 focus-visible:ring-2 focus-visible:ring-(--color-accent)",
                selected
                  ? "ring-2 ring-(--color-fg) ring-offset-2 ring-offset-(--color-surface)"
                  : "hover:scale-105"
              )}
              style={{ backgroundColor: opt.value }}
            />
          )
        })}
      </div>
    </div>
  )
}

function TweakControlRow({
  slug,
  control,
}: {
  slug: string
  control: TweakControl
}) {
  switch (control.kind) {
    case "segmented":
      return <SegmentedRow slug={slug} control={control} />
    case "select":
      return <SelectRow slug={slug} control={control} />
    case "slider":
      return <SliderRow slug={slug} control={control} />
    case "text":
      return <TextRow slug={slug} control={control} />
    case "toggle":
      return <ToggleRow slug={slug} control={control} />
    case "mascot-shape":
      return <MascotShapeRow slug={slug} control={control} />
    case "color-swatches":
      return <ColorSwatchesRow slug={slug} control={control} />
  }
}

interface TweaksPanelProps {
  meta: ComponentMeta
  open: boolean
  onOpenChange: (open: boolean) => void
  hasBottomInstall?: boolean
  /** Renders the trigger inline (e.g. inside the preview bottom bar). */
  inline?: boolean
}

export function TweaksPanel({
  meta,
  open,
  onOpenChange,
  hasBottomInstall = false,
  inline = false,
}: TweaksPanelProps) {
  const controls = getComponentTweaks(meta.slug)
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const { values, clearPrefix } = usePreviewControlContext()
  const viewport = useViewportBounds()
  const reduceMotion = useReducedMotion() ?? false
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      if (containerRef.current?.contains(target)) return
      if (target.closest('[role="listbox"]')) return
      onOpenChange(false)
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open, onOpenChange])

  if (controls.length === 0 || view === "blueprint") return null

  const prefix = `${meta.slug}-tweak-`
  const hasChanges = controls.some((ctrl) => {
    const key = tweakControlKey(meta.slug, ctrl.key)
    const current = values[key]
    if (current === undefined) return false
    const def =
      typeof ctrl.defaultValue === "boolean"
        ? ctrl.defaultValue
          ? "true"
          : "false"
        : String(ctrl.defaultValue)
    return current !== def
  })

  const isCompactViewport = viewport.width > 0 && viewport.width < 640
  const panelWidth = Math.max(
    248,
    Math.min(328, viewport.width - 56)
  )
  const panelMaxHeight = Math.max(
    200,
    Math.min(500, viewport.height - (isCompactViewport ? 140 : 180))
  )

  return (
    <div
      ref={containerRef}
      className={cn(
        "pointer-events-auto z-40",
        inline
          ? "relative"
          : cn(
              "absolute right-3 md:right-4 md:bottom-4",
              hasBottomInstall ? "bottom-28" : "bottom-14"
            )
      )}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`${meta.title} tweaks`}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.97 }
            }
            transition={reduceMotion ? { duration: 0.01 } : springs.fast}
            style={{
              width: isCompactViewport ? undefined : panelWidth,
              maxHeight: panelMaxHeight,
              transformOrigin: isCompactViewport ? "bottom center" : "bottom right",
            }}
            className={cn(
              "squircle-corners z-50 flex flex-col overflow-hidden rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-surface) text-(--color-fg) shadow-[0_12px_36px_-8px_rgb(0_0_0/0.18)] dark:shadow-[0_16px_40px_-8px_rgb(0_0_0/0.55)]",
              isCompactViewport
                ? "fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+3.75rem)] mx-auto max-w-sm"
                : "absolute right-0 bottom-full mb-2"
            )}
          >
            <div className="flex shrink-0 flex-col gap-3 px-4 pt-3.5 pb-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-[13px] font-medium tracking-tight text-(--color-fg)">
                  {meta.title}
                </h2>
                <span className="shrink-0 text-[11px] font-medium text-(--color-muted)">
                  Tweaks
                </span>
              </div>
              <div className="h-px bg-(--color-border)" />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
              <div className="flex flex-col gap-4">
                {controls.map((control) => (
                  <TweakControlRow
                    key={control.key}
                    slug={meta.slug}
                    control={control}
                  />
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 px-4 pt-0 pb-3.5">
              <div className="h-px bg-(--color-border)" />
              <Button
                variant="soft"
                size="sm"
                disabled={!hasChanges}
                onClick={() => clearPrefix(prefix)}
                className="w-full touch-manipulation"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Reset tweaks</span>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Tooltip content={open ? null : "Controls"} side="top">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          hoverSound={false}
          aria-label={open ? "Close controls" : "Open controls"}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => {
            onOpenChange(!open)
          }}
          className={cn(
            bottomBarIconButtonClass,
            open && "border-(--color-border-strong)"
          )}
        >
          <SlidersHorizontal
            className="size-4.5"
            aria-hidden="true"
          />
        </Button>
      </Tooltip>
    </div>
  )
}
