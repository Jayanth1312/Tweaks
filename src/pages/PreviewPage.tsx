import { useParams } from "wouter"
import { PreviewControlProvider } from "@/components/detail/preview-controls"
import { BackLink } from "@/components/layout/BackLink"
import { ThemeToggleButton } from "@/components/ThemeToggleButton"
import { getComponentBySlug } from "@/components-library/registry"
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
    return (
      <PreviewControlProvider>
        <div className="relative min-h-dvh w-full overflow-y-auto font-sans">
          <div className="detail-elevated-pill fixed top-3 right-3 z-50 flex items-center rounded-[16px] p-1 sm:top-4 sm:right-4">
            <ThemeToggleButton
              className="hit-area-44 size-9 rounded-[12px] bg-(--color-surface) text-(--color-muted) hover:bg-(--color-surface-2) hover:text-(--color-fg)"
            />
          </div>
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
