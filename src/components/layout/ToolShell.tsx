import { useState, type ReactNode } from "react"
import { ArrowLeft } from "runeicons-react/icons/ArrowLeft"
import { RotateCcw } from "runeicons-react/icons/RotateCcw"
import { Link } from "wouter"
import { CopyButton } from "@/components/CopyButton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ToolShellProps {
  title: string
  problem: string
  isHeuristic?: boolean
  onReset: () => void
  inputs: ReactNode
  preview: ReactNode
  output: string
  tailwindOutput?: string
  explanation?: string
}

export function ToolShell({
  title,
  problem,
  isHeuristic = false,
  onReset,
  inputs,
  preview,
  output,
  tailwindOutput,
  explanation,
}: ToolShellProps) {
  const [format, setFormat] = useState<"css" | "tailwind">("css")

  const hasTailwind = Boolean(tailwindOutput)
  const activeOutput =
    format === "tailwind" && tailwindOutput ? tailwindOutput : output

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div>
          <Link
            href="/tools"
            className="hit-area-44 squircle-corners inline-flex touch-manipulation items-center gap-2 rounded-[8px] text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft size={16} />
            <span>Tools</span>
          </Link>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-medium tracking-tight text-foreground">
                {title}
              </h1>
              {isHeuristic && (
                <Badge variant="outline">Rule of thumb</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{problem}</p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="touch-manipulation self-start font-normal"
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="squircle-corners flex flex-col gap-4 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Inputs
          </h2>
          <div className="flex flex-col gap-4">{inputs}</div>
        </div>

        <div className="squircle-corners flex flex-col gap-4 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Live preview
          </h2>
          <div className="squircle-corners flex min-h-40 flex-1 items-center justify-center rounded-[12px] border border-dashed border-(--color-border) bg-(--color-panel)/60 p-4 sm:p-6">
            {preview}
          </div>
        </div>
      </div>

      <div className="squircle-corners flex flex-col gap-3 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Output
            </span>
            {hasTailwind && (
              <div
                role="tablist"
                aria-label="Output format"
                className="squircle-corners inline-flex items-center gap-1 rounded-[12px] border-[0.5px] border-(--color-border) bg-(--color-panel) p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={format === "css"}
                  onClick={() => setFormat("css")}
                  className={cn(
                    "squircle-corners min-h-9 touch-manipulation rounded-[8px] px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                    format === "css"
                      ? "bg-(--color-bg) text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  CSS
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={format === "tailwind"}
                  onClick={() => setFormat("tailwind")}
                  className={cn(
                    "squircle-corners min-h-9 touch-manipulation rounded-[8px] px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                    format === "tailwind"
                      ? "bg-(--color-bg) text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Tailwind v4
                </button>
              </div>
            )}
          </div>

          <CopyButton value={activeOutput} />
        </div>

        <pre className="squircle-corners overflow-x-auto rounded-[12px] border-[0.5px] border-(--color-border) bg-(--color-panel)/60 p-4 font-mono text-xs leading-relaxed text-foreground">
          <code>{activeOutput}</code>
        </pre>

        {explanation && (
          <p className="text-xs text-muted-foreground">{explanation}</p>
        )}
      </div>
    </section>
  )
}
