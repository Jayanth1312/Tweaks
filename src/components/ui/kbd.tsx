import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const kbdVariants = cva(
  "squircle-corners inline-flex shrink-0 items-center justify-center gap-1 font-mono font-medium leading-none tracking-tight select-none whitespace-nowrap",
  {
    variants: {
      variant: {
        default:
          "border-[0.5px] border-(--color-border-strong) bg-(--color-surface) text-(--color-fg)",
        outline:
          "border-[0.5px] border-(--color-border) bg-(--color-bg) text-(--color-muted)",
        ghost:
          "border-[0.5px] border-transparent bg-(--color-surface-2) text-(--color-muted)",
      },
      size: {
        sm: "h-5 min-w-5 rounded-[7px] px-1.5 text-[10px]",
        md: "h-6 min-w-6 rounded-[9px] px-2 text-[11px]",
        lg: "h-7 min-w-7 rounded-[10px] px-2.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

export interface KbdProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof kbdVariants> {}

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ className, variant = "default", size = "md", children, ...props }, ref) => {
    return (
      <kbd
        ref={ref}
        data-slot="kbd"
        data-variant={variant}
        data-size={size}
        className={cn(kbdVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </kbd>
    )
  }
)
Kbd.displayName = "Kbd"

export interface KbdGroupProps extends React.HTMLAttributes<HTMLSpanElement> {}

export const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
)
KbdGroup.displayName = "KbdGroup"

export interface KbdSeparatorProps
  extends React.HTMLAttributes<HTMLSpanElement> {}

export const KbdSeparator = React.forwardRef<
  HTMLSpanElement,
  KbdSeparatorProps
>(({ className, children = "+", ...props }, ref) => (
  <span
    ref={ref}
    aria-hidden="true"
    data-slot="kbd-separator"
    className={cn("px-0.5 font-mono text-[10px] text-(--color-muted)", className)}
    {...props}
  >
    {children}
  </span>
))
KbdSeparator.displayName = "KbdSeparator"

export { kbdVariants }
