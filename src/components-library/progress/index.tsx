import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import {
  useTweakBoolean,
  useTweakNumber,
  useTweakString,
} from "@/components/detail/tweaks-config"
import {
  Progress,
  type ProgressGlow,
  type ProgressSize,
  type ProgressVariant,
} from "@/components/ui/progress"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function ProgressShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<ProgressVariant>(
    meta.slug,
    "variant",
    "comet"
  )
  const [glow] = useTweakString<ProgressGlow>(meta.slug, "glow", "accent")
  const [size] = useTweakString<ProgressSize>(meta.slug, "size", "md")
  const [value] = useTweakNumber(meta.slug, "value", 68)
  const [indeterminate] = useTweakBoolean(meta.slug, "indeterminate", false)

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
      <div className="w-full max-w-md">
        <Progress
          value={value}
          size={size}
          variant={variant}
          glow={glow}
          indeterminate={indeterminate}
        />
      </div>
    </div>
  )
}
