import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakNumber, useTweakString } from "@/components/detail/tweaks-config"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipProvider,
  type TooltipSide,
  type TooltipVariant,
} from "@/components/ui/tooltip"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function TooltipShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<TooltipVariant>(
    meta.slug,
    "variant",
    "inverted"
  )
  const [side] = useTweakString<TooltipSide>(meta.slug, "side", "top")
  const [delayDuration] = useTweakNumber(meta.slug, "delayDuration", 350)
  const [shortcut] = useTweakString(meta.slug, "shortcut", "⌘D")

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
    <TooltipProvider>
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <Tooltip
          content="Duplicate"
          shortcut={shortcut.trim() || undefined}
          variant={variant}
          side={side}
          delayDuration={delayDuration}
        >
          <Button variant="outline">Hover</Button>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
