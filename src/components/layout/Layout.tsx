import type { ReactNode } from "react"
import { useLocation, useRoute } from "wouter"
import { getComponentBySlug } from "@/components-library/registry"
import { getPageBySlug } from "@/pages-library/registry"
import { cn } from "@/lib/utils"
import { Footer } from "./Footer"
import { Header } from "./Header"

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation()
  const [isComponentDetail, componentParams] = useRoute("/components/:slug")
  const [isPageDetail, pageParams] = useRoute("/pages/:slug")
  const [isComponentPreview, previewParams] = useRoute("/preview/:slug")

  const isStudioPage =
    (isComponentDetail &&
      Boolean(componentParams?.slug && getComponentBySlug(componentParams.slug))) ||
    (isPageDetail &&
      Boolean(pageParams?.slug && getPageBySlug(pageParams.slug))) ||
    (isComponentPreview &&
      Boolean(
        previewParams?.slug &&
          (getComponentBySlug(previewParams.slug) ||
            getPageBySlug(previewParams.slug))
      ))

  if (isStudioPage) {
    return <>{children}</>
  }

  const isHome = location === "/"
  const isComponentsShowcase =
    location === "/components" ||
    location === "/components/" ||
    location === "/pages" ||
    location === "/pages/"
  const isWide = isComponentsShowcase

  return (
    <div
      className="flex min-h-svh flex-col overflow-x-clip font-sans text-foreground"
      style={{ backgroundColor: "var(--color-bg)", color: "var(--color-fg)" }}
    >
      {!isHome && !isComponentsShowcase && <Header />}
      <main
        className={cn(
          "mx-auto w-full flex-1",
          isHome
            ? "flex max-w-2xl flex-col justify-center px-4 pt-10 pb-4 sm:px-6 sm:pt-20 sm:pb-6"
            : isComponentsShowcase
              ? "max-w-325 px-4 pt-8 pb-2 sm:px-6 sm:pt-12 md:px-12 md:pt-14 md:pb-4"
              : cn("px-4 py-2 sm:px-6 sm:py-3 lg:py-4", isWide ? "max-w-6xl" : "max-w-2xl")
        )}
      >
        {children}
      </main>
      <Footer wide={isWide} compact={isHome} />
    </div>
  )
}
