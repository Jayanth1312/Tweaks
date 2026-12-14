"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Tooltip } from "@/components/ui/tooltip"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type GooeySidebarSide = "left" | "right"
export type GooeySidebarVerticalSide = "top" | "bottom"
export type GooeySidebarVariant = "surface" | "inverted"

interface GooeySidebarContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  close: () => void
  side: GooeySidebarSide
  verticalSide: GooeySidebarVerticalSide
  variant: GooeySidebarVariant
}

const GooeySidebarContext =
  React.createContext<GooeySidebarContextValue | null>(null)

export function useGooeySidebar(): GooeySidebarContextValue {
  const ctx = React.useContext(GooeySidebarContext)
  if (!ctx) {
    throw new Error("useGooeySidebar must be used within a GooeySidebar")
  }
  return ctx
}

interface GooeySidebarListContextValue {
  hoveredId: string | null
  setHoveredId: (id: string | null) => void
  flashHighlight: () => void
}

const GooeySidebarListContext =
  React.createContext<GooeySidebarListContextValue | null>(null)

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

const DEFAULT_TRIGGER_SIZE = 48
const DEFAULT_WIDTH = 272
const DEFAULT_HEIGHT = 496
const DEFAULT_PANEL_RADIUS = 20
const DEFAULT_STD_DEVIATION = 5

const POSITION_OPEN_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.85,
} as const

const MORPH_OPEN_SPRING = {
  type: "spring",
  stiffness: 340,
  damping: 27,
  mass: 0.85,
} as const

const MORPH_CLOSE_SPRING = {
  type: "spring",
  stiffness: 480,
  damping: 36,
  mass: 0.78,
} as const

const POSITION_CLOSE_SPRING = {
  type: "spring",
  stiffness: 430,
  damping: 33,
  mass: 0.8,
} as const

export interface GooeySidebarProps {
  /** Controlled open state. */
  open?: boolean
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean
  /** Callback fired when the sidebar opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Horizontal anchor side (default 'left'). */
  side?: GooeySidebarSide
  /** Vertical anchor side (default 'top'). */
  verticalSide?: GooeySidebarVerticalSide
  /** Surface contrast treatment (default 'surface'). */
  variant?: GooeySidebarVariant
  /** Expanded sidebar panel width in px (default 272). */
  width?: number
  /** Expanded sidebar panel height in px or 'auto' to fit content (default 496). */
  height?: number | "auto"
  /** Optional maximum height in px (caps 'auto' height and enables inner scroll). */
  maxHeight?: number
  /** Optional custom icon rendered inside the circular trigger button. */
  triggerIcon?: React.ReactNode | ((open: boolean) => React.ReactNode)
  /** Circular trigger button diameter in px (default 48). */
  triggerSize?: number
  /** Trigger button width in px when it differs from triggerSize (default triggerSize). */
  triggerWidth?: number
  /** Anchors the expanded panel to the trigger corner ('start') or centers it on the trigger ('center') (default 'start'). */
  panelAlign?: "start" | "center"
  /** Corner radius of the expanded sidebar panel in px (default 20). */
  panelRadius?: number
  /** Horizontal diagonal offset from the trigger origin in px (default triggerSize * 0.5). */
  offsetX?: number
  /** Vertical diagonal offset from the trigger origin in px (default triggerSize * 0.75). */
  offsetY?: number
  /** SVG Gaussian blur stdDeviation controlling the gooey meniscus size (default 5). */
  gooeyStdDeviation?: number
  /** Closes when pressing Escape (default true). */
  closeOnEscape?: boolean
  /** Closes when clicking outside the trigger and panel (default true). */
  closeOnOutsideClick?: boolean
  /** Accessible label for the collapsed trigger button. */
  openLabel?: string
  /** Accessible label for the expanded trigger button. */
  closeLabel?: string
  /** Accessible label for the sidebar navigation region. */
  ariaLabel?: string
  /** Optional Tooltip label shown when hovering the trigger drop button. */
  tooltip?: React.ReactNode
  /** Optional keyboard shortcut badge rendered inside the trigger tooltip. */
  tooltipShortcut?: string
  /** Suppresses the trigger tooltip (e.g. while dragging). */
  tooltipDisabled?: boolean
  /** Pointer handlers on the trigger button (useful for drag-to-corner wrappers). */
  onTriggerPointerDown?: React.PointerEventHandler<HTMLButtonElement>
  onTriggerPointerMove?: React.PointerEventHandler<HTMLButtonElement>
  onTriggerPointerUp?: React.PointerEventHandler<HTMLButtonElement>
  onTriggerPointerCancel?: React.PointerEventHandler<HTMLButtonElement>
  /** Optional click interceptor on trigger; call e.preventDefault() to suppress toggle. */
  onTriggerClick?: React.MouseEventHandler<HTMLButtonElement>
  /** Optional class name on the outer root anchor. */
  className?: string
  /** Optional class name on the expanded sidebar content container. */
  panelClassName?: string
  /** Optional class name on the circular trigger button. */
  triggerClassName?: string
  /** Sidebar content rendered inside the expanded drop panel. */
  children?: React.ReactNode
}

