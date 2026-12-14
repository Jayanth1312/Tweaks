import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import {
  FlipClock,
  type FlipClockSize,
  type FlipClockVariant,
} from "@/components/ui/flip-clock"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function FlipClockShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<FlipClockVariant>(
    meta.slug,
    "variant",
    "clock"
  )
  const [size] = useTweakString<FlipClockSize>(meta.slug, "size", "lg")
  const [hour12] = useTweakBoolean(meta.slug, "hour12", true)
  const [showSeconds] = useTweakBoolean(meta.slug, "showSeconds", true)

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
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <FlipClock
        variant={variant}
        size={size}
        hour12={hour12}
        showSeconds={showSeconds}
        defaultTimerSeconds={300}
      />
    </div>
  )
}
