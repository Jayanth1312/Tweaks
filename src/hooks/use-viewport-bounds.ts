import { useEffect, useState } from "react"

export function useViewportBounds() {
  const [bounds, setBounds] = useState(() => ({
    width: typeof window === "undefined" ? 1280 : window.innerWidth,
    height: typeof window === "undefined" ? 800 : window.innerHeight,
  }))

  useEffect(() => {
    const update = () => {
      setBounds({ width: window.innerWidth, height: window.innerHeight })
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  return bounds
}
