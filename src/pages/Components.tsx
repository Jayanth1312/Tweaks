import { useEffect, useMemo, useRef, useState } from "react"
import { ComponentCollection } from "@/components/ComponentCollection"
import { BackLink } from "@/components/layout/BackLink"
import { HeaderControls } from "@/components/layout/Header"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { AnatomyLicenseNotice } from "@/components/showcase/AnatomyLicenseNotice"
import { AnimatedTitle } from "@/components/showcase/AnimatedTitle"
import { useComponentSearch } from "@/components/showcase/ComponentSearchModal"
import {
  COMPONENTS_REGISTRY,
  compareComponentsById,
  groupComponentsByCategory,
} from "@/components-library/registry"
import { cn } from "@/lib/utils"

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="4.5" />
      <path d="M13.5 13.5 10.5 10.5" />
    </svg>
  )
}

function SearchButton() {
  const search = useComponentSearch()
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)

  if (!search) return null

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        hoverSound={false}
        onClick={() => search.setOpen(true)}
        aria-label="Search components"
        title="Search components"
        className="hit-area-44 size-9 shrink-0 cursor-pointer rounded-2xl text-(--color-fg) hover:bg-(--color-surface) sm:hidden"
      >
        <SearchIcon className="size-4.5" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="md"
        hoverSound={false}
        onClick={() => search.setOpen(true)}
        aria-label="Search components"
        title="Search components"
        className="hit-area-44 hidden h-9 shrink-0 cursor-pointer items-center gap-2 rounded-2xl px-2.5 text-sm font-normal text-(--color-muted) hover:bg-(--color-surface) hover:text-(--color-fg) sm:inline-flex"
      >
        <SearchIcon className="size-4 shrink-0" />
        <span>Search</span>
        <Kbd
          variant="outline"
          size="sm"
          className="ml-0.5 font-sans font-normal text-(--color-muted)"
        >
          {isMac ? "⌘K" : "Ctrl K"}
        </Kbd>
      </Button>
    </>
  )
}

function SortIcon({
  className,
  animate,
}: {
  className?: string
  animate?: boolean
}) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2 4h12"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M4 8h8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        style={{
          transform: animate ? "translateX(4px)" : "translateX(0)",
          transition: "transform 0.2s cubic-bezier(.25,.46,.45,.94)",
        }}
      />
      <path
        d="M6 12h4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        style={{
          transform: animate ? "translateX(6px)" : "translateX(0)",
          transition: "transform 0.2s cubic-bezier(.25,.46,.45,.94) 0.08s",
        }}
      />
    </svg>
  )
}

export function Components() {
  const [sortByCategory, setSortByCategory] = useState(false)
  const [sortAnimating, setSortAnimating] = useState(false)
  const sortTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (sortTimerRef.current !== null) {
        window.clearTimeout(sortTimerRef.current)
      }
    }
  }, [])

  const sortedById = useMemo(
    () => [...COMPONENTS_REGISTRY].sort(compareComponentsById),
    []
  )

  const grouped = useMemo(() => {
    if (!sortByCategory) return null
    return groupComponentsByCategory(COMPONENTS_REGISTRY)
  }, [sortByCategory])

  function handleToggleSort() {
    setSortAnimating(true)
    setSortByCategory((v) => !v)
    if (sortTimerRef.current !== null) {
      window.clearTimeout(sortTimerRef.current)
    }
    sortTimerRef.current = window.setTimeout(() => {
      setSortAnimating(false)
      sortTimerRef.current = null
    }, 300)
  }

  return (
    <div className="flex flex-col pb-16 sm:pb-0">
      <div className="mb-1 sm:mb-2">
        <BackLink href="/" label="Home" />
      </div>

      <div className="sticky top-0 z-40 -mx-4 mb-3 flex items-center justify-between gap-2 px-4 py-3 sm:-mx-6 sm:mb-5 sm:gap-3 sm:px-6 md:-mx-12 md:px-12">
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
        <AnimatedTitle
          title="Components"
          right={`(${COMPONENTS_REGISTRY.length})`}
          inline
          className="min-w-0 text-lg font-normal tracking-tight text-foreground sm:text-xl"
          rightClassName="font-normal text-(--color-muted) tabular-nums opacity-60"
        />
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <SearchButton />
          <Button
            type="button"
            variant="ghost"
            size="md"
            hoverSound={false}
            onClick={handleToggleSort}
            className={cn(
              "hit-area-44 h-9 shrink-0 cursor-pointer gap-2 rounded-2xl px-2 text-sm font-normal text-(--color-fg) hover:bg-(--color-surface) hover:text-(--color-fg) sm:px-3",
              sortByCategory ? "opacity-100" : "opacity-40 hover:opacity-75"
            )}
            title={sortByCategory ? "Sort by id" : "Sort by category"}
          >
            <SortIcon className="size-4.5" animate={sortAnimating} />
            <span className="hidden sm:inline">
              {sortByCategory ? "By category" : "By id"}
            </span>
          </Button>
          <HeaderControls />
        </div>
      </div>

      {sortByCategory && grouped ? (
        <div className="space-y-10">
          {grouped.map((group) => (
            <section key={group.category}>
              <div className="mb-4">
                <AnimatedTitle
                  title={group.category}
                  right={`${group.items.length}`}
                  className="text-lg font-normal tracking-tight text-foreground"
                />
              </div>
              <ComponentCollection components={group.items} />
            </section>
          ))}
        </div>
      ) : (
        <ComponentCollection components={sortedById} />
      )}

      <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 sm:right-6 sm:bottom-6">
        <AnatomyLicenseNotice className="squircle-corners h-10 w-10 rounded-xl border border-(--color-border) bg-(--color-surface-2)" />
      </div>
    </div>
  )
}
