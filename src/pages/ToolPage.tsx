import { Suspense } from "react"
import { useParams } from "wouter"
import { NotFound } from "@/pages/NotFound"
import { getToolBySlug } from "@/tools/registry"

function ToolLoadingFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tool"
      className="flex flex-col gap-8"
    >
      <div className="flex flex-col gap-3">
        <div className="squircle-corners h-4 w-16 rounded-[8px] bg-muted" />
        <div className="squircle-corners h-8 w-48 rounded-[8px] bg-muted" />
        <div className="squircle-corners h-4 w-80 max-w-full rounded-[8px] bg-muted/70" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="squircle-corners h-56 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
          <div className="squircle-corners h-4 w-20 rounded-[8px] bg-muted" />
        </div>
        <div className="squircle-corners h-56 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
          <div className="squircle-corners h-4 w-24 rounded-[8px] bg-muted" />
        </div>
      </div>

      <div className="squircle-corners h-36 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-4 sm:p-6">
        <div className="squircle-corners h-4 w-20 rounded-[8px] bg-muted" />
      </div>
    </div>
  )
}

export function ToolPage() {
  const { slug } = useParams<{ slug: string }>()
  const tool = slug ? getToolBySlug(slug) : undefined

  if (!tool) {
    return <NotFound />
  }

  const LazyTool = tool.component

  return (
    <Suspense fallback={<ToolLoadingFallback />}>
      <LazyTool meta={tool} />
    </Suspense>
  )
}
