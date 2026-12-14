import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Switch, type SwitchProps } from "@/components/ui/switch"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function SwitchShowcase({ meta }: ComponentShowcaseProps) {
  const [checked, setChecked] = useState(true)
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [size] = useTweakString<NonNullable<SwitchProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [label] = useTweakString(meta.slug, "label", "Bouncy detent")
  const [description] = useTweakString(meta.slug, "description", "")
  const [disabled] = useTweakBoolean(meta.slug, "disabled", false)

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
      <Switch
        size={size}
        disabled={disabled}
        label={label || undefined}
        description={description || undefined}
        checked={checked}
        onCheckedChange={setChecked}
      />
    </div>
  )
}
