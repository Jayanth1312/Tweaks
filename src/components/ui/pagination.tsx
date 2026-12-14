import * as React from "react"
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const INDICATOR_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 26,
  mass: 0.85,
} as const

type PageToken = number | "ellipsis-left" | "ellipsis-right"

function buildPageRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
  boundaryCount: number
): PageToken[] {
  const totalNumbers = boundaryCount * 2 + siblingCount * 2 + 3
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const leftSiblingIndex = Math.max(
    currentPage - siblingCount,
    boundaryCount + 1
  )
  const rightSiblingIndex = Math.min(
    currentPage + siblingCount,
    totalPages - boundaryCount
  )

  const showLeftDots = leftSiblingIndex > boundaryCount + 2
  const showRightDots = rightSiblingIndex < totalPages - boundaryCount - 1

  const tokens: PageToken[] = []

  for (let i = 1; i <= boundaryCount; i++) {
    tokens.push(i)
  }

  if (showLeftDots) {
    tokens.push("ellipsis-left")
  } else {
    for (let i = boundaryCount + 1; i < leftSiblingIndex; i++) {
      tokens.push(i)
    }
  }

  for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
    tokens.push(i)
  }

  if (showRightDots) {
    tokens.push("ellipsis-right")
  } else {
    for (
      let i = rightSiblingIndex + 1;
      i <= totalPages - boundaryCount;
      i++
    ) {
      tokens.push(i)
    }
  }

  for (let i = totalPages - boundaryCount + 1; i <= totalPages; i++) {
    tokens.push(i)
  }

  return tokens
}

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** Controlled active page (1-indexed). */
  page?: number
  /** Initial active page for uncontrolled usage (default 1). */
  defaultPage?: number
  /** Total number of pages. */
  totalPages: number
  /** Fired whenever the active page changes. */
  onPageChange?: (page: number) => void
  /** Number of sibling pages displayed on either side of the current page (default 1). */
  siblingCount?: number
  /** Number of boundary pages always displayed at start and end (default 1). */
  boundaryCount?: number
  /** Visual container treatment (default 'capsule'). */
  variant?: "capsule" | "minimal"
  /** Compact or standard button geometry (default 'md'). */
  size?: "sm" | "md"
  /** Shows previous/next chevron buttons (default true). */
  showControls?: boolean
  /** Disables all pagination interactions. */
  disabled?: boolean
}

interface PageButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  size: "sm" | "md"
  layoutId?: string
  children: React.ReactNode
}

