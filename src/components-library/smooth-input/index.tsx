import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { SmoothInput, type SmoothInputProps } from "@/components/ui/smooth-input"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function SmoothInputShowcase({ meta }: ComponentShowcaseProps) {
  const [value, setValue] = useState("")
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [caretVariant] = useTweakString<
    NonNullable<SmoothInputProps["caretVariant"]>
  >(meta.slug, "caretVariant", "default")
  const [size] = useTweakString<NonNullable<SmoothInputProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [label] = useTweakString(meta.slug, "label", "Smooth input")
  const [placeholder] = useTweakString(
    meta.slug,
    "placeholder",
    "Type something..."
  )
  const [clearable] = useTweakBoolean(meta.slug, "clearable", true)
  const [error] = useTweakBoolean(meta.slug, "error", false)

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
      <div className="w-full max-w-sm">
        <SmoothInput
          caretVariant={caretVariant}
          size={size}
          label={label || undefined}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClear={() => setValue("")}
          clearable={clearable}
          error={error ? "Please enter a valid input" : undefined}
        />
      </div>
    </div>
  )
}
