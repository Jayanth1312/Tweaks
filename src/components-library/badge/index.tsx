import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function BadgeShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<BadgeProps["variant"]>>(
    meta.slug,
    "variant",
    "outline"
  )
  const [size] = useTweakString<NonNullable<BadgeProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [label] = useTweakString(meta.slug, "label", "Badge")
  const [dot] = useTweakBoolean(meta.slug, "dot", false)
  const [pulse] = useTweakBoolean(meta.slug, "pulse", false)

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
      <Badge variant={variant} size={size} dot={dot} pulse={dot && pulse}>
        {label.trim() || "Badge"}
      </Badge>
    </div>
  )
}
