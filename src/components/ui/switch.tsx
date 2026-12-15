import * as React from "react"
import { cn } from "@/lib/utils"
import { playClickSound } from "@/lib/sound"

type SwitchSize = "xs" | "sm" | "md" | "lg"

const SIZES: Record<SwitchSize, { w: number; h: number }> = {
  xs: { w: 34, h: 20 },
  sm: { w: 38, h: 22 },
  md: { w: 48, h: 28 },
  lg: { w: 58, h: 34 },
}

const PAD = 3
const RING = 1.5
const TRACK_RING = 1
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
    const diameter = h - PAD * 2
    const stretch = pressed && !disabled ? Math.round(diameter * 0.32) : 0
    const thumbWidth = diameter + stretch
    const thumbX = on !== isRtl ? w - PAD - thumbWidth : PAD
    const dotRadius = Math.round(diameter * 0.4) / 2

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
          "hit-area-44 relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 bg-transparent p-0 outline-none touch-manipulation",
          "transition-opacity duration-300",
          "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          "motion-reduce:!transition-none",
          className
        )}
        style={{
          width: w,
          height: h,
          WebkitTapHighlightColor: "transparent",
          ...style,
        }}
        {...props}
      >
        {/* Draw the track and thumb on the same pixel grid at every zoom level. */}
        <svg
          aria-hidden="true"
          className="pointer-events-none h-full w-full"
          viewBox={`0 0 ${w} ${h}`}
        >
          <rect
            width={w}
            height={h}
            rx={h / 2}
            className="transition-[fill] duration-300 motion-reduce:transition-none"
            fill={on ? "color-mix(in srgb, var(--color-fg) 16%, transparent)" : "transparent"}
          />
          <rect
            x={TRACK_RING / 2}
            y={TRACK_RING / 2}
            width={w - TRACK_RING}
            height={h - TRACK_RING}
            rx={(h - TRACK_RING) / 2}
            fill="none"
            strokeWidth={TRACK_RING}
            className="transition-[stroke] duration-300 motion-reduce:transition-none"
            stroke={on ? "transparent" : "var(--color-border-strong)"}
          />
          <rect
            x={thumbX + RING / 2}
            y={PAD + RING / 2}
            width={thumbWidth - RING}
            height={diameter - RING}
            rx={(diameter - RING) / 2}
            strokeWidth={RING}
            fill={on ? "var(--color-fg)" : "transparent"}
            stroke={on ? "var(--color-fg)" : "var(--color-muted)"}
            className="motion-reduce:!transition-none"
            style={{
              transition: `x ${DUR} ${SPRING}, width ${DUR} ${SPRING}, fill 220ms ease, stroke 220ms ease`,
            }}
          />
          <circle
            cx={thumbX + thumbWidth / 2}
            cy={h / 2}
            r={dotRadius * (on ? (pressed ? 0.75 : 1) : 0)}
            fill="var(--color-bg)"
            className="motion-reduce:!transition-none"
            style={{
              transition: `cx ${DUR} ${SPRING}, r ${DUR} ${SPRING}`,
            }}
          />
        </svg>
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
