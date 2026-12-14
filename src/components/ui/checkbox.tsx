import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

export interface CheckboxProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange" | "value"
  > {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: React.ReactNode
  error?: boolean
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      className,
      checked: controlledChecked,
      defaultChecked = false,
      indeterminate = false,
      onCheckedChange,
      label,
      description,
      disabled = false,
      error = false,
      id,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerLeave,
      onPointerCancel,
      onBlur,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const generatedId = React.useId()
    const controlId = id ?? generatedId
    const prefersReducedMotion = useReducedMotion()
    const [internalChecked, setInternalChecked] = React.useState(defaultChecked)
    const [pressed, setPressed] = React.useState(false)
    const [hovered, setHovered] = React.useState(false)
    const isControlled = controlledChecked !== undefined
    const isChecked = isControlled ? controlledChecked : internalChecked
    const isActive = isChecked || indeterminate

    const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return
      playClickSound()
      const next = indeterminate ? true : !isChecked
      if (!isControlled) {
        setInternalChecked(next)
      }
      onCheckedChange?.(next)
      onClick?.(event)
    }

    const box = (
      <button
        ref={forwardedRef}
        id={controlId}
        type="button"
        role="checkbox"
        aria-checked={indeterminate ? "mixed" : isChecked}
        aria-invalid={error || undefined}
        data-state={
          indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked"
        }
        disabled={disabled}
        onClick={toggle}
        onMouseEnter={() => {
          if (!disabled) setHovered(true)
        }}
        onMouseLeave={() => {
          setHovered(false)
        }}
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
          setHovered(false)
          onPointerLeave?.(e)
        }}
        onBlur={(e) => {
          setPressed(false)
          onBlur?.(e)
        }}
        className={cn(
          "hit-area-44 squircle-corners relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[7px] touch-manipulation",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          "motion-reduce:!transition-none motion-reduce:!transform-none",
          isActive ? "text-(--color-bg)" : "text-transparent",
          className
        )}
        style={{
          transform:
            pressed && !disabled && !prefersReducedMotion
              ? "scale(0.84)"
              : "scale(1)",
          background: isActive
            ? "var(--color-fg)"
            : hovered && !disabled
              ? error
                ? "color-mix(in srgb, var(--color-error) 10%, transparent)"
                : "color-mix(in srgb, var(--color-fg) 8%, transparent)"
              : "transparent",
          boxShadow: isActive
            ? "none"
            : `inset 0 0 0 1.5px ${
                error
                  ? "var(--color-error)"
                  : hovered && !disabled
                    ? "var(--color-muted)"
                    : "var(--color-border-strong)"
              }`,
          transition: prefersReducedMotion
            ? "none"
            : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
          WebkitTapHighlightColor: "transparent",
          ...style,
        }}
        {...props}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none inline-flex items-center justify-center motion-reduce:!transition-none"
          style={{
            transform: `scale(${
              isActive
                ? pressed && !disabled && !prefersReducedMotion
                  ? 0.75
                  : 1
                : 0
            })`,
            transition: prefersReducedMotion
              ? "none"
              : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}`,
          }}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
            aria-hidden="true"
          >
            {indeterminate ? (
              <motion.path
                d="M4 8H12"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={springs.fast}
              />
            ) : isChecked ? (
              <motion.path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={springs.fast}
              />
            ) : null}
          </svg>
        </span>
      </button>
    )

    if (!label && !description) {
      return box
    }

    return (
      <div
        className={cn(
          "flex",
          description ? "items-start gap-3" : "items-center gap-2.5",
          disabled && "cursor-not-allowed opacity-55"
        )}
      >
        <div className={cn("inline-flex shrink-0", description && "pt-0.5")}>
          {box}
        </div>
        <label
          htmlFor={controlId}
          className={cn(
            "flex flex-col gap-0.5 select-none",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label && (
            <span className="text-sm font-medium leading-tight text-(--color-fg)">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs leading-normal text-(--color-muted)">
              {description}
            </span>
          )}
        </label>
      </div>
    )
  }
)
Checkbox.displayName = "Checkbox"
