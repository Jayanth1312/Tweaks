import { useRef, type ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function Table({
  className,
  onPointerOver,
  onPointerLeave,
  ...props
}: ComponentProps<"table">) {
  const highlightRef = useRef<HTMLSpanElement>(null)

  return (
    <div className="squircle-corners relative isolate w-full overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-panel) shadow-xs">
      <span
        ref={highlightRef}
        aria-hidden="true"
        data-slot="table-row-highlight"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 bg-(--color-surface-2)/90 opacity-0 transition-[translate,height,opacity] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity]"
      />
      <table
        className={cn(
          "relative w-full border-separate border-spacing-0 text-left text-sm text-(--color-fg)",
          "[&_:is(th,td)]:px-2 [&_:is(th,td)]:py-2.5 [&_th]:font-medium sm:[&_:is(th,td)]:px-3",
          "[&_:is(thead,tbody)>tr>*]:border-b [&_:is(thead,tbody)>tr>*]:border-(--color-border)",
          "[&_thead]:bg-(--color-fg)/3 [&_tbody>tr]:active:bg-(--color-fg)/10",
          "motion-safe:[&_tbody>tr]:[transition:transform_var(--motion-dur-bounce)_var(--motion-ease-bounce),background-color_180ms_ease-out]",
          "motion-safe:[&_tbody>tr:active]:[transform:scale(0.995,0.95)]",
          "[&_tfoot]:bg-(--color-fg)/5 [&_tfoot]:font-medium",
          className,
        )}
        {...props}
        onPointerOver={(event) => {
          onPointerOver?.(event)
          const highlight = highlightRef.current
          if (!highlight || event.defaultPrevented || event.pointerType === "touch") return

          const table = event.currentTarget
          const row = event.target instanceof Element ? event.target.closest("tr") : null
          if (row?.parentElement?.tagName !== "TBODY" || row.closest("table") !== table) {
            highlight.style.opacity = "0"
            return
          }

          const wasHidden = highlight.style.opacity !== "1"
          if (wasHidden) highlight.style.transitionProperty = "none"
          highlight.style.translate = `0 ${row.offsetTop + table.offsetTop}px`
          highlight.style.height = `${row.offsetHeight}px`
          if (wasHidden) {
            void highlight.offsetHeight
            highlight.style.transitionProperty = ""
          }
          highlight.style.opacity = "1"
        }}
        onPointerLeave={(event) => {
          if (highlightRef.current) highlightRef.current.style.opacity = "0"
          onPointerLeave?.(event)
        }}
      />
    </div>
  )
}
