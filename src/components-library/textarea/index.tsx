import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { useState } from "react"
import { Textarea } from "@/components/ui/textarea"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"

export default function TextareaShowcase({ meta }: ComponentShowcaseProps) {
  const [value, setValue] = useState("")
  const [grow] = useTweakBoolean(meta.slug, "grow", true)
  const [disabled] = useTweakBoolean(meta.slug, "disabled", false)
  const [placeholder] = useTweakString(meta.slug, "placeholder", "Write a message…")
  return (
    <ShowcaseStage slug={meta.slug}>
      <div className="grid w-full max-w-sm gap-2 text-sm">
        <label htmlFor="message" className="font-medium">
          Message
        </label>
        <Textarea
          id="message"
          autoGrow={grow}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={500}
          disabled={disabled}
          placeholder={placeholder}
          aria-describedby="count"
        />
        <span id="count" className="text-right text-xs text-(--color-muted) tabular-nums">
          {value.length} / 500
        </span>
      </div>
    </ShowcaseStage>
  )
}
