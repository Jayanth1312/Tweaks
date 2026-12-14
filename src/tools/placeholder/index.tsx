import { useState } from "react"
import { ToolShell } from "@/components/layout/ToolShell"
import type { ToolComponentProps } from "@/tools/registry"

const DEFAULT_VALUE = 16

export default function PlaceholderTool({ meta }: ToolComponentProps) {
  const [value, setValue] = useState(DEFAULT_VALUE)

  function handleReset() {
    setValue(DEFAULT_VALUE)
  }

  const cssOutput = `.${meta.slug} {\n  --tweak-value: ${value}px;\n  border-radius: ${value}px;\n}`
  const tailwindOutput = meta.supportsTailwind
    ? `@theme {\n  --radius-tweak: ${value}px;\n}`
    : undefined

  return (
    <ToolShell
      title={meta.title}
      problem={meta.problem}
      isHeuristic={meta.isHeuristic}
      onReset={handleReset}
      inputs={
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="placeholder-value"
              className="text-sm font-medium text-foreground"
            >
              Sample token (4px grid)
            </label>
            <span className="font-mono text-xs text-muted-foreground">
              {value}px
            </span>
          </div>

          <input
            id="placeholder-value"
            type="range"
            min={4}
            max={32}
            step={4}
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
            className="w-full accent-foreground"
          />

          <p className="text-xs leading-relaxed text-muted-foreground">
            Shell preview for{" "}
            <span className="font-medium text-foreground">{meta.title}</span>.
            Dedicated interactive controls arrive in Phase 2.
          </p>
        </div>
      }
      preview={
        <div className="flex flex-col items-center gap-4">
          <div
            className="squircle-corners flex size-24 items-center justify-center border-[0.5px] border-(--color-border) bg-(--color-bg) text-xs font-medium text-foreground shadow-xs transition-[border-radius]"
            style={{ borderRadius: `${value}px` }}
          >
            {value}px
          </div>
          <span className="text-xs text-muted-foreground">
            4px-aligned preview surface
          </span>
        </div>
      }
      output={cssOutput}
      tailwindOutput={tailwindOutput}
      explanation="Every tool includes a live preview, reset control, and copyable CSS or Tailwind v4 output."
    />
  )
}