export const GooeySidebar = React.forwardRef<HTMLDivElement, GooeySidebarProps>(
  function GooeySidebar(
    {
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      side = "left",
      verticalSide = "top",
      variant = "surface",
      width = DEFAULT_WIDTH,
      height = DEFAULT_HEIGHT,
      maxHeight,
      triggerIcon,
      triggerSize = DEFAULT_TRIGGER_SIZE,
      triggerWidth: customTriggerWidth,
      panelAlign = "start",
      panelRadius = DEFAULT_PANEL_RADIUS,
      offsetX: customOffsetX,
      offsetY: customOffsetY,
      gooeyStdDeviation = DEFAULT_STD_DEVIATION,
      closeOnEscape = true,
      closeOnOutsideClick = true,
      openLabel = "Open navigation",
      closeLabel = "Close navigation",
      ariaLabel = "Sidebar navigation",
      tooltip,
      tooltipShortcut,
      tooltipDisabled = false,
      onTriggerPointerDown,
      onTriggerPointerMove,
      onTriggerPointerUp,
      onTriggerPointerCancel,
      onTriggerClick,
      className,
      panelClassName,
      triggerClassName,
      children,
    },
    forwardedRef
  ) {
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
    const isControlled = controlledOpen !== undefined
    const open = isControlled ? controlledOpen : internalOpen

    const reduceMotion = useReducedMotion() ?? false
    const rawId = React.useId()
    const cleanId = rawId.replace(/:/g, "")
    const filterId = `gooey-sidebar-filter-${cleanId}`
    const panelId = `gooey-sidebar-panel-${cleanId}`

    const rootRef = React.useRef<HTMLDivElement | null>(null)
    const triggerRef = React.useRef<HTMLButtonElement | null>(null)
    const contentInnerRef = React.useRef<HTMLDivElement | null>(null)

    const [measuredHeight, setMeasuredHeight] = React.useState<number>(420)
    const [panelShiftX, setPanelShiftX] = React.useState(0)

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (!isControlled) setInternalOpen(next)
        onOpenChange?.(next)
      },
      [isControlled, onOpenChange]
    )

    const close = React.useCallback(() => {
      setOpen(false)
    }, [setOpen])

    const offsetX = customOffsetX ?? Math.round(triggerSize * 0.5)
    const offsetY = customOffsetY ?? Math.round(triggerSize * 0.75)
    const isRight = side === "right"
    const isBottom = verticalSide === "bottom"
    const triggerWidth = customTriggerWidth ?? triggerSize
    const isCentered = panelAlign === "center"
    const rawHeight =
      height === "auto" ? Math.max(220, measuredHeight) : height
    const resolvedHeight =
      maxHeight !== undefined ? Math.min(rawHeight, maxHeight) : rawHeight

    useIsomorphicLayoutEffect(() => {
      if (height !== "auto" || !open) return
      const el = contentInnerRef.current
      if (!el) return

      const update = () => {
        const elRect = el.getBoundingClientRect()
        const scaleY =
          el.offsetHeight > 0 && elRect.height > 0
            ? elRect.height / el.offsetHeight
            : 1
        const styles = window.getComputedStyle(el)
        const padY =
          (parseFloat(styles.paddingTop) || 0) +
          (parseFloat(styles.paddingBottom) || 0)

        let childrenHeight = 0
        for (const child of Array.from(el.children)) {
          const node = child as HTMLElement
          if (node.dataset.slot === "gooey-sidebar-content") {
            const cStyles = window.getComputedStyle(node)
            const cPadY =
              (parseFloat(cStyles.paddingTop) || 0) +
              (parseFloat(cStyles.paddingBottom) || 0)
            const flowChildren = Array.from(node.children).filter(
              (c) =>
                (c as HTMLElement).dataset.slot !== "gooey-sidebar-highlight"
            ) as HTMLElement[]
            if (flowChildren.length > 0) {
              const firstRect = flowChildren[0].getBoundingClientRect()
              const lastRect =
                flowChildren[flowChildren.length - 1].getBoundingClientRect()
              const flowSpan = Math.max(
                0,
                (lastRect.bottom - firstRect.top) / scaleY
              )
              childrenHeight += flowSpan + cPadY
            } else {
              childrenHeight += cPadY
            }
          } else {
            childrenHeight += node.offsetHeight
          }
        }

        const nextH = Math.ceil(childrenHeight + padY)
        if (nextH > 0) {
          setMeasuredHeight((prev) => (prev === nextH ? prev : nextH))
        }
      }

      update()

      if (typeof ResizeObserver === "undefined") return
      const observer = new ResizeObserver(update)
      observer.observe(el)
      for (const child of Array.from(el.children)) {
        observer.observe(child)
        if ((child as HTMLElement).dataset.slot === "gooey-sidebar-content") {
          for (const grand of Array.from(child.children)) {
            if (
              (grand as HTMLElement).dataset.slot !==
              "gooey-sidebar-highlight"
            ) {
              observer.observe(grand)
            }
          }
        }
      }
      return () => observer.disconnect()
    }, [height, open, children])

    React.useEffect(() => {
      if (!open) return

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.defaultPrevented) return
        if (closeOnEscape && e.key === "Escape") {
          e.preventDefault()
          setOpen(false)
          triggerRef.current?.focus()
        }
      }

      const onPointerDown = (e: PointerEvent) => {
        if (!closeOnOutsideClick) return
        const target = e.target as HTMLElement | null
        if (target?.closest("[data-overlay-portal], [data-select-portal]")) {
          return
        }
        if (rootRef.current && !rootRef.current.contains(target)) {
          setOpen(false)
        }
      }

      document.addEventListener("keydown", onKeyDown)
      document.addEventListener("pointerdown", onPointerDown)
      return () => {
        document.removeEventListener("keydown", onKeyDown)
        document.removeEventListener("pointerdown", onPointerDown)
      }
    }, [open, closeOnEscape, closeOnOutsideClick, setOpen])

    useIsomorphicLayoutEffect(() => {
      if (!isCentered) {
        setPanelShiftX((prev) => (prev === 0 ? prev : 0))
        return
      }
      const trigger = triggerRef.current
      if (!trigger) return

      const update = () => {
        const rect = trigger.getBoundingClientRect()
        const center = rect.left + rect.width / 2
        const half = width / 2
        const margin = 8
        let shift = 0
        if (center - half < margin) {
          shift = margin - (center - half)
        } else if (center + half > window.innerWidth - margin) {
          shift = window.innerWidth - margin - (center + half)
        }
        setPanelShiftX((prev) => (prev === shift ? prev : shift))
      }

      update()
      window.addEventListener("resize", update)
      return () => window.removeEventListener("resize", update)
    }, [isCentered, open, width])

    const stageWidth = isCentered
      ? Math.max(triggerWidth, width)
      : Math.max(triggerWidth, offsetX + width)
    const stageHeight = Math.max(triggerSize, offsetY + resolvedHeight)

    const blobSurfaceClass =
      variant === "inverted"
        ? "bg-(--color-fg)"
        : "bg-(--color-surface-2)"

    const inkStyleVars = React.useMemo(() => {
      if (variant === "inverted") {
        return {
          "--gs-fg": "var(--color-bg)",
          "--gs-muted": "color-mix(in oklab, var(--color-bg) 72%, transparent)",
          "--gs-hover": "color-mix(in oklab, var(--color-bg) 10%, transparent)",
          "--gs-active": "color-mix(in oklab, var(--color-bg) 16%, transparent)",
          "--gs-border": "color-mix(in oklab, var(--color-bg) 14%, transparent)",
        } as React.CSSProperties
      }
      return {
        "--gs-fg": "var(--color-fg)",
        "--gs-muted": "var(--color-muted)",
        "--gs-hover": "color-mix(in oklab, var(--color-fg) 6%, transparent)",
        "--gs-active": "color-mix(in oklab, var(--color-fg) 10%, transparent)",
        "--gs-border": "var(--color-border)",
      } as React.CSSProperties
    }, [variant])

    const closedBlobState = isCentered
      ? {
          x: -triggerWidth / 2,
          y: 0,
          width: triggerWidth,
          height: triggerSize,
          borderRadius: triggerSize / 2,
        }
      : {
          x: 0,
          y: 0,
          width: triggerSize,
          height: triggerSize,
          borderRadius: triggerSize / 2,
        }

    const openBlobState = {
      x: isCentered ? -width / 2 + panelShiftX : isRight ? -offsetX : offsetX,
      y: isBottom ? -offsetY : offsetY,
      width,
      height: resolvedHeight,
      borderRadius: panelRadius,
    }

    const blobTransition = reduceMotion
      ? { duration: 0.01 }
      : open
        ? {
            x: { ...POSITION_OPEN_SPRING, delay: 0 },
            y: { ...POSITION_OPEN_SPRING, delay: 0 },
            width: { ...MORPH_OPEN_SPRING, delay: 0.06 },
            height: { ...MORPH_OPEN_SPRING, delay: 0.06 },
            borderRadius: { ...MORPH_OPEN_SPRING, delay: 0.06 },
          }
        : {
            width: { ...MORPH_CLOSE_SPRING, delay: 0.05 },
            height: { ...MORPH_CLOSE_SPRING, delay: 0.05 },
            borderRadius: { ...MORPH_CLOSE_SPRING, delay: 0.05 },
            x: { ...POSITION_CLOSE_SPRING, delay: 0.09 },
            y: { ...POSITION_CLOSE_SPRING, delay: 0.09 },
          }

    const contextValue = React.useMemo<GooeySidebarContextValue>(
      () => ({ open, setOpen, close, side, verticalSide, variant }),
      [open, setOpen, close, side, verticalSide, variant]
    )

    const triggerButton = (
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? closeLabel : openLabel}
        onPointerDown={onTriggerPointerDown}
        onPointerMove={onTriggerPointerMove}
        onPointerUp={onTriggerPointerUp}
        onPointerCancel={onTriggerPointerCancel}
        onClick={(e) => {
          onTriggerClick?.(e)
          if (e.defaultPrevented) return
          playClickSound()
          setOpen(!open)
        }}
        style={{ width: triggerWidth, height: triggerSize }}
        className={cn(
          "absolute z-20 flex cursor-pointer items-center justify-center rounded-full outline-none",
          "touch-none transition-transform duration-150 ease-(--motion-ease-out) active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100",
          "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)",
          variant === "inverted"
            ? "text-(--color-bg)"
            : "text-(--color-fg)",
          isBottom ? "bottom-0" : "top-0",
          isRight ? "right-0" : "left-0",
          triggerClassName
        )}
      >
        {triggerIcon !== undefined ? (
          typeof triggerIcon === "function" ? (
            triggerIcon(open)
          ) : (
            triggerIcon
          )
        ) : (
          <SidebarToggleIcon open={open} side={side} reduceMotion={reduceMotion} />
        )}
      </button>
    )

    return (
      <GooeySidebarContext.Provider value={contextValue}>
        <div
          ref={(node) => {
            rootRef.current = node
            assignRef(forwardedRef, node)
          }}
          data-slot="gooey-sidebar"
          data-state={open ? "open" : "closed"}
          data-side={side}
          data-vertical-side={verticalSide}
          data-variant={variant}
          style={{ width: triggerWidth, height: triggerSize }}
          className={cn("relative z-30 inline-block select-none", className)}
        >
          {/* Scoped SVG Gooey Filter */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute size-0 overflow-hidden"
          >
            <defs>
              <filter
                id={filterId}
                x="-50%"
                y="-25%"
                width="200%"
                height="150%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={gooeyStdDeviation}
                  result="blur"
                />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
                  result="goo"
                />
                <feBlend in="SourceGraphic" in2="goo" />
              </filter>
            </defs>
          </svg>

          {/* Elevation shadow wrapper outside the gooey filter so shadow traces the liquid silhouette */}
          <div
            aria-hidden="true"
            style={{ width: stageWidth, height: stageHeight }}
            className={cn(
              "pointer-events-none absolute",
              isBottom ? "bottom-0" : "top-0",
              isCentered
                ? "left-1/2 -translate-x-1/2"
                : isRight
                  ? "right-0"
                  : "left-0",
              open
                ? "drop-shadow-[0_12px_28px_rgb(0_0_0/0.1)] dark:drop-shadow-[0_14px_30px_rgb(0_0_0/0.55)]"
                : "drop-shadow-[0_3px_10px_rgb(0_0_0/0.08)] dark:drop-shadow-[0_4px_14px_rgb(0_0_0/0.45)]"
            )}
          >
            {/* Gooey Silhouette Layer (pure opaque shapes, zero text inside filter) */}
            <div
              style={{
                width: stageWidth,
                height: stageHeight,
                filter: `url(#${filterId})`,
              }}
              className="pointer-events-none relative"
            >
              {/* Stationary circular main drop */}
              <div
                style={{
                  width: triggerWidth,
                  height: triggerSize,
                  borderRadius: triggerSize / 2,
                }}
                className={cn(
                  "absolute",
                  isBottom ? "bottom-0" : "top-0",
                  isCentered
                    ? "left-1/2 -translate-x-1/2"
                    : isRight
                      ? "right-0"
                      : "left-0",
                  blobSurfaceClass
                )}
              />

              {/* Expanding water-drop sidebar silhouette */}
              <motion.div
                initial={false}
                animate={open ? openBlobState : closedBlobState}
                transition={blobTransition}
                className={cn(
                  "absolute will-change-transform",
                  isBottom ? "bottom-0" : "top-0",
                  isCentered ? "left-1/2" : isRight ? "right-0" : "left-0",
                  blobSurfaceClass
                )}
              />
            </div>
          </div>

          {/* Crisp Un-filtered Trigger Button (optionally wrapped in library Tooltip) */}
          {tooltip !== undefined ? (
            <Tooltip
              open={tooltipDisabled ? false : undefined}
              content={tooltip}
              shortcut={tooltipShortcut}
              side={isRight ? "left" : "right"}
              align="center"
              variant={variant === "inverted" ? "inverted" : "surface"}
            >
              {triggerButton}
            </Tooltip>
          ) : (
            triggerButton
          )}

          {/* Crisp Un-filtered Sidebar Content Overlay */}
          <AnimatePresence>
            {open && (
              <motion.aside
                key="gooey-sidebar-content"
                id={panelId}
                role="region"
                aria-label={ariaLabel}
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.97, filter: "blur(4px)" }
                }
                animate={
                  reduceMotion
                    ? { opacity: 1, transition: { duration: 0.01 } }
                    : {
                        opacity: 1,
                        scale: 1,
                        filter: "blur(0px)",
                        transition: {
                          opacity: {
                            duration: 0.16,
                            delay: 0.09,
                            ease: [0.22, 1, 0.36, 1],
                          },
                          scale: { ...MORPH_OPEN_SPRING, delay: 0.08 },
                          filter: { duration: 0.16, delay: 0.09 },
                        },
                      }
                }
                exit={
                  reduceMotion
                    ? { opacity: 0, transition: { duration: 0.01 } }
                    : {
                        opacity: 0,
                        scale: 0.97,
                        filter: "blur(2px)",
                        transition: {
                          duration: 0.08,
                          delay: 0,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }
                }
                style={{
                  top: isBottom ? undefined : offsetY,
                  bottom: isBottom ? offsetY : undefined,
                  left: isCentered ? "50%" : isRight ? undefined : offsetX,
                  right: isCentered ? undefined : isRight ? offsetX : undefined,
                  marginLeft: isCentered ? -width / 2 + panelShiftX : undefined,
                  width,
                  height: resolvedHeight,
                  borderRadius: panelRadius,
                  transformOrigin: isCentered
                    ? `${isBottom ? "bottom" : "top"} center`
                    : `${isBottom ? "bottom" : "top"} ${isRight ? "right" : "left"}`,
                  ...inkStyleVars,
                }}
                className={cn(
                  "squircle-corners absolute z-10 flex flex-col overflow-hidden text-(--gs-fg)",
                  panelClassName
                )}
              >
                <div
                  ref={contentInnerRef}
                  className={cn(
                    "flex min-h-0 flex-1 flex-col",
                    isBottom ? "pt-2 pb-3" : "pt-3 pb-2",
                    height === "auto" && maxHeight === undefined
                      ? "overflow-visible"
                      : "overflow-hidden"
                  )}
                >
                  {children}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </GooeySidebarContext.Provider>
    )
  }
)

