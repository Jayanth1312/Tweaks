import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playTickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export interface NavbarLink {
  id?: string
  label: string
  href?: string
  onClick?: () => void
}

export interface NavbarColumn {
  /** Small muted heading shown above the column links. */
  title: string
  /** Primary column uses larger editorial typography (Apple-style hero links). */
  emphasis?: "primary" | "secondary"
  links: NavbarLink[]
}

export interface NavbarItem {
  id: string
  label: string
  href?: string
  /** Multi-column menu revealed inside the expanded navbar surface on hover/focus. */
  columns?: NavbarColumn[]
  onSelect?: () => void
}

export interface NavbarBrand {
  label?: string
  href?: string
  logo?: ReactNode
  ariaLabel?: string
  onClick?: () => void
}

export interface NavbarProps {
  brand?: NavbarBrand
  items: NavbarItem[]
  /** Optional trailing slot when embedding extra controls in an app header. */
  trailing?: ReactNode
  /** Controlled active item id. */
  activeId?: string
  /** Initial active item id when uncontrolled. */
  defaultActiveId?: string
  onActiveChange?: (id: string) => void
  /** Enables subtle click and hover tick audio cues (default true). */
  sound?: boolean
  className?: string
}

function DefaultBrandLogo() {
  return (
    <span
      aria-hidden="true"
      className="squircle-corners relative flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-(--color-fg) text-(--color-bg)"
    >
      <span className="size-1.5 rounded-full bg-(--color-accent)" />
    </span>
  )
}

function MorphingMenuIcon({ open }: { open: boolean }) {
  const reduceMotion = useReducedMotion() ?? false
  const transition = reduceMotion ? { duration: 0 } : springs.fast

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="size-4"
    >
      <motion.path
        d="M2.5 5.25h11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        initial={false}
        animate={open ? { y: 2.75, rotate: 45 } : { y: 0, rotate: 0 }}
        style={{ transformOrigin: "8px 5.25px" }}
        transition={transition}
      />
      <motion.path
        d="M2.5 10.75h11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        initial={false}
        animate={open ? { y: -2.75, rotate: -45 } : { y: 0, rotate: 0 }}
        style={{ transformOrigin: "8px 10.75px" }}
        transition={transition}
      />
    </svg>
  )
}

