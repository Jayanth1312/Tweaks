import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { CaseUpper, Copy, RotateCcw, Scissors, Trash2, Wrench } from "lucide-react"
import { useState } from "react"
import { ContextMenu } from "@/components/ui/context-menu"
import { useTweakBoolean } from "@/components/detail/tweaks-config"

export default function ContextShowcase({ meta }: ComponentShowcaseProps) {
  const [nested] = useTweakBoolean(meta.slug, "nested", true)
  const [message, setMessage] = useState("")
  const [content, setContent] = useState("Project notes")
  function update(value: string) {
    setMessage("")
    setContent(value)
  }
  async function copy(cut: boolean) {
    try {
      await navigator.clipboard.writeText(content)
      if (cut) setContent("")
      setMessage(cut ? "Cut to clipboard" : "Copied to clipboard")
    } catch {
      setMessage("Clipboard unavailable")
    }
  }
  const tools = [
    {
      label: "Uppercase",
      icon: <CaseUpper />,
      onSelect: () => update(content.toUpperCase()),
      disabled: !content,
    },
    { label: "Restore original", icon: <RotateCcw />, onSelect: () => update("Project notes") },
    {
      label: "Delete",
      icon: <Trash2 />,
      separatorBefore: true,
      danger: true,
      onSelect: () => update(""),
      disabled: !content,
    },
  ]
  return (
    <ShowcaseStage slug={meta.slug}>
      <ContextMenu
        className="grid min-h-48 w-full max-w-sm place-content-center gap-2 rounded-2xl border border-dashed border-(--color-border-strong) text-center text-sm select-none focus-visible:outline-(--color-accent) [-webkit-touch-callout:none]"
        items={[
          { label: "Copy", icon: <Copy />, disabled: !content, onSelect: () => copy(false) },
          { label: "Cut", icon: <Scissors />, disabled: !content, onSelect: () => copy(true) },
          ...(nested ? [{ label: "More tools", icon: <Wrench />, items: tools }] : tools),
        ]}
      >
        <span aria-live="polite">{content || "Empty"}</span>
        {message && (
          <span role="status" className="text-xs">
            {message}
          </span>
        )}
        <span className="text-(--color-muted) pointer-coarse:hidden">Right-click here</span>
        <span className="hidden text-(--color-muted) pointer-coarse:block">Touch and hold</span>
      </ContextMenu>
    </ShowcaseStage>
  )
}
