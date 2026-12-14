import { useEffect, useRef, useState } from "react"
import { AppWindowMac, Check, ChevronDown, LayoutGrid } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useLocation } from "wouter"
import { AnimatedTitle } from "@/components/showcase/AnimatedTitle"
import { cn } from "@/lib/utils"

interface CatalogHeaderDropdownProps {
  current: "components" | "pages"
}

const ITEMS: Array<{
  id: "components" | "pages"
  label: string
  href: string
  icon: typeof LayoutGrid
}> = [
  { id: "components", label: "Components", href: "/components", icon: LayoutGrid },
  { id: "pages", label: "Pages", href: "/pages", icon: AppWindowMac },
]

const EASE = [0.22, 1, 0.36, 1] as const

export function CatalogHeaderDropdown({ current }: CatalogHeaderDropdownProps) {
  const [open, setOpen] = useState(false)
  const [, navigate] = useLocation()
  const rootRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const activeLabel = current === "pages" ? "Pages" : "Components"

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Switch catalog view (current: ${activeLabel})`}
        onClick={() => setOpen((v) => !v)}
        className="hit-area-44 -ml-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 py-1 text-lg font-normal tracking-tight text-foreground outline-none transition-colors duration-150 hover:bg-(--color-surface) focus-visible:ring-2 focus-visible:ring-(--color-accent) sm:text-xl"
      >
        <AnimatedTitle
          title={activeLabel}
          inline
          className="min-w-0 text-lg font-normal tracking-tight text-foreground sm:text-xl"
        />
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.2, ease: EASE }
          }
          className="inline-flex shrink-0 items-center justify-center text-(--color-muted)"
          aria-hidden="true"
        >
          <ChevronDown className="size-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.97 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.16, ease: EASE }
            }
            className="absolute top-full left-0 z-50 mt-1.5 min-w-44 origin-top-left rounded-xl border-[0.5px] border-(--color-border) bg-(--color-popover) p-1 shadow-lg"
          >
            {ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = item.id === current
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false)
                    if (!isActive) {
                      navigate(item.href)
                    }
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm text-(--color-fg) transition-colors duration-100 hover:bg-(--color-surface)",
                    isActive && "font-medium"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon
                      className="size-4 text-(--color-muted)"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {isActive && (
                    <Check
                      className="size-3.5 shrink-0 text-(--color-fg)"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
