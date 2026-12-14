import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import {
  ExpandingAiInput,
  type ExpandingAiInputProps,
} from "@/components/ui/expanding-ai-input"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function ExpandingAiInputShowcase({
  meta,
}: ComponentShowcaseProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")
  const [thinking, setThinking] = useState(false)
  const [webSearch, setWebSearch] = useState(false)
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [align] = useTweakString<NonNullable<ExpandingAiInputProps["align"]>>(
    meta.slug,
    "align",
    "center"
  )
  const [placeholder] = useTweakString(
    meta.slug,
    "placeholder",
    "Ask anything..."
  )
  const [showPlusButton] = useTweakBoolean(meta.slug, "showPlusButton", true)
  const [showThinkToggle] = useTweakBoolean(meta.slug, "showThinkToggle", true)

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
    <div className="detail-preview-enter relative flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <ExpandingAiInput
        align={align}
        placeholder={placeholder || "Ask anything..."}
        showPlusButton={showPlusButton}
        showThinkToggle={showThinkToggle}
        overlayScope="container"
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={setValue}
        thinking={thinking}
        onThinkingChange={setThinking}
        webSearch={webSearch}
        onWebSearchChange={setWebSearch}
      />
    </div>
  )
}
