import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Input, type InputProps } from "@/components/ui/input"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function InputShowcase({ meta }: ComponentShowcaseProps) {
  const [value, setValue] = useState("")
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [size] = useTweakString<NonNullable<InputProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [label] = useTweakString(meta.slug, "label", "Display name")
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
        <Input
          size={size}
          label={label || undefined}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          clearable={clearable}
          onClear={() => setValue("")}
          error={error ? "Please enter a valid display name" : undefined}
        />
      </div>
    </div>
  )
}
