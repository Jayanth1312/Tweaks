import type { HTMLAttributes, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "squircle-corners inline-flex items-center justify-center gap-1.5 font-medium leading-none whitespace-nowrap transition-colors duration-(--motion-dur-fast) ease-(--motion-ease-out) select-none",
  {
    variants: {
      variant: {
        default: "bg-(--color-fg) text-(--color-bg)",
        secondary: "bg-(--color-surface-2) text-(--color-fg)",
        soft: "bg-(--color-surface) text-(--color-fg) shadow-[inset_0_0_0_1px_var(--color-border)]",
        outline:
          "bg-transparent text-(--color-muted) shadow-[inset_0_0_0_1px_var(--color-border-strong)]",
        accent:
          "bg-(--color-accent)/10 text-(--color-accent) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_26%,transparent)]",
        success:
          "bg-(--color-success)/10 text-(--color-success) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-success)_26%,transparent)]",
        destructive:
          "bg-(--color-error)/10 text-(--color-error) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-error)_26%,transparent)]",
      },
      size: {
        sm: "h-5 rounded-[6px] px-2 text-[11px]",
        md: "h-6 rounded-[8px] px-2.5 text-xs",
        lg: "h-7 rounded-[10px] px-3 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  }
)

const LEADING_PADDING: Record<"sm" | "md" | "lg", string> = {
  sm: "ps-1.5 pe-2",
  md: "ps-2 pe-2.5",
  lg: "ps-2.5 pe-3",
}

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Renders a subtle 6px status indicator dot before the label. */
  dot?: boolean
  /** Animates the status dot with a gentle ping halo. */
  pulse?: boolean
  /** Optional leading icon element. */
  icon?: ReactNode
}

function Badge({
  className,
  variant,
  size,
  dot = false,
  pulse = false,
  icon,
  children,
  ...props
}: BadgeProps) {
  const resolvedSize = size ?? "md"
  const hasLeading = dot || Boolean(icon)

  return (
    <span
      data-slot="badge"
      data-variant={variant ?? "outline"}
      data-size={resolvedSize}
      className={cn(
        badgeVariants({ variant, size }),
        hasLeading && LEADING_PADDING[resolvedSize],
        className
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
          {pulse && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60 motion-reduce:animate-none" />
          )}
          <span className="relative inline-flex size-1.5 rounded-full bg-current" />
        </span>
      )}
      {icon && (
        <span
          className="inline-flex shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="inline-flex items-center justify-center text-center leading-none">
        {children}
      </span>
    </span>
  )
}

export { Badge, badgeVariants }
