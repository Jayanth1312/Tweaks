import * as React from "react"
import { ChevronRight, MoreHorizontal, Slash } from "lucide-react"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  separator?: React.ReactNode
  separatorVariant?: "chevron" | "slash"
  variant?: "minimal" | "pill"
  maxItems?: number
}

export function Breadcrumbs({
  separator,
  separatorVariant = "chevron",
  variant = "minimal",
  maxItems,
  className,
  children,
  ...props
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = React.useState(false)
  const childArray = React.Children.toArray(children).filter(Boolean)

  const shouldCollapse =
    !expanded &&
    maxItems !== undefined &&
    maxItems >= 2 &&
    childArray.length > maxItems

  const visibleItems = shouldCollapse
    ? [
        childArray[0],
        <BreadcrumbEllipsis
          key="__ellipsis"
          onClick={() => {
            playClickSound()
            setExpanded(true)
          }}
        />,
        ...childArray.slice(-(maxItems - 1)),
      ]
    : childArray

  const resolvedSeparator =
    separator ??
    (separatorVariant === "slash" ? (
      <Slash
        className="size-3 shrink-0 text-(--color-subtle)"
        aria-hidden="true"
      />
    ) : (
      <ChevronRight
        className="size-3.5 shrink-0 text-(--color-subtle)"
        aria-hidden="true"
      />
    ))

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        variant === "pill" &&
          "squircle-corners inline-flex items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-fg)_4%,transparent)] px-3 py-1.5 shadow-[inset_0_0_0_1.5px_var(--color-border)]",
        className
      )}
      {...props}
    >
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {visibleItems.map((item, index) => {
          const isLast = index === visibleItems.length - 1
          return (
            <React.Fragment key={index}>
              <li className="inline-flex items-center">{item}</li>
              {!isLast && (
                <li
                  aria-hidden="true"
                  className="inline-flex items-center select-none"
                >
                  {resolvedSeparator}
                </li>
              )}
            </React.Fragment>
          )
        })}
      </ol>
    </nav>
  )
}

export interface BreadcrumbItemProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  current?: boolean
}

export function BreadcrumbItem({
  current = false,
  className,
  ...props
}: BreadcrumbItemProps) {
  return (
    <span
      aria-current={current ? "page" : undefined}
      className={cn(
        "squircle-corners inline-flex h-7 items-center gap-1.5 rounded-[8px] px-1.5 text-sm",
        current
          ? "font-medium text-(--color-fg)"
          : "text-(--color-muted)",
        className
      )}
      {...props}
    />
  )
}

export interface BreadcrumbLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean
}

export function BreadcrumbLink({
  active = false,
  className,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  ...props
}: BreadcrumbLinkProps) {
  const [pressed, setPressed] = React.useState(false)

  return (
    <a
      aria-current={active ? "page" : undefined}
      onClick={(e) => {
        playClickSound()
        onClick?.(e)
      }}
      onPointerDown={(e) => {
        if (!active) setPressed(true)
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
        "hit-area-44 squircle-corners inline-flex h-7 items-center gap-1.5 rounded-[8px] px-2 text-sm transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out) touch-manipulation",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        "motion-reduce:!transition-none motion-reduce:!transform-none",
        active
          ? "pointer-events-none font-medium text-(--color-fg)"
          : "text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_7%,transparent)] hover:text-(--color-fg)",
        className
      )}
      style={{
        transform: pressed && !active ? "scale(0.93)" : "scale(1)",
        transition: `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 180ms ease, color 180ms ease`,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    />
  )
}

export interface BreadcrumbEllipsisProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function BreadcrumbEllipsis({
  className,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  style,
  ...props
}: BreadcrumbEllipsisProps) {
  const [pressed, setPressed] = React.useState(false)

  return (
    <button
      type="button"
      aria-label="Show full breadcrumb path"
      onPointerDown={(e) => {
        setPressed(true)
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
        "hit-area-44 squircle-corners inline-flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_7%,transparent)] hover:text-(--color-fg) touch-manipulation",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
        "motion-reduce:!transition-none motion-reduce:!transform-none",
        className
      )}
      style={{
        transform: pressed ? "scale(0.86)" : "scale(1)",
        transition: `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 180ms ease, color 180ms ease`,
        WebkitTapHighlightColor: "transparent",
        ...style,
      }}
      {...props}
    >
      <MoreHorizontal className="size-4" aria-hidden="true" />
    </button>
  )
}