const SIDEBAR_ICON_OUTER =
  "M11 3H13C16.7712 3 18.6569 3 19.8284 4.17157C21 5.34315 21 7.22876 21 11V13C21 16.7712 21 18.6569 19.8284 19.8284C18.6569 21 16.7712 21 13 21H11C7.2288 21 5.3431 21 4.1716 19.8284C3 18.6569 3 16.7712 3 13V11C3 7.22876 3 5.34315 4.1716 4.17157C5.3431 3 7.2288 3 11 3Z"

const SIDEBAR_ICON_CLOSED =
  "M10 5.5 C10 4.793 10 4.439 9.780 4.220 C9.560 4 9.207 4 8.5 4 H8.5 C6.379 4 5.318 4 4.659 4.659 C4 5.318 4 6.379 4 8.5 V15.5 C4 17.621 4 18.682 4.659 19.341 C5.318 20 6.379 20 8.5 20 H8.5 C9.207 20 9.561 20 9.780 19.780 C10 19.561 10 19.207 10 18.5 V5.5 Z"

const SIDEBAR_ICON_OPEN =
  "M14 6 C14 5.057 14 4.586 13.707 4.293 C13.414 4 12.943 4 12 4 H10 C7.172 4 5.757 4 4.879 4.879 C4 5.757 4 7.172 4 10 V14 C4 16.828 4 18.243 4.879 19.121 C5.757 20 7.172 20 10 20 H12 C12.943 20 13.414 20 13.707 19.707 C14 19.414 14 18.943 14 18 V6 Z"

