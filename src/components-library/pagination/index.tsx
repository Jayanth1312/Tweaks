import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakNumber, useTweakString } from "@/components/detail/tweaks-config"
import { Pagination, type PaginationProps } from "@/components/ui/pagination"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function PaginationShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<PaginationProps["variant"]>>(
    meta.slug,
    "variant",
    "capsule"
  )
  const [size] = useTweakString<NonNullable<PaginationProps["size"]>>(
    meta.slug,
    "size",
    "md"
  )
  const [totalPages] = useTweakNumber(meta.slug, "totalPages", 12)
  const [siblingCount] = useTweakNumber(meta.slug, "siblingCount", 1)
  const [page, setPage] = useState(1)

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const safePage = Math.min(page, totalPages)

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <Pagination
        page={safePage}
        totalPages={totalPages}
        siblingCount={siblingCount}
        variant={variant}
        size={size}
        onPageChange={setPage}
      />
    </div>
  )
}