export function Navbar({
  brand,
  items,
  trailing,
  activeId: controlledActiveId,
  defaultActiveId,
  onActiveChange,
  sound = true,
  className,
}: NavbarProps) {
  const scopeId = useId()
  const reduceMotion = useReducedMotion() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef<Map<string, HTMLElement>>(new Map())
  const panelInnerRef = useRef<HTMLDivElement>(null)
  const openTimerRef = useRef<number | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  const [internalActiveId, setInternalActiveId] = useState(
    defaultActiveId ?? items[0]?.id ?? ""
  )
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [panelHeight, setPanelHeight] = useState<number>(0)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null)

  const activeId =
    controlledActiveId !== undefined ? controlledActiveId : internalActiveId

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  // Close on outside click or Escape
  useEffect(() => {
    if (!openId && !mobileOpen) return

    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpenId(null)
        setMobileOpen(false)
      }
    }

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        const currentOpen = openId
        setOpenId(null)
        setMobileOpen(false)
        if (currentOpen) {
          triggerRefs.current.get(currentOpen)?.focus()
        }
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [openId, mobileOpen])

  // Observe expanded menu inner height before paint so the single navbar surface expands smoothly
  useLayoutEffect(() => {
    const el = panelInnerRef.current
    if (!openId || !el) {
      setPanelHeight(0)
      return
    }

    const update = () => {
      setPanelHeight(el.getBoundingClientRect().height)
    }
    update()

    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [openId])

  const selectPanel = useCallback(
    (nextId: string | null) => {
      if (nextId === openId) return
      if (nextId && openId) {
        const prevIdx = items.findIndex((i) => i.id === openId)
        const nextIdx = items.findIndex((i) => i.id === nextId)
        if (prevIdx !== -1 && nextIdx !== -1) {
          setDirection(nextIdx >= prevIdx ? 1 : -1)
        }
        if (sound) playTickSound(0.055, 1.15)
      } else if (nextId && !openId) {
        if (sound) playTickSound(0.05, 1.0)
      }
      setOpenId(nextId)
    },
    [items, openId, sound]
  )

  const handleTriggerEnter = (item: NavbarItem) => {
    clearTimers()
    setHoveredId(item.id)
    if (!item.columns || item.columns.length === 0) {
      closeTimerRef.current = window.setTimeout(() => {
        setOpenId(null)
      }, 120)
      return
    }
    const delay = openId ? 0 : 55
    openTimerRef.current = window.setTimeout(() => {
      selectPanel(item.id)
    }, delay)
  }

  const handleContainerLeave = () => {
    clearTimers()
    setHoveredId(null)
    closeTimerRef.current = window.setTimeout(() => {
      setOpenId(null)
    }, 140)
  }

  const handleContainerBlur = (e: FocusEvent<HTMLDivElement>) => {
    const nextTarget = e.relatedTarget as Node | null
    if (!rootRef.current?.contains(nextTarget)) {
      setHoveredId(null)
    }
  }

  const commitActive = (item: NavbarItem) => {
    if (controlledActiveId === undefined) {
      setInternalActiveId(item.id)
    }
    onActiveChange?.(item.id)
    item.onSelect?.()
  }

  const handleTriggerClick = (item: NavbarItem) => {
    if (sound) playClickSound()
    if (item.columns && item.columns.length > 0) {
      if (openId === item.id) {
        setOpenId(null)
      } else {
        selectPanel(item.id)
      }
      return
    }
    commitActive(item)
    setOpenId(null)
  }

  const handleSubLinkClick = (parentItem: NavbarItem, link: NavbarLink) => {
    if (sound) playClickSound()
    commitActive(parentItem)
    link.onClick?.()
    setOpenId(null)
    setMobileOpen(false)
  }

  const handleTriggerKeyDown = (
    e: KeyboardEvent<HTMLElement>,
    index: number,
    item: NavbarItem
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      const next = items[(index + 1) % items.length]
      triggerRefs.current.get(next.id)?.focus()
      if (openId && next.columns?.length) selectPanel(next.id)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      const prev = items[(index - 1 + items.length) % items.length]
      triggerRefs.current.get(prev.id)?.focus()
      if (openId && prev.columns?.length) selectPanel(prev.id)
    } else if (e.key === "ArrowDown" && item.columns?.length) {
      e.preventDefault()
      selectPanel(item.id)
    }
  }

  const activeExpandedItem = items.find(
    (i) => i.id === openId && i.columns && i.columns.length > 0
  )
  const isExpanded = Boolean(activeExpandedItem)
  const highlightTargetId = hoveredId ?? openId

  const expandTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const }

  const springTransition = reduceMotion ? { duration: 0 } : springs.fast

  return (
    <div
      ref={rootRef}
      data-slot="navbar"
      data-expanded={isExpanded || undefined}
      onMouseLeave={handleContainerLeave}
      onMouseEnter={clearTimers}
      onBlur={handleContainerBlur}
      className={cn("@container relative z-20 mx-auto w-full max-w-3xl", className)}
    >
      {/* Single expanding squircle navbar container */}
      <nav
        aria-label="Main navigation"
        className={cn(
          "squircle-corners overflow-hidden rounded-[18px] border-[0.5px] bg-(--color-panel-float)/95 backdrop-blur-xl transition-[border-color,box-shadow] duration-200",
          isExpanded || mobileOpen
            ? "border-(--color-border-strong) shadow-[0_4px_12px_rgb(0_0_0/0.06),0_24px_48px_-12px_rgb(0_0_0/0.16)] dark:shadow-[0_24px_56px_-12px_rgb(0_0_0/0.75)]"
            : "border-(--color-border) shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_16px_-6px_rgb(0_0_0/0.08)] dark:shadow-[0_8px_24px_-8px_rgb(0_0_0/0.45)]"
        )}
      >
        {/* Top bar */}
        <div className="flex h-12 items-center justify-between gap-3 px-2.5 sm:px-3 @xl:grid @xl:grid-cols-[1fr_auto_1fr]">
          <div className="flex min-w-0 items-center @xl:justify-self-start">
            {brand ? (
              <a
                href={brand.href ?? "#"}
                aria-label={brand.ariaLabel ?? brand.label ?? "Home"}
                onClick={(e) => {
                  if (!brand.href || brand.href === "#") e.preventDefault()
                  if (sound) playClickSound()
                  brand.onClick?.()
                }}
                className="squircle-corners inline-flex shrink-0 touch-manipulation items-center gap-2 rounded-[10px] p-1 text-sm font-medium text-(--color-fg) outline-none transition-colors hover:bg-(--color-surface) focus-visible:ring-2 focus-visible:ring-(--color-accent)"
              >
                {brand.logo ?? <DefaultBrandLogo />}
                {brand.label && (
                  <span className="pe-1 tracking-tight">{brand.label}</span>
                )}
              </a>
            ) : (
              <span className="sr-only">Navigation</span>
            )}
          </div>

          {/* Horizontal nav links — zero width shift on hover/active */}
          <ul
            className="hidden items-center @xl:flex @xl:justify-self-center"
            onMouseLeave={() => setHoveredId(null)}
          >
            {items.map((item, idx) => {
              const isOpen = openId === item.id
              const isActive = activeId === item.id
              const isHighlighted = highlightTargetId === item.id
              const hasMenu = Boolean(item.columns && item.columns.length > 0)
              const panelDomId = `${scopeId}-panel-${item.id}`

              const itemClassName = cn(
                "squircle-corners relative inline-flex h-8 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[13px] whitespace-nowrap outline-none transition-colors select-none touch-manipulation focus-visible:ring-2 focus-visible:ring-(--color-accent)",
                isActive || isOpen || isHighlighted
                  ? "text-(--color-fg)"
                  : "text-(--color-muted)"
              )

              const innerContent = (
                <>
                  {isHighlighted && (
                    <motion.span
                      layoutId={`navbar-hover-pill-${scopeId}`}
                      transition={springTransition}
                      aria-hidden="true"
                      className="squircle-corners pointer-events-none absolute inset-0 rounded-[10px] bg-(--color-surface-2)"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-[2.5px] z-10 flex justify-center"
                    >
                      <motion.span
                        layoutId={`navbar-active-dot-${scopeId}`}
                        transition={springTransition}
                        className="size-1 rounded-full bg-(--color-accent)"
                      />
                    </span>
                  )}
                </>
              )

              return (
                <li key={item.id} className="relative">
                  {item.href && !hasMenu ? (
                    <a
                      ref={(el) => {
                        if (el) triggerRefs.current.set(item.id, el)
                        else triggerRefs.current.delete(item.id)
                      }}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onMouseEnter={() => handleTriggerEnter(item)}
                      onFocus={() => setHoveredId(item.id)}
                      onClick={(e) => {
                        if (item.href === "#") e.preventDefault()
                        handleTriggerClick(item)
                      }}
                      onKeyDown={(e) => handleTriggerKeyDown(e, idx, item)}
                      className={itemClassName}
                    >
                      {innerContent}
                    </a>
                  ) : (
                    <button
                      ref={(el) => {
                        if (el) triggerRefs.current.set(item.id, el)
                        else triggerRefs.current.delete(item.id)
                      }}
                      type="button"
                      aria-expanded={hasMenu ? isOpen : undefined}
                      aria-controls={hasMenu ? panelDomId : undefined}
                      onMouseEnter={() => handleTriggerEnter(item)}
                      onFocus={() => setHoveredId(item.id)}
                      onClick={() => handleTriggerClick(item)}
                      onKeyDown={(e) => handleTriggerKeyDown(e, idx, item)}
                      className={itemClassName}
                    >
                      {innerContent}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-1 @xl:justify-self-end">
            {trailing}
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => {
                if (sound) playClickSound()
                setMobileOpen((v) => !v)
              }}
              className="hit-area-44 squircle-corners inline-flex size-8 cursor-pointer touch-manipulation items-center justify-center rounded-[10px] text-(--color-fg) outline-none transition-colors hover:bg-(--color-surface-2) focus-visible:ring-2 focus-visible:ring-(--color-accent) @xl:hidden"
            >
              <MorphingMenuIcon open={mobileOpen} />
            </button>
          </div>
        </div>

        {/* Desktop height-expanding menu drawer inside the navbar itself */}
        <motion.div
          initial={false}
          animate={{
            height: isExpanded ? panelHeight : 0,
            opacity: isExpanded ? 1 : 0,
          }}
          transition={expandTransition}
          aria-hidden={!isExpanded}
          className="hidden overflow-hidden @xl:block"
        >
          <div
            ref={panelInnerRef}
            id={
              activeExpandedItem
                ? `${scopeId}-panel-${activeExpandedItem.id}`
                : undefined
            }
            className="relative"
          >
            {activeExpandedItem?.columns && (
              <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                <motion.div
                  key={activeExpandedItem.id}
                  custom={direction}
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 14, filter: "blur(2px)" }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    filter: "blur(0px)",
                  }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -14, filter: "blur(2px)" }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="grid grid-cols-1 gap-8 px-6 pt-5 pb-7 @xl:grid-cols-[1.35fr_1fr_1fr]"
                >
                  {activeExpandedItem.columns.map((column, colIdx) => {
                    const isPrimary =
                      column.emphasis === "primary" || colIdx === 0
                    return (
                      <div key={column.title} className="min-w-0">
                        <p className="mb-3 text-[11px] font-normal text-(--color-muted)">
                          {column.title}
                        </p>
                        <ul className="group/col flex flex-col">
                          {column.links.map((link, linkIdx) => (
                            <motion.li
                              key={link.id ?? link.label}
                              initial={
                                reduceMotion
                                  ? false
                                  : { opacity: 0, y: 5 }
                              }
                              animate={{ opacity: 1, y: 0 }}
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : {
                                      duration: 0.2,
                                      delay: linkIdx * 0.025,
                                      ease: [0.22, 1, 0.36, 1],
                                    }
                              }
                            >
                              <a
                                href={link.href ?? "#"}
                                onClick={(e) => {
                                  if (!link.href || link.href === "#") {
                                    e.preventDefault()
                                  }
                                  handleSubLinkClick(activeExpandedItem, link)
                                }}
                                className={cn(
                                  "block py-1 text-(--color-fg) outline-none transition-opacity duration-150 focus-visible:text-(--color-accent)",
                                  "group-hover/col:opacity-45 hover:!opacity-100",
                                  isPrimary
                                    ? "text-[20px] font-medium tracking-tight leading-[1.35]"
                                    : "text-[13px] font-normal leading-[1.6]"
                                )}
                              >
                                {link.label}
                              </a>
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </motion.div>

        {/* Mobile / compact accordion drawer inside the navbar itself */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={
                reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }
              }
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={expandTransition}
              className="overflow-hidden @xl:hidden"
            >
              <div className="no-scrollbar flex max-h-[calc(100dvh-11rem)] flex-col overflow-y-auto p-2">
                {items.map((item) => {
                  const hasMenu = Boolean(item.columns && item.columns.length > 0)
                  const expanded = mobileExpandedId === item.id
                  const isActive = activeId === item.id
                  return (
                    <div key={item.id} className="flex flex-col">
                      {hasMenu ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (sound) playClickSound()
                              setMobileExpandedId((cur) =>
                                cur === item.id ? null : item.id
                              )
                            }}
                            className="squircle-corners flex min-h-10 w-full cursor-pointer touch-manipulation items-center justify-between rounded-[11px] px-3 py-2 text-sm font-medium text-(--color-fg) outline-none transition-colors hover:bg-(--color-surface) focus-visible:ring-2 focus-visible:ring-(--color-accent)"
                          >
                            <span>{item.label}</span>
                            <ChevronDown
                              aria-hidden="true"
                              className={cn(
                                "size-4 text-(--color-muted) transition-transform duration-200",
                                expanded && "rotate-180 text-(--color-fg)"
                              )}
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {expanded && item.columns && (
                              <motion.div
                                initial={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0 }
                                }
                                animate={
                                  reduceMotion
                                    ? { opacity: 1 }
                                    : { height: "auto", opacity: 1 }
                                }
                                exit={
                                  reduceMotion
                                    ? { opacity: 0 }
                                    : { height: 0, opacity: 0 }
                                }
                                transition={expandTransition}
                                className="overflow-hidden"
                              >
                                <div className="ms-3 flex flex-col gap-3 border-s border-(--color-border) ps-3 py-2">
                                  {item.columns.map((col) => (
                                    <div key={col.title}>
                                      <p className="mb-1 text-[10px] text-(--color-muted)">
                                        {col.title}
                                      </p>
                                      <div className="flex flex-col">
                                        {col.links.map((link) => (
                                          <a
                                            key={link.id ?? link.label}
                                            href={link.href ?? "#"}
                                            onClick={(e) => {
                                              if (
                                                !link.href ||
                                                link.href === "#"
                                              ) {
                                                e.preventDefault()
                                              }
                                              handleSubLinkClick(item, link)
                                            }}
                                            className="flex min-h-9 touch-manipulation items-center py-1.5 text-[13px] text-(--color-fg)/85 hover:text-(--color-fg)"
                                          >
                                            {link.label}
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <a
                          href={item.href ?? "#"}
                          aria-current={isActive ? "page" : undefined}
                          onClick={(e) => {
                            if (!item.href || item.href === "#") {
                              e.preventDefault()
                            }
                            handleTriggerClick(item)
                            setMobileOpen(false)
                          }}
                          className="squircle-corners flex min-h-10 touch-manipulation items-center justify-between rounded-[11px] px-3 py-2 text-sm font-medium text-(--color-fg) transition-colors hover:bg-(--color-surface)"
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-(--color-accent)"
                            />
                          )}
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  )
}
