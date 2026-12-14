import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Checkbox } from "@/components/ui/checkbox"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function CheckboxShowcase({ meta }: ComponentShowcaseProps) {
  const [checked, setChecked] = useState(true)
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [label] = useTweakString(
    meta.slug,
    "label",
    "Accept terms and conditions"
  )
  const [description] = useTweakString(meta.slug, "description", "")
  const [indeterminate] = useTweakBoolean(meta.slug, "indeterminate", false)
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
      <Checkbox
        checked={checked}
        onCheckedChange={setChecked}
        indeterminate={indeterminate}
        disabled={disabled}
        label={label || undefined}
        description={description || undefined}
      />
    </div>
  )
}
