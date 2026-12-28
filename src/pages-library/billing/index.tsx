import { useLayoutEffect, useRef } from "react"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { BillingPage } from "./billing-page"

function BillingStudioPreview() {
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const container = frame.current
    const preview = canvas.current
    if (!container || !preview) return

    // Fit the desktop checkout inside the studio without changing the page's own breakpoints.
    const desktop = window.matchMedia("(min-width: 768px)")
    function fit() {
      if (!container || !preview) return
      const width = container.clientWidth
      const scale = desktop.matches && width >= 600 ? Math.min(1, width / 1104) : 1
      preview.style.zoom = String(scale)
      preview.style.height = container.clientHeight / scale + "px"
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(container)
    desktop.addEventListener("change", fit)
    return () => {
      observer.disconnect()
      desktop.removeEventListener("change", fit)
    }
  }, [])

  return (
    <div ref={frame} className="h-full w-full">
      <div ref={canvas} className="h-full">
        <BillingPage background="/images/auth-bg.jpg" embedded />
      </div>
    </div>
  )
}

export default function BillingPageShowcase({
  standalone = false,
  thumbnail = false,
}: ComponentShowcaseProps) {
  if (standalone) {
    return (
      <div data-mobile-preview-surface>
        <BillingPage background="/images/auth-bg.jpg" />
      </div>
    )
  }

  return thumbnail ? <BillingPage background="/images/auth-bg.jpg" embedded /> : <BillingStudioPreview />
}
