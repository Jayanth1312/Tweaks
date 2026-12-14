import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function SelectShowcase({ meta }: ComponentShowcaseProps) {
  const [easing, setEasing] = useState("spring-fast")
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [placeholder] = useTweakString(
    meta.slug,
    "placeholder",
    "Select an option..."
  )
  const [searchable] = useTweakBoolean(meta.slug, "searchable", true)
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
      <div className="w-full max-w-xs">
        <Select value={easing} onValueChange={setEasing} error={error}>
          <SelectTrigger aria-label="Select option">
            <SelectValue placeholder={placeholder || "Select an option..."} />
          </SelectTrigger>
          <SelectContent
            searchable={searchable}
            searchPlaceholder="Filter options..."
          >
            <SelectItem value="spring-fast">Fast Spring (400 / 30)</SelectItem>
            <SelectItem value="spring-press">Press Spring (700 / 32)</SelectItem>
            <SelectItem value="spring-settle">Settle Spring (260 / 26)</SelectItem>
            <SelectItem value="ease-out">Ease Out (0.22, 1, 0.36, 1)</SelectItem>
            <SelectItem value="ease-in-out">Ease In-Out (0.65, 0, 0.35, 1)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
