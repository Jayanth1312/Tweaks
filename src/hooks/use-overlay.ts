import { useEffect, useRef, type RefObject } from "react"

let scrollLockCount = 0
let originalOverflow = ""

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return

    if (scrollLockCount === 0) {
      originalOverflow = document.body.style.overflow
      document.body.style.overflow = "hidden"
    }
    scrollLockCount++

    return () => {
      scrollLockCount--
      if (scrollLockCount === 0) {
        document.body.style.overflow = originalOverflow
      }
    }
  }, [active])
}

export function useRestoreFocus(
  active: boolean,
  overrideRef?: RefObject<HTMLElement | null>
) {
  const savedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (active) {
      savedRef.current = document.activeElement as HTMLElement | null
    } else {
      const target = overrideRef?.current ?? savedRef.current
      if (target && typeof target.focus === "function") {
        target.focus()
      }
      savedRef.current = null
    }
  }, [active, overrideRef])
}