function SidebarToggleIcon({
  open,
  side,
  reduceMotion,
}: {
  open: boolean
  side: GooeySidebarSide
  reduceMotion: boolean
}) {
  const rawId = React.useId()
  const maskId = `gooey-sidebar-icon-mask-${rawId.replace(/:/g, "")}`
  const panelD = open ? SIDEBAR_ICON_OPEN : SIDEBAR_ICON_CLOSED

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "pointer-events-none size-[19px]",
        side === "right" && "-scale-x-100"
      )}
    >
      <defs>
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <motion.path
            initial={false}
            animate={{ d: panelD }}
            d={panelD}
            fill="black"
            transition={
              reduceMotion
                ? { duration: 0.01 }
                : { duration: 0.35, ease: [0.4, 0, 0.2, 1] }
            }
          />
        </mask>
      </defs>
      <path
        d={SIDEBAR_ICON_OUTER}
        fill="currentColor"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        mask={`url(#${maskId})`}
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Composable Sidebar Content Primitives                                      */
/* -------------------------------------------------------------------------- */

export type GooeySidebarHeaderProps = React.HTMLAttributes<HTMLDivElement>

export const GooeySidebarHeader = React.forwardRef<
  HTMLDivElement,
  GooeySidebarHeaderProps
>(function GooeySidebarHeader({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="gooey-sidebar-header"
      className={cn(
        "flex shrink-0 flex-col gap-2 px-2.5 pt-0 pb-2",
        className
      )}
      {...props}
    />
  )
})

