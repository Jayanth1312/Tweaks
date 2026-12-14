import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import { Kbd, KbdGroup, type KbdProps } from "@/components/ui/kbd"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function KbdShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<KbdProps["variant"]>>(
    meta.slug,
    "variant",
    "default"
  )
  const [size] = useTweakString<NonNullable<KbdProps["size"]>>(
    meta.slug,
    "size",
    "md"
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
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <div className="squircle-corners inline-flex max-w-full items-center justify-between gap-4 sm:gap-6 rounded-[14px] border-[0.5px] border-(--color-border) bg-(--color-showcase-card) px-4 py-2.5">
        <span className="text-sm text-(--color-fg)">Toggle theme</span>
        <KbdGroup>
          <Kbd variant={variant} size={size}>
            T
          </Kbd>
        </KbdGroup>
      </div>
    </div>
  )
}
