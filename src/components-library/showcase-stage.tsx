import type { ReactNode } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"

export function ShowcaseStage({ slug, children }: { slug: string; children: ReactNode }) {
  const [view] = usePreviewControl(`${slug}-view`, "preview")
  return (
    <div className="detail-preview-enter flex h-full w-full flex-col items-center overflow-auto px-3 pt-4 pb-24 sm:px-6">
      <div className="my-auto flex w-full shrink-0 justify-center">
        {view === "blueprint" ? <ComponentBlueprint slug={slug} size="lg" /> : children}
      </div>
    </div>
  )
}
