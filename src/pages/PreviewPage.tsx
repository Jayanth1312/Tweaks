import { useParams } from "wouter"
import { PreviewControlProvider } from "@/components/detail/preview-controls"
import { BackLink } from "@/components/layout/BackLink"
import { ThemeToggleButton } from "@/components/ThemeToggleButton"
import { getComponentBySlug } from "@/components-library/registry"
import { cn } from "@/lib/utils"
import { getPageBySlug } from "@/pages-library/registry"
import { NotFound } from "@/pages/NotFound"
import "@/components/detail/detail-layout.css"

export function PreviewPage() {
  const { slug } = useParams<{ slug: string }>()
  const componentItem = slug ? getComponentBySlug(slug) : undefined
  const pageItem = slug && !componentItem ? getPageBySlug(slug) : undefined
  const item = componentItem ?? pageItem

  if (!item) {
    return <NotFound />
  }

  const ShowcaseComponent = item.component

  if (pageItem) {
    const isBilling = pageItem.slug === "billing"

    return (
      <PreviewControlProvider>
        <div className={cn(
          "relative min-h-dvh w-full overflow-y-auto font-sans",
          isBilling && "[--preview-controls-inset:3.25rem] min-[56rem]:[--preview-controls-inset:0px]"
        )}>
          <div className={cn(
            "fixed z-50",
            isBilling
              ? "top-1 right-4 min-[56rem]:top-4"
              : "detail-elevated-pill top-3 right-3 flex items-center rounded-[16px] p-1 sm:top-4 sm:right-4"
          )}>
            <ThemeToggleButton className={cn(
              "rounded-xl bg-(--color-surface) hover:bg-(--color-surface-2)",
              isBilling
                ? "size-11 border border-(--color-border-strong)"
                : "size-9 text-(--color-muted) hover:text-(--color-fg)"
            )} />
          </div>
          {isBilling && (
            <div
              aria-hidden="true"
              className="h-(--preview-controls-inset) bg-[color-mix(in_srgb,var(--color-surface-2)_70%,var(--color-surface))]"
            />
          )}
          <ShowcaseComponent meta={item} standalone />
        </div>
      </PreviewControlProvider>
    )
  }

  return (
    <PreviewControlProvider>
      <div
        className="detail-page relative flex h-dvh w-full items-center justify-center overflow-hidden font-sans"
        style={{ backgroundColor: "var(--color-bg)", color: "var(--color-fg)" }}
      >
        <div className="pointer-events-auto absolute top-3 left-3 z-20 sm:top-4 sm:left-4">
          <BackLink href={`/components/${item.slug}`} label="Back" />
        </div>

        <div className="detail-elevated-pill pointer-events-auto absolute top-3 right-3 z-20 flex items-center rounded-[16px] p-1 sm:top-4 sm:right-4">
          <ThemeToggleButton
            className="hit-area-44 size-9 rounded-[12px] bg-(--color-surface) text-(--color-muted) hover:bg-(--color-surface-2) hover:text-(--color-fg)"
          />
        </div>

        <div className="flex h-full w-full items-center justify-center pt-14 sm:pt-16">
          <ShowcaseComponent meta={item} />
        </div>
      </div>
    </PreviewControlProvider>
  )
}
