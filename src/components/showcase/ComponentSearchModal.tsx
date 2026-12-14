import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"
import {
  Compass,
  Home,
  Layers,
  Moon,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
  Wrench,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useLocation } from "wouter"
import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuGroupLabel,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuShortcut,
} from "@/components/ui/command-menu"
import {
  COMPONENTS_REGISTRY,
  compareComponentsById,
} from "@/components-library/registry"
import { useMounted } from "@/hooks/use-mounted"
import { springs } from "@/lib/motion-tokens"
import { useRestoreFocus, useScrollLock } from "@/hooks/use-overlay"
import {
  isSoundMuted,
  subscribeSoundMuted,
  toggleSoundMuted,
} from "@/lib/sound"
import { useTheme } from "@/lib/theme"
import { TOOLS_REGISTRY } from "@/tools/registry"

const PAGES = [
  {
    id: "page-home",
    label: "Home",
    detail: "Start page",
    href: "/",
    keywords: ["index", "start", "tweak"],
    icon: <Home aria-hidden="true" />,
  },
  {
    id: "page-components",
    label: "Components",
    detail: "Browse the component library",
    href: "/components",
    keywords: ["library", "showcase", "all", "blueprints"],
    icon: <Layers aria-hidden="true" />,
  },
  {
    id: "page-tools",
    label: "Tools",
    detail: "Interactive geometry & design tools",
    href: "/tools",
    keywords: ["nested", "radius", "utilities"],
    icon: <Wrench aria-hidden="true" />,
  },
] as const

const noopSubscribe = () => () => {}
const isAppleClient = () =>
  typeof window !== "undefined" &&
  /mac|iphone|ipad|ipod/i.test(window.navigator.userAgent)

export function useShortcutLabel(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => (isAppleClient() ? "⌘ K" : "Ctrl K"),
    () => "Ctrl K"
  )
}

interface ComponentSearchValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const ComponentSearchContext = createContext<ComponentSearchValue | null>(null)

export function useComponentSearch(): ComponentSearchValue | null {
  return useContext(ComponentSearchContext)
}

export interface ComponentSearchProviderProps {
  children: ReactNode
  placeholder?: string
  emptyState?: ReactNode
  title?: string
}

