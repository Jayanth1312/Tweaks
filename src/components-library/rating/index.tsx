import { useState } from "react"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Rating } from "@/components/ui/rating"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { ShowcaseStage } from "../showcase-stage"

export default function RatingShowcase({ meta }: ComponentShowcaseProps) {
  const [value, setValue] = useState(4)
  const [size] = useTweakString<"sm" | "md" | "lg">(meta.slug, "size", "md")
  const [disabled] = useTweakBoolean(meta.slug, "disabled", false)

  return (
    <ShowcaseStage slug={meta.slug}>
      <div className="flex flex-col items-center gap-2">
        <span id="rating-question" className="text-lg font-medium tracking-tight">
          How was your experience?
        </span>
        <Rating
          aria-labelledby="rating-question"
          value={value}
          onValueChange={setValue}
          size={size}
          disabled={disabled}
        />
        <span className="text-sm text-(--color-muted)">
          {["Very poor", "Poor", "Fair", "Good", "Excellent"][value - 1]}
        </span>
      </div>
    </ShowcaseStage>
  )
}
