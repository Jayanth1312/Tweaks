import * as React from "react"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

type SwitchSize = "sm" | "md" | "lg"

const SIZES: Record<SwitchSize, { w: number; h: number }> = {
  sm: { w: 38, h: 22 },
  md: { w: 48, h: 28 },
  lg: { w: 58, h: 34 },
}

const PAD = 3
// Overshoot spring curve — snappy launch, lively overshoot, clean settle
const SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const DUR = "var(--motion-dur-bounce, 460ms)"

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: SwitchSize
  label?: React.ReactNode
  description?: React.ReactNode
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked: controlled,
      defaultChecked = false,
      onCheckedChange,
      size = "md",
      disabled = false,
      label,
      description,
      className,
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
    const autoId = React.useId()
    const uid = id ?? autoId
    const [inner, setInner] = React.useState(defaultChecked)
    const [pressed, setPressed] = React.useState(false)
    const [isRtl, setIsRtl] = React.useState(false)
    const buttonRef = React.useRef<HTMLButtonElement | null>(null)

    const isControlled = controlled !== undefined
    const on = isControlled ? controlled : inner

    const setRefs = React.useCallback(
      (node: HTMLButtonElement | null) => {
        buttonRef.current = node
        if (typeof forwardedRef === "function") {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef]
    )

    React.useEffect(() => {
      const node = buttonRef.current
      if (!node) return
      setIsRtl(getComputedStyle(node).direction === "rtl")
    }, [])

    const { w, h } = SIZES[size]
    const d = h - PAD * 2 // thumb diameter (outer circle)
    const dot = Math.round(d * 0.4) // inner detent dot
    const stretch = Math.round(d * 0.32)
    const grow = pressed && !disabled ? stretch : 0
    const travel = w - PAD * 2 - d
    const offset = on ? travel - grow : 0

    const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return
      playClickSound()
      const next = !on
      if (!isControlled) setInner(next)
      onCheckedChange?.(next)
      onClick?.(event)
    }

    const control = (
      <button
        ref={setRefs}
        id={uid}
        type="button"
        role="switch"
        aria-checked={on}
        data-state={on ? "checked" : "unchecked"}
        disabled={disabled}
        onClick={toggle}
        onPointerDown={(e) => {
          if (!disabled) setPressed(true)
          onPointerDown?.(e)
        }}
        onPointerUp={(e) => {
          setPressed(false)
          onPointerUp?.(e)
        }}
        onPointerLeave={(e) => {
          setPressed(false)
          onPointerLeave?.(e)
        }}
        onPointerCancel={(e) => {
          setPressed(false)
          onPointerCancel?.(e)
        }}
        onBlur={(e) => {
          setPressed(false)
          onBlur?.(e)
        }}
        className={cn(
          "hit-area-44 relative inline-flex shrink-0 cursor-pointer items-center rounded-full outline-none touch-manipulation",
          "transition-[background-color,box-shadow,opacity] duration-300",
          "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          "motion-reduce:!transition-none",
          className
        )}
        style={{
          width: w,
          height: h,
          background: on
            ? "color-mix(in srgb, var(--color-fg) 16%, transparent)"
            : "transparent",
          boxShadow: `inset 0 0 0 1.5px ${
            on
              ? "color-mix(in srgb, var(--color-fg) 30%, transparent)"
              : "var(--color-border-strong)"
          }`,
          WebkitTapHighlightColor: "transparent",
          ...style,
        }}
        {...props}
      >
        {/* Thumb: hollow ring when off, solid circle when on */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute flex items-center justify-center rounded-full motion-reduce:!transition-none"
          style={{
            top: PAD,
            insetInlineStart: PAD,
            height: d,
            width: d + grow,
            transform: `translateX(${isRtl ? -offset : offset}px)`,
            background: on ? "var(--color-fg)" : "transparent",
            boxShadow: on ? "none" : "inset 0 0 0 1.5px var(--color-muted)",
            transition: `transform ${DUR} ${SPRING}, width ${DUR} ${SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
          }}
        >
          {/* Inner detent dot: pops in on check, squishes on press */}
          <span
            className="rounded-full motion-reduce:!transition-none"
            style={{
              width: dot,
              height: dot,
              background: "var(--color-bg)",
              transform: `scale(${on ? (pressed ? 0.75 : 1) : 0})`,
              transition: `transform ${DUR} ${SPRING}`,
            }}
          />
        </span>
      </button>
    )

    if (!label && !description) return control

    return (
      <div
        className={cn(
          "flex justify-between gap-4",
          description ? "items-start" : "items-center",
          disabled && "cursor-not-allowed opacity-55"
        )}
      >
        <label
          htmlFor={uid}
          className={cn(
            "flex min-w-0 flex-col gap-0.5 select-none",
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
        <div className={cn("inline-flex shrink-0", description && "pt-0.5")}>
          {control}
        </div>
      </div>
    )
  }
)
Switch.displayName = "Switch"

export default Switch
