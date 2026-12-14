import { useCallback, useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ExternalLink } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { useMounted } from "@/hooks/use-mounted"
import { cn } from "@/lib/utils"

const ICON_CLASS =
  "hit-area-44 inline-flex touch-manipulation items-center justify-center text-(--color-muted) hover:text-(--color-fg)"
const HOVER_CLOSE_DELAY_MS = 120

function InfoIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="16" />
      <circle cx="12" cy="8" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function AnatomyLicenseNotice({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ bottom: number; right: number } | null>(
    null
  )
  const tooltipId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastPointerTypeRef = useRef<string>("")
  const mounted = useMounted()
  const reduceMotion = useReducedMotion()

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const scheduleClose = useCallback(() => {
    clearCloseTimer()
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null
      setOpen(false)
    }, HOVER_CLOSE_DELAY_MS)
  }, [clearCloseTimer])

  const openFromHover = useCallback(() => {
    clearCloseTimer()
    setOpen(true)
  }, [clearCloseTimer])

  const updateCoords = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const bottom = window.innerHeight - rect.top + 8
    const right = Math.max(8, window.innerWidth - rect.right)
    setCoords({ bottom, right })
  }, [])

  useEffect(() => clearCloseTimer, [clearCloseTimer])

  useEffect(() => {
    if (!open) return
    updateCoords()
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (triggerRef.current?.contains(target)) return
      if (panelRef.current?.contains(target)) return
      clearCloseTimer()
      setOpen(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearCloseTimer()
        setOpen(false)
      }
    }
    window.addEventListener("resize", updateCoords)
    window.addEventListener("scroll", updateCoords, true)
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("resize", updateCoords)
      window.removeEventListener("scroll", updateCoords, true)
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, updateCoords, clearCloseTimer])

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="icon"
        hoverSound={false}
        aria-label="Blueprint diagram attribution"
        aria-describedby={open ? tooltipId : undefined}
        aria-expanded={open}
        onPointerDown={(e) => {
          lastPointerTypeRef.current = e.pointerType
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") {
            openFromHover()
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") {
            scheduleClose()
          }
        }}
        onFocus={() => {
          if (lastPointerTypeRef.current !== "touch") {
            openFromHover()
          }
        }}
        onBlur={(e) => {
          const next = e.relatedTarget as Node | null
          if (next && panelRef.current?.contains(next)) return
          scheduleClose()
        }}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          clearCloseTimer()
          if (lastPointerTypeRef.current === "touch") {
            setOpen((v) => !v)
          } else {
            setOpen(true)
          }
        }}
        className={cn(ICON_CLASS, className)}
      >
        <InfoIcon />
      </Button>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.div
                ref={panelRef}
                id={tooltipId}
                role="tooltip"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") {
                    openFromHover()
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "touch") {
                    scheduleClose()
                  }
                }}
                onBlur={(e) => {
                  const next = e.relatedTarget as Node | null
                  if (
                    next &&
                    (triggerRef.current?.contains(next) ||
                      panelRef.current?.contains(next))
                  ) {
                    return
                  }
                  scheduleClose()
                }}
                initial={
                  reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 4 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 4 }
                }
                transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  position: "fixed",
                  bottom: coords.bottom,
                  right: coords.right,
                  transformOrigin: "bottom right",
                  zIndex: 9999,
                }}
                className="squircle-corners w-max max-w-[calc(100vw-1rem)] rounded-xl border border-(--color-border) bg-(--color-bg) px-3 py-2 text-xs text-(--color-muted) shadow-lg"
              >
                Blueprint diagrams adapted from{" "}
                <a
                  href="https://ui.nexvyn.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 font-medium text-(--color-fg) underline decoration-(--color-border-strong) underline-offset-4 transition-colors hover:decoration-(--color-fg) focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
                >
                  <span>Nexvyn UI</span>
                  <ExternalLink
                    className="size-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