export type GooeySidebarContentProps = React.HTMLAttributes<HTMLDivElement>

export const GooeySidebarContent = React.forwardRef<
  HTMLDivElement,
  GooeySidebarContentProps
>(function GooeySidebarContent(
  { className, children, onPointerLeave, onBlur, ...props },
  forwardedRef
) {
  const reduceMotion = useReducedMotion() ?? false
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const highlightRef = React.useRef<HTMLSpanElement | null>(null)
  const flashTimerRef = React.useRef<number | null>(null)
  const [hoveredId, setHoveredId] = React.useState<string | null>(null)

  React.useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current)
      }
    }
  }, [])

  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current
    const highlight = highlightRef.current
    if (!content || !highlight) return

    if (!hoveredId) {
      highlight.style.opacity = "0"
      return
    }

    const row = document.getElementById(hoveredId)
    if (!row || !content.contains(row)) {
      highlight.style.opacity = "0"
      return
    }

    let top = 0
    let el: HTMLElement | null = row
    while (el && el !== content) {
      top += el.offsetTop
      el = el.offsetParent as HTMLElement | null
    }

    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `0 ${top}px`
    highlight.style.height = `${row.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  }, [hoveredId])

  const flashHighlight = React.useCallback(() => {
    const highlight = highlightRef.current
    if (!highlight || reduceMotion) return
    highlight.setAttribute("data-running", "")
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current)
    }
    flashTimerRef.current = window.setTimeout(() => {
      highlight.removeAttribute("data-running")
      flashTimerRef.current = null
    }, 120)
  }, [reduceMotion])

  const listCtx = React.useMemo<GooeySidebarListContextValue>(
    () => ({ hoveredId, setHoveredId, flashHighlight }),
    [hoveredId, flashHighlight]
  )

  return (
    <GooeySidebarListContext.Provider value={listCtx}>
      <div
        ref={(node) => {
          contentRef.current = node
          assignRef(forwardedRef, node)
        }}
        data-slot="gooey-sidebar-content"
        onPointerLeave={(e) => {
          setHoveredId(null)
          onPointerLeave?.(e)
        }}
        onBlur={(e) => {
          if (!contentRef.current?.contains(e.relatedTarget as Node | null)) {
            setHoveredId(null)
          }
          onBlur?.(e)
        }}
        className={cn(
          "no-scrollbar relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2 py-1",
          className
        )}
        {...props}
      >
        <span
          ref={highlightRef}
          aria-hidden="true"
          data-slot="gooey-sidebar-highlight"
          className={cn(
            "squircle-corners pointer-events-none absolute inset-x-2 top-0 z-0 rounded-[12px] bg-(--gs-hover) opacity-0",
            "transition-[translate,height,opacity,background-color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-[opacity,background-color]",
            "data-running:scale-[0.99] data-running:bg-(--gs-active)"
          )}
        />
        {children}
      </div>
    </GooeySidebarListContext.Provider>
  )
})

export interface GooeySidebarGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  label?: React.ReactNode
}

export const GooeySidebarGroup = React.forwardRef<
  HTMLDivElement,
  GooeySidebarGroupProps
>(function GooeySidebarGroup({ label, className, children, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="gooey-sidebar-group"
      className={cn("flex flex-col", className)}
      {...props}
    >
      {label !== undefined && (
        <div className="px-2.5 pb-1 text-[11px] font-normal tracking-[0.04em] text-(--gs-muted) uppercase">
          {label}
        </div>
      )}
      <div className="flex flex-col">{children}</div>
    </div>
  )
})

export interface GooeySidebarItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Renders as child element via Radix Slot (e.g., anchor or router Link). */
  asChild?: boolean
  /** Marks the item as currently active without shifting font-weight. */
  active?: boolean
  /** Optional leading icon paired at 16px. */
  icon?: React.ReactNode
  /** Optional trailing badge or shortcut hint. */
  badge?: React.ReactNode
  /** Closes the sidebar automatically when this item is activated (default false). */
  closeOnSelect?: boolean
}

export const GooeySidebarItem = React.forwardRef<
  HTMLButtonElement,
  GooeySidebarItemProps
>(function GooeySidebarItem(
  {
    asChild = false,
    active = false,
    icon,
    badge,
    closeOnSelect = false,
    id,
    className,
    onClick,
    onPointerMove,
    onFocus,
    children,
    ...props
  },
  ref
) {
  const ctx = React.useContext(GooeySidebarContext)
  const listCtx = React.useContext(GooeySidebarListContext)
  const generatedId = React.useId()
  const itemId = id ?? generatedId
  const Comp = asChild ? Slot : "button"
  const isHighlighted = listCtx?.hoveredId === itemId

  return (
    <Comp
      ref={ref}
      id={itemId}
      type={asChild ? undefined : "button"}
      data-slot="gooey-sidebar-item"
      data-active={active ? "true" : undefined}
      aria-current={active ? "page" : undefined}
      onPointerMove={(e: React.PointerEvent<HTMLButtonElement>) => {
        onPointerMove?.(e)
        if (!props.disabled && listCtx && listCtx.hoveredId !== itemId) {
          playHoverSound()
          listCtx.setHoveredId(itemId)
        }
      }}
      onFocus={(e: React.FocusEvent<HTMLButtonElement>) => {
        onFocus?.(e)
        if (
          !props.disabled &&
          listCtx &&
          e.currentTarget.matches(":focus-visible")
        ) {
          listCtx.setHoveredId(itemId)
        }
      }}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        playClickSound()
        listCtx?.flashHighlight()
        onClick?.(e)
        if (closeOnSelect) {
          ctx?.close()
        }
      }}
      className={cn(
        "squircle-corners group/item relative z-10 flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[12px] px-2.5 py-1.5 text-start text-[13px] leading-[1.25] font-normal outline-none",
        "touch-manipulation transition-[background-color,color,transform] duration-150 ease-(--motion-ease-out) active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100",
        "focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        active
          ? "bg-(--gs-active) text-(--gs-fg)"
          : isHighlighted
            ? "text-(--gs-fg)"
            : listCtx
              ? "text-(--gs-muted)"
              : "text-(--gs-muted) [@media(hover:hover)]:hover:bg-(--gs-hover) [@media(hover:hover)]:hover:text-(--gs-fg)",
        className
      )}
      {...props}
    >
      {icon !== undefined && (
        <span
          className={cn(
            "flex size-4 shrink-0 items-center justify-center transition-colors duration-150",
            active || isHighlighted
              ? "text-(--gs-fg)"
              : "text-(--gs-muted) [@media(hover:hover)]:group-hover/item:text-(--gs-fg)"
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {badge !== undefined && (
        <span className="shrink-0 font-mono text-[11px] text-(--gs-muted) tabular-nums">
          {badge}
        </span>
      )}
    </Comp>
  )
})

export type GooeySidebarSeparatorProps = React.HTMLAttributes<HTMLDivElement>

export const GooeySidebarSeparator = React.forwardRef<
  HTMLDivElement,
  GooeySidebarSeparatorProps
>(function GooeySidebarSeparator({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      role="separator"
      data-slot="gooey-sidebar-separator"
      className={cn("mx-2.5 my-1 h-px bg-(--gs-border)", className)}
      {...props}
    />
  )
})

export type GooeySidebarFooterProps = React.HTMLAttributes<HTMLDivElement>

export const GooeySidebarFooter = React.forwardRef<
  HTMLDivElement,
  GooeySidebarFooterProps
>(function GooeySidebarFooter({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="gooey-sidebar-footer"
      className={cn(
        "mt-auto shrink-0 border-t border-(--gs-border) px-2 pt-2 pb-1",
        className
      )}
      {...props}
    />
  )
})
