import { useLayoutEffect, useRef } from "react"
import { Link } from "wouter"
import type { PageEntry } from "@/pages-library/registry"
import { playClickSound } from "@/lib/sound"

interface PageCollectionProps {
  pages: PageEntry[]
}

const PREVIEW_WIDTH = 1152
const PREVIEW_HEIGHT = 720

function PageThumbnail({ page }: { page: PageEntry }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const Preview = page.component

  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    const fit = () => {
      frame.style.setProperty("--thumbnail-scale", String(frame.clientWidth / PREVIEW_WIDTH))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={frameRef}
      inert
      aria-hidden="true"
      className="relative overflow-hidden"
      style={{ aspectRatio: PREVIEW_WIDTH / PREVIEW_HEIGHT }}
    >
      <div
        className="pointer-events-none absolute top-0 left-0 origin-top-left"
        style={{
          width: PREVIEW_WIDTH,
          height: PREVIEW_HEIGHT,
          transform: "scale(var(--thumbnail-scale))",
        }}
      >
        <Preview meta={page} thumbnail />
      </div>
    </div>
  )
}

export function PageCollection({ pages }: PageCollectionProps) {
  return (
    <div className="components-grid relative">
      {pages.map((page) => (
        <Link
          key={page.slug}
          href={`/pages/${page.slug}`}
          onClick={() => playClickSound(0.2, 1.0, true)}
          className="relative block min-w-0 touch-manipulation overflow-hidden rounded-2xl squircle-corners border-[0.5px] border-(--color-border)/50 bg-(--color-surface) outline-none transition-[scale,border-color] duration-(--motion-dur-fast) ease-(--motion-ease-out) hover:border-(--color-border-strong)/80 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <PageThumbnail page={page} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-black/95 via-black/75 to-transparent px-4 pb-4 pt-9 text-sm font-medium tracking-tight text-white sm:px-5 sm:pb-5">
            {page.category}
          </div>
        </Link>
      ))}
    </div>
  )
}
