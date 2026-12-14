import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupProps,
} from "@/components/ui/radio-group"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { cn } from "@/lib/utils"

export default function RadioGroupShowcase({ meta }: ComponentShowcaseProps) {
  const [value, setValue] = useState("one")
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<RadioGroupProps["variant"]>>(
    meta.slug,
    "variant",
    "default"
  )
  const [orientation] = useTweakString<
    NonNullable<RadioGroupProps["orientation"]>
  >(meta.slug, "orientation", "horizontal")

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
      <RadioGroup
        variant={variant}
        orientation={orientation}
        value={value}
        onValueChange={setValue}
        className={cn(
          variant === "card"
            ? orientation === "vertical"
              ? "w-full max-w-xs gap-3"
              : "flex-wrap justify-center gap-3"
            : orientation === "vertical"
              ? "gap-4"
              : "flex-wrap justify-center gap-x-5 gap-y-3 sm:gap-6"
        )}
      >
        <RadioGroupItem value="one" label="Option 1" />
        <RadioGroupItem value="two" label="Option 2" />
        <RadioGroupItem value="three" label="Option 3" />
      </RadioGroup>
    </div>
  )
}