function PageButton({
  active = false,
  size,
  layoutId,
  disabled = false,
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  children,
  ...props
}: PageButtonProps) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [pressed, setPressed] = React.useState(false)

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        if (!disabled) setPressed(true)
        onPointerDown?.(e)
      }}
      onPointerUp={(e) => {
        setPressed(false)
        onPointerUp?.(e)
      }}
      onPointerCancel={(e) => {
        setPressed(false)
        onPointerCancel?.(e)
      }}
      onPointerLeave={(e) => {
        setPressed(false)
        onPointerLeave?.(e)
      }}
      onBlur={(e) => {
        setPressed(false)
        onBlur?.(e)
      }}
      className={cn(
        "hit-area-44 squircle-corners relative inline-flex shrink-0 cursor-pointer items-center justify-center font-medium tabular-nums select-none touch-manipulation",
        "transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out)",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-35",
        "motion-reduce:!transition-none motion-reduce:!transform-none",
        size === "sm"
          ? "h-8 min-w-7 rounded-[10px] px-1.5 text-xs sm:min-w-8 sm:px-2"
          : "h-8 min-w-7 rounded-[11px] px-1.5 text-xs sm:h-9 sm:min-w-9 sm:rounded-[12px] sm:px-2.5 sm:text-sm",
        active
          ? "text-(--color-bg)"
          : "text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_6%,transparent)] hover:text-(--color-fg)",
        className
      )}
      style={{
        transform:
          pressed && !disabled && !prefersReducedMotion
            ? "scale(0.88)"
            : "scale(1)",
        transition: prefersReducedMotion
          ? "none"
          : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}`,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    >
      {active && layoutId && (
        <motion.span
          layoutId={layoutId}
          transition={
            prefersReducedMotion ? { duration: 0 } : INDICATOR_SPRING
          }
          className={cn(
            "squircle-corners absolute inset-0 bg-(--color-fg) shadow-[0_1px_3px_rgb(0_0_0/0.12)]",
            size === "sm" ? "rounded-[10px]" : "rounded-[11px] sm:rounded-[12px]"
          )}
          aria-hidden="true"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center">
        {children}
      </span>
    </button>
  )
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      page: controlledPage,
      defaultPage = 1,
      totalPages,
      onPageChange,
      siblingCount = 1,
      boundaryCount = 1,
      variant = "capsule",
      size = "md",
      showControls = true,
      disabled = false,
      className,
      ...props
    },
    ref
  ) {
    const safeTotal = Math.max(1, totalPages)
    const [internalPage, setInternalPage] = React.useState(() =>
      Math.min(Math.max(1, defaultPage), safeTotal)
    )
    const isControlled = controlledPage !== undefined
    const currentPage = Math.min(
      Math.max(1, isControlled ? controlledPage : internalPage),
      safeTotal
    )
    const baseId = React.useId()

    const goTo = React.useCallback(
      (next: number) => {
        if (disabled) return
        const clamped = Math.min(Math.max(1, next), safeTotal)
        if (clamped === currentPage) return
        playClickSound()
        if (!isControlled) setInternalPage(clamped)
        onPageChange?.(clamped)
      },
      [disabled, safeTotal, currentPage, isControlled, onPageChange]
    )

    const tokens = React.useMemo(
      () =>
        buildPageRange(currentPage, safeTotal, siblingCount, boundaryCount),
      [currentPage, safeTotal, siblingCount, boundaryCount]
    )

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
      if (disabled) return
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        goTo(currentPage - 1)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        goTo(currentPage + 1)
      } else if (e.key === "Home") {
        e.preventDefault()
        goTo(1)
      } else if (e.key === "End") {
        e.preventDefault()
        goTo(safeTotal)
      }
    }

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        onKeyDown={handleKeyDown}
        className={cn(
          "no-scrollbar inline-flex max-w-full items-center overflow-x-auto select-none",
          variant === "capsule" && [
            "squircle-corners bg-(--color-surface) p-1 sm:p-1.5 shadow-[inset_0_0_0_1px_var(--color-border)]",
            size === "sm"
              ? "gap-0.5 rounded-[14px]"
              : "gap-0.5 rounded-[16px] sm:gap-1 sm:rounded-[18px]",
          ],
          variant === "minimal" && "gap-0.5 sm:gap-1",
          className
        )}
        {...props}
      >
        {showControls && (
          <PageButton
            size={size}
            disabled={disabled || currentPage <= 1}
            aria-label="Previous page"
            onClick={() => goTo(currentPage - 1)}
            className={size === "sm" ? "w-7 px-0 sm:w-8" : "w-7 px-0 sm:w-9"}
          >
            <ChevronLeft className={size === "sm" ? "size-3.5" : "size-4"} />
          </PageButton>
        )}

        <div className="flex items-center gap-0.5 sm:gap-1">
          {tokens.map((token) => {
            if (token === "ellipsis-left" || token === "ellipsis-right") {
              const jumpTarget =
                token === "ellipsis-left"
                  ? Math.max(1, currentPage - (siblingCount * 2 + 1))
                  : Math.min(safeTotal, currentPage + (siblingCount * 2 + 1))
              return (
                <PageButton
                  key={token}
                  size={size}
                  disabled={disabled}
                  aria-label={
                    token === "ellipsis-left"
                      ? "Jump backward"
                      : "Jump forward"
                  }
                  onClick={() => goTo(jumpTarget)}
                  className={cn(
                    "text-(--color-subtle) hover:text-(--color-fg)",
                    size === "sm" ? "w-6 px-0 sm:w-7" : "w-7 px-0 sm:w-8"
                  )}
                >
                  <MoreHorizontal
                    className={size === "sm" ? "size-3.5" : "size-4"}
                  />
                </PageButton>
              )
            }

            const isActive = token === currentPage
            return (
              <PageButton
                key={token}
                size={size}
                active={isActive}
                disabled={disabled}
                layoutId={`${baseId}-active-page`}
                aria-label={`Page ${token}`}
                aria-current={isActive ? "page" : undefined}
                onClick={() => goTo(token)}
              >
                {token}
              </PageButton>
            )
          })}
        </div>

        {showControls && (
          <PageButton
            size={size}
            disabled={disabled || currentPage >= safeTotal}
            aria-label="Next page"
            onClick={() => goTo(currentPage + 1)}
            className={size === "sm" ? "w-7 px-0 sm:w-8" : "w-7 px-0 sm:w-9"}
          >
            <ChevronRight className={size === "sm" ? "size-3.5" : "size-4"} />
          </PageButton>
        )}
      </nav>
    )
  }
)
Pagination.displayName = "Pagination"
