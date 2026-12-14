import { Plus } from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Button, type ButtonProps } from "@/components/ui/button"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function ButtonShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<ButtonProps["variant"]>>(
    meta.slug,
    "variant",
    "solid"
  )
  const [size] = useTweakString<NonNullable<ButtonProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [label] = useTweakString(meta.slug, "label", "Button")
  const [loading] = useTweakBoolean(meta.slug, "loading", false)

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const isIconSize = size === "icon-sm" || size === "icon" || size === "icon-lg"
  const resolvedLabel = label.trim() || "Button"

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <Button
        variant={variant}
        size={size}
        loading={loading}
        aria-label={isIconSize ? resolvedLabel : undefined}
      >
        {isIconSize ? (
          <Plus className="size-4" aria-hidden="true" />
        ) : (
          resolvedLabel
        )}
      </Button>
    </div>
  )
}
