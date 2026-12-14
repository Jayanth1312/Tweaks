import { useRef } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import {
  useTweakBoolean,
  useTweakNumber,
  useTweakString,
} from "@/components/detail/tweaks-config"
import { Mascot, type MascotProps, type MascotShape } from "@/components/ui/mascot"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function MascotShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [shape] = useTweakString<MascotShape>(meta.slug, "shape", "squircle")
  const [color] = useTweakString(meta.slug, "color", "#EFECE4")
  const [size] = useTweakString<NonNullable<MascotProps["size"]>>(
    meta.slug,
    "size",
    "xl"
  )
  const [proximity] = useTweakNumber(meta.slug, "proximity", 144)
  const [animated] = useTweakBoolean(meta.slug, "animated", true)
  const [followCursor] = useTweakBoolean(meta.slug, "followCursor", true)
  const zoneRef = useRef<HTMLDivElement | null>(null)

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
      <div
        ref={zoneRef}
        className="flex h-[80%] w-[80%] items-center justify-center"
      >
        <Mascot
          shape={shape}
          size={size}
          color={color}
          proximity={proximity}
          animated={animated}
          followCursor={followCursor}
          label="Mascot"
          trackingRef={zoneRef}
        />
      </div>
    </div>
  )
}