export function ComponentSearchProvider({
  children,
  placeholder = "Search pages, components, and tools…",
  emptyState = "Try a component name, tool, or page.",
  title = "Command menu",
}: ComponentSearchProviderProps) {
  const [, setLocation] = useLocation()
  const [open, setOpenState] = useState(false)
  const [query, setQuery] = useState("")
  const [muted, setMuted] = useState(isSoundMuted)
  const { theme, toggleTheme } = useTheme()
  const mounted = useMounted()
  const reduceMotion = useReducedMotion() ?? false

  const panelRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next)
    if (next) setQuery("")
  }, [])

  useScrollLock(open)
  useRestoreFocus(open)

  useEffect(() => {
    return subscribeSoundMuted(() => {
      setMuted(isSoundMuted())
    })
  }, [])

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.altKey &&
        !e.shiftKey &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault()
        setOpen(!open)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open, setOpen])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // If focus isn't inside the input, still allow Escape to close the menu cleanly.
        if (document.activeElement !== inputRef.current) {
          e.preventDefault()
          e.stopPropagation()
          setOpen(false)
        }
      } else if (e.key === "Tab") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    const onPointerDown = (e: PointerEvent) => {
      const panel = panelRef.current
      if (panel && !panel.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("keydown", onKeyDown, true)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown, true)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [open, setOpen])

  const sortedComponents = useMemo(
    () => [...COMPONENTS_REGISTRY].sort(compareComponentsById),
    []
  )

  const navigate = useCallback(
    (href: string) => {
      setOpen(false)
      setLocation(href)
    },
    [setLocation, setOpen]
  )

  const value = useMemo<ComponentSearchValue>(
    () => ({ open, setOpen }),
    [open, setOpen]
  )

  const isDark = theme === "dark"

  return (
    <ComponentSearchContext.Provider value={value}>
      {children}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <div className="fixed inset-0 z-300 flex items-start justify-center px-4 pt-[12vh] sm:pt-[16vh]">
                <motion.div
                  className="absolute inset-0 bg-(--color-bg)/70 backdrop-blur-[2px] motion-reduce:backdrop-blur-none"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
                  }}
                  exit={{
                    opacity: 0,
                    transition: reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
                  }}
                  aria-hidden="true"
                />
                <motion.div
                  ref={panelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={title}
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, y: -8 }
                  }
                  animate={
                    reduceMotion
                      ? { opacity: 1, transition: { duration: 0 } }
                      : {
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          transition: {
                            opacity: { duration: 0.14, ease: [0.22, 1, 0.36, 1] },
                            scale: springs.bouncy,
                            y: springs.bouncy,
                          },
                        }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          y: -4,
                          transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  className="relative z-10 w-full max-w-xl origin-top outline-none"
                >
                  <CommandMenu
                    variant="floating"
                    label={title}
                    value={query}
                    onValueChange={setQuery}
                    onDismiss={() => setOpen(false)}
                    className="w-full"
                  >
                    <CommandMenuInput
                      ref={inputRef}
                      placeholder={placeholder}
                    />
                    <CommandMenuList className="max-h-[min(60dvh,22rem)]">
                      <CommandMenuEmpty>{emptyState}</CommandMenuEmpty>

                      <CommandMenuGroup>
                        <CommandMenuGroupLabel>Pages</CommandMenuGroupLabel>
                        {PAGES.map((page) => (
                          <CommandMenuItem
                            key={page.id}
                            value={page.label}
                            keywords={[...page.keywords, page.detail]}
                            onSelect={() => navigate(page.href)}
                          >
                            {page.icon}
                            <span className="truncate">{page.label}</span>
                            <span
                              aria-hidden="true"
                              className="ml-auto hidden truncate text-xs font-normal text-(--color-subtle) sm:inline"
                            >
                              {page.detail}
                            </span>
                          </CommandMenuItem>
                        ))}
                      </CommandMenuGroup>

                      <CommandMenuGroup>
                        <CommandMenuGroupLabel>
                          Components
                        </CommandMenuGroupLabel>
                        {sortedComponents.map((item) => (
                          <CommandMenuItem
                            key={item.slug}
                            value={item.title}
                            keywords={[item.slug, item.category, item.blurb]}
                            onSelect={() =>
                              navigate(`/components/${item.slug}`)
                            }
                          >
                            <Compass aria-hidden="true" />
                            <span className="truncate">{item.title}</span>
                            <span
                              aria-hidden="true"
                              className="ml-auto truncate text-xs font-normal text-(--color-subtle)"
                            >
                              {item.category}
                            </span>
                          </CommandMenuItem>
                        ))}
                      </CommandMenuGroup>

                      <CommandMenuGroup>
                        <CommandMenuGroupLabel>Tools</CommandMenuGroupLabel>
                        {TOOLS_REGISTRY.map((tool) => (
                          <CommandMenuItem
                            key={tool.slug}
                            value={tool.title}
                            keywords={[tool.slug, tool.blurb]}
                            onSelect={() => navigate(`/tools/${tool.slug}`)}
                          >
                            <SlidersHorizontal aria-hidden="true" />
                            <span className="truncate">{tool.title}</span>
                            <span
                              aria-hidden="true"
                              className="ml-auto hidden truncate text-xs font-normal text-(--color-subtle) sm:inline"
                            >
                              Tool
                            </span>
                          </CommandMenuItem>
                        ))}
                      </CommandMenuGroup>

                      <CommandMenuGroup>
                        <CommandMenuGroupLabel>
                          Preferences
                        </CommandMenuGroupLabel>
                        <CommandMenuItem
                          value={
                            isDark
                              ? "Switch to light mode"
                              : "Switch to dark mode"
                          }
                          keywords={["theme", "dark", "light", "appearance"]}
                          onSelect={() => {
                            toggleTheme()
                            setOpen(false)
                          }}
                        >
                          {isDark ? (
                            <Sun aria-hidden="true" />
                          ) : (
                            <Moon aria-hidden="true" />
                          )}
                          <span className="truncate">
                            {isDark
                              ? "Switch to light mode"
                              : "Switch to dark mode"}
                          </span>
                          <CommandMenuShortcut>T</CommandMenuShortcut>
                        </CommandMenuItem>
                        <CommandMenuItem
                          value={muted ? "Unmute UI sounds" : "Mute UI sounds"}
                          keywords={["sound", "audio", "mute", "sfx"]}
                          onSelect={() => {
                            toggleSoundMuted()
                            setOpen(false)
                          }}
                        >
                          {muted ? (
                            <Volume2 aria-hidden="true" />
                          ) : (
                            <VolumeX aria-hidden="true" />
                          )}
                          <span className="truncate">
                            {muted ? "Unmute UI sounds" : "Mute UI sounds"}
                          </span>
                        </CommandMenuItem>
                      </CommandMenuGroup>
                    </CommandMenuList>
                    <CommandMenuFooter />
                  </CommandMenu>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </ComponentSearchContext.Provider>
  )
}
