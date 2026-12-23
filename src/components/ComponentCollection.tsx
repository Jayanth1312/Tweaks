import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"
import { Link } from "wouter"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { BlueprintSheet } from "@/components/showcase/BlueprintSheet"
import type { ComponentMeta } from "@/components-library/registry"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

const CARD_CLASS =
  "group relative flex min-w-0 touch-manipulation flex-col rounded-2xl squircle-corners bg-(--color-showcase-card) border-[0.5px] border-(--color-border)/50 p-4 sm:p-5 outline-none transition-[scale] duration-(--motion-dur-fast) ease-(--motion-ease-out) active:z-10 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background"

function wave(index: number): CSSProperties {
  return { "--enter-delay": `${Math.min(index * 90, 450)}ms` } as CSSProperties
}

export function ComponentCard({
  item,
  index = 0,
  isHovered = false,
  onHover,
  cardRef,
}: {
  item: ComponentMeta
  index?: number
  isHovered?: boolean
  onHover?: (slug: string) => void
  cardRef?: (node: HTMLAnchorElement | null) => void
}) {
  return (
    <div>
      <Link
        ref={cardRef}
        href={`/components/${item.slug}`}
        onClick={() => playClickSound(0.2, 1.0, true)}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return
          if (!isHovered) {
            onHover?.(item.slug)
          }
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible") && !isHovered) {
            onHover?.(item.slug)
          }
        }}
        data-hovered={isHovered || undefined}
        className={cn(
          CARD_CLASS,
          "h-full",
          !onHover &&
            "transition-[scale,background-color,border-color] duration-(--motion-dur-fast) hover:bg-(--color-showcase-card-hover) hover:border-(--color-border-strong)/70"
        )}
        style={wave(index)}
      >
        <BlueprintSheet
          className="pointer-events-none relative z-10 flex min-h-40 flex-1 items-center justify-center [content-visibility:auto] [overflow-clip-margin:1rem] sm:min-h-48"
          scale="md"
        >
          <ComponentBlueprint slug={item.slug} size="sheet" />
        </BlueprintSheet>
        <div className="relative z-10 mt-3 flex items-center justify-between gap-2">
          <span className="min-w-0 truncate font-mono text-xs text-foreground/80 transition-colors duration-150 group-hover:text-foreground">
            {item.title}
          </span>
        </div>
      </Link>
    </div>
  )
}

interface ComponentCollectionProps {
  components: ComponentMeta[]
}

export function ComponentCollection({ components }: ComponentCollectionProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement | null>(null)
  const highlightRef = useRef<HTMLSpanElement | null>(null)
  const cardRefs = useRef<Map<string, HTMLAnchorElement>>(new Map())

  const updateHighlight = useCallback(() => {
    const highlight = highlightRef.current
    const card = hoveredSlug ? cardRefs.current.get(hoveredSlug) : null
    if (!highlight) return
    if (!card || !gridRef.current?.contains(card)) {
      highlight.style.opacity = "0"
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `${card.offsetLeft}px ${card.offsetTop}px`
    highlight.style.width = `${card.offsetWidth}px`
    highlight.style.height = `${card.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [hoveredSlug])

  useIsomorphicLayoutEffect(() => {
    updateHighlight()
  }, [updateHighlight, components])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => {
      updateHighlight()
    })
    ro.observe(grid)
    return () => ro.disconnect()
  }, [updateHighlight])

  return (
    <div
      ref={gridRef}
      onPointerLeave={() => setHoveredSlug(null)}
      onBlur={(e) => {
        if (!gridRef.current?.contains(e.relatedTarget as Node | null)) {
          setHoveredSlug(null)
        }
      }}
      className="components-grid relative"
    >
      <span
        ref={highlightRef}
        aria-hidden="true"
        data-slot="component-grid-highlight"
        className={cn(
          "squircle-corners pointer-events-none absolute top-0 left-0 z-[1] hidden rounded-2xl opacity-0 [@media(hover:hover)]:block",
          "border-[0.5px] border-(--color-border-strong)/75 bg-(--color-showcase-card-hover)",
          "shadow-[0_2px_10px_rgb(0_0_0/0.04)] dark:shadow-[0_10px_28px_-6px_rgb(0_0_0/0.45)]",
          "transition-[translate,width,height,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
        )}
      />
      {components.map((item, i) => (
        <ComponentCard
          key={item.slug}
          item={item}
          index={i}
          isHovered={hoveredSlug === item.slug}
          onHover={(slug) => {
            if (hoveredSlug !== slug) {
              setHoveredSlug(slug)
            }
          }}
          cardRef={(node) => {
            if (node) cardRefs.current.set(item.slug, node)
            else cardRefs.current.delete(item.slug)
          }}
        />
      ))}
    </div>
  )
}
