import { PageCollection } from "@/components/PageCollection"
import { BackLink } from "@/components/layout/BackLink"
import { HeaderControls } from "@/components/layout/Header"
import { CatalogHeaderTabs } from "@/components/showcase/CatalogHeaderTabs"
import { PAGES_REGISTRY } from "@/pages-library/registry"

export function Pages() {
  return (
    <div className="flex flex-col pb-16 sm:pb-0">
      <div className="mb-1 sm:mb-2">
        <BackLink href="/" label="Home" />
      </div>

      <div className="sticky top-0 z-40 -mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:-mx-6 sm:mb-5 sm:gap-3 sm:px-6 md:-mx-12 md:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 -z-10 backdrop-blur-md"
          style={{
            maskImage:
              "linear-gradient(to bottom, black 0%, black 55%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 55%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 -z-10 bg-linear-to-b from-(--color-bg) via-(--color-bg)/85 to-transparent"
        />

        <CatalogHeaderTabs current="pages" />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <HeaderControls />
        </div>
      </div>

      <div id="catalog-panel" role="tabpanel" aria-labelledby="catalog-tab-pages">
        <PageCollection pages={PAGES_REGISTRY} />
      </div>
    </div>
  )
}
