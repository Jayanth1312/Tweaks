import { useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"

function isEditableElement(el: EventTarget | Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true
  }
  return el.isContentEditable || Boolean(el.closest("[contenteditable='true']"))
}

export function ThemeToggleButton({
  className = "",
}: {
  className?: string
}) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"

  const handleToggle = useCallback(() => {
    toggleTheme()
  }, [toggleTheme])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.key.toLowerCase() !== "t"
      ) {
        return
      }

      if (
        isEditableElement(event.target) ||
        isEditableElement(document.activeElement)
      ) {
        return
      }

      event.preventDefault()
      handleToggle()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleToggle])

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      hoverSound={false}
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={
        isDark
          ? "Switch to light mode (T)"
          : "Switch to dark mode (T)"
      }
      className={cn(
        "hit-area-44 size-8 cursor-pointer rounded-full p-0",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-3.5 text-foreground"
        aria-hidden="true"
      >
        <circle cx={12} cy={12} r={10} fill="currentColor" />
      </svg>
    </Button>
  )
}
