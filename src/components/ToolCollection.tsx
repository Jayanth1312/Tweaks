import { Link } from "wouter"
import { ToolBlueprint } from "@/components/blueprint/ToolBlueprints"
import { cn } from "@/lib/utils"
import type { ToolMeta } from "@/tools/registry"

interface ToolCollectionProps {
  tools: ToolMeta[]
  columns?: 1 | 2
}

export function ToolCollection({
  tools,
  columns = 2,
}: ToolCollectionProps) {
  const isSingle = columns === 1

  return (
    <div
      className={cn(
        "grid grid-cols-1",
        isSingle ? "gap-10" : "gap-6 md:grid-cols-2"
      )}
    >
      {tools.map((tool) => (
        <Link
          key={tool.slug}
          href={`/tools/${tool.slug}`}
          className="squircle-corners group relative flex min-w-0 touch-manipulation flex-col gap-6 rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-4 focus-visible:ring-offset-(--color-panel)"
        >
          <div
            className={cn(
              "squircle-corners flex w-full items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 transition-[scale] duration-(--motion-dur-fast) ease-(--motion-ease-out) group-hover:border-(--color-border-strong) group-hover:bg-(--color-panel-float) group-active:scale-[0.985] motion-reduce:transition-none motion-reduce:group-active:scale-100 sm:p-6",
              isSingle ? "min-h-56 sm:min-h-80" : "min-h-48 sm:min-h-60"
            )}
          >
            <ToolBlueprint slug={tool.slug} size={isSingle ? "lg" : "md"} />
          </div>

          <div className="flex flex-col gap-4 px-1">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0 truncate text-xl font-medium text-foreground">
                {tool.title}
              </span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {tool.isHeuristic ? "Rule of thumb" : "Calculator"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{tool.blurb}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
