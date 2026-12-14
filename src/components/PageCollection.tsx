import { Link } from "wouter"
import type { PageEntry } from "@/pages-library/registry"
import { playClickSound } from "@/lib/sound"

interface PageCollectionProps {
  pages: PageEntry[]
}

export function PageCollection({ pages }: PageCollectionProps) {
  return (
    <div className="components-grid relative">
      {pages.map((page) => {
        const Preview = page.component
        return (
          <div key={page.slug}>
            <Link
              href={`/pages/${page.slug}`}
              onClick={() => playClickSound(0.2, 1.0, true)}
              className="group relative block aspect-[16/10] w-full min-w-0 touch-manipulation overflow-hidden rounded-2xl squircle-corners border-[0.5px] border-(--color-border)/50 bg-black outline-none transition-[scale,border-color] duration-(--motion-dur-fast) ease-(--motion-ease-out) hover:border-(--color-border-strong)/80 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left scale-[0.44] sm:scale-[0.48]">
                  <Preview meta={page} thumbnail />
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-black/85 via-black/45 to-transparent"
              />

              <div className="relative z-10 flex h-full items-end p-4 sm:p-5">
                <span className="min-w-0 truncate text-sm font-medium tracking-tight text-white drop-shadow-sm">
                  {page.category}
                </span>
              </div>
            </Link>
          </div>
        )
      })}
    </div>
  )
}
