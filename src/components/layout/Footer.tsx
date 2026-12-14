import { useRef, type PointerEvent } from "react"
import { cn } from "@/lib/utils"
import { CitySkyline } from "./CitySkyline"

interface FooterProps {
  wide?: boolean
  compact?: boolean
}

export function Footer({ wide = false, compact = false }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null)
  const pointerRef = useRef<{ x: number; y: number } | null>(null)

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return
    const rect = footerRef.current?.getBoundingClientRect()
    if (!rect) return
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    }
  }

  function handlePointerLeave() {
    pointerRef.current = null
  }

  return (
    <footer
      ref={footerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative w-full overflow-hidden pb-[env(safe-area-inset-bottom)] select-none",
        compact ? "mt-2" : "mt-16"
      )}
    >
      <CitySkyline pointerRef={pointerRef} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-3.5 bg-linear-to-b from-(--color-bg) to-transparent"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-linear-to-t from-(--color-bg)/55 to-transparent"
      />

      <div className="sr-only">
        <div
          className={cn(
            "mx-auto flex w-full flex-col gap-3 px-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between",
            wide ? "max-w-6xl" : "max-w-2xl"
          )}
        />
      </div>
    </footer>
  )
}
