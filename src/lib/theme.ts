import { useCallback, useEffect, useState } from "react"

export type Theme = "light" | "dark"

const STORAGE_KEY = "tweak-theme"

let clearThemeSwitchRaf: number | null = null

function readDomTheme(): Theme {
  if (typeof document === "undefined") return "light"
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function applyDomTheme(next: Theme) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  if (clearThemeSwitchRaf !== null) {
    cancelAnimationFrame(clearThemeSwitchRaf)
    clearThemeSwitchRaf = null
  }
  root.classList.add("theme-switching")
  root.classList.toggle("dark", next === "dark")
  void root.offsetHeight
  clearThemeSwitchRaf = requestAnimationFrame(() => {
    clearThemeSwitchRaf = requestAnimationFrame(() => {
      clearThemeSwitchRaf = null
      root.classList.remove("theme-switching")
    })
  })
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readDomTheme)

  const setTheme = useCallback((next: Theme) => {
    applyDomTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(readDomTheme() === "dark" ? "light" : "dark")
  }, [setTheme])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const next: Theme = event.newValue === "dark" ? "dark" : "light"
      applyDomTheme(next)
      setThemeState(next)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  return { theme, setTheme, toggleTheme }
}
