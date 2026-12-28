import { useEffect, useRef } from "react"

interface SidebarResizerProps {
  label: string
  width: number
  min: number
  max: number
  onResize: (width: number | undefined) => void
  side?: "left" | "right"
  onToggle?: () => void
  className?: string
}

export function SidebarResizer({ label, width, min, max, onResize, onToggle, side = "left", className = "" }: SidebarResizerProps) {
  const direction = side === "left" ? 1 : -1
  const start = useRef({ x: 0, width, dragged: false })
  const clickTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(clickTimer.current), [])

  const resize = (next: number) => onResize(Math.round(Math.max(min, Math.min(max, next))))

  return (
    <div
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      aria-valuetext={`${width} pixels`}
      tabIndex={0}
      className={`absolute inset-y-0 ${side === "left" ? "right-0" : "left-0"} z-30 w-3 touch-none cursor-col-resize select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-accent) ${className}`}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        window.clearTimeout(clickTimer.current)
        start.current = { x: event.clientX, width, dragged: false }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          const delta = event.clientX - start.current.x
          if (!start.current.dragged && Math.abs(delta) < 3) return
          start.current.dragged = true
          resize(start.current.width + direction * delta)
        }
      }}
      onClick={(event) => {
        if (!onToggle || start.current.dragged || event.detail > 1) return
        // Keep the edge in place until a possible second click has arrived.
        clickTimer.current = window.setTimeout(onToggle, 280)
      }}
      onDoubleClick={() => {
        window.clearTimeout(clickTimer.current)
        if (!start.current.dragged) onResize(undefined)
      }}
      onKeyDown={(event) => {
        window.clearTimeout(clickTimer.current)
        switch (event.key) {
          case " ":
            if (!onToggle) return
            onToggle()
            break
          case "ArrowLeft": resize(width - direction * 8); break
          case "ArrowRight": resize(width + direction * 8); break
          case "Home": resize(min); break
          case "End": resize(max); break
          case "Enter": onResize(undefined); break
          default: return
        }
        event.preventDefault()
      }}
    />
  )
}
