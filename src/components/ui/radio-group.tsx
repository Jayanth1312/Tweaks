import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const DOT_ENTER_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 20,
  mass: 0.75,
} as const

const DOT_EXIT_TRANSITION = {
  duration: 0.14,
  ease: [0.22, 1, 0.36, 1],
} as const

interface RadioGroupContextValue {
  value?: string
  onValueChange: (value: string) => void
  disabled?: boolean
  name?: string
  variant: "default" | "card"
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null
)

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  name?: string
  orientation?: "vertical" | "horizontal"
  variant?: "default" | "card"
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      className,
      value: controlledValue,
      defaultValue,
      onValueChange,
      disabled = false,
      name,
      orientation = "vertical",
      variant = "default",
      onKeyDown,
      children,
      ...props
    },
    forwardedRef
  ) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue)
    const isControlled = controlledValue !== undefined
    const currentValue = isControlled ? controlledValue : internalValue
    const groupRef = React.useRef<HTMLDivElement | null>(null)

    const handleValueChange = React.useCallback(
      (nextValue: string) => {
        if (!isControlled) {
          setInternalValue(nextValue)
        }
        onValueChange?.(nextValue)
      },
      [isControlled, onValueChange]
    )

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        groupRef.current = node
        if (typeof forwardedRef === "function") forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef]
    )

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return

      const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"]
      if (!keys.includes(e.key)) return

      const radios = Array.from(
        groupRef.current?.querySelectorAll<HTMLButtonElement>(
          '[role="radio"]:not(:disabled)'
        ) ?? []
      )
      if (radios.length === 0) return

      const currentIndex = radios.findIndex(
        (el) => el === document.activeElement
      )
      if (currentIndex === -1) return

      e.preventDefault()
      const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1
      const nextIndex = (currentIndex + delta + radios.length) % radios.length
      const nextRadio = radios[nextIndex]
      nextRadio.focus()
      const nextVal = nextRadio.dataset.value
      if (nextVal !== undefined) {
        playClickSound()
        handleValueChange(nextVal)
      }
    }

    return (
      <RadioGroupContext.Provider
        value={{
          value: currentValue,
          onValueChange: handleValueChange,
          disabled,
          name,
          variant,
        }}
      >
        <div
          ref={setRefs}
          role="radiogroup"
          aria-orientation={orientation}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex",
            orientation === "horizontal"
              ? "flex-row flex-wrap items-center gap-6"
              : "flex-col gap-3.5",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    )
  }
)
RadioGroup.displayName = "RadioGroup"

export interface RadioGroupItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  value: string
  label?: React.ReactNode
  description?: React.ReactNode
}

export const RadioGroupItem = React.forwardRef<
  HTMLButtonElement,
  RadioGroupItemProps
>(
  (
    {
      className,
      value,
      label,
      description,
      disabled: itemDisabled,
      id,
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
    const ctx = React.useContext(RadioGroupContext)
    if (!ctx) {
      throw new Error("RadioGroupItem must be used within a RadioGroup")
    }

    const generatedId = React.useId()
    const itemId = id ?? generatedId
    const prefersReducedMotion = useReducedMotion()
    const [pressed, setPressed] = React.useState(false)
    const [hovered, setHovered] = React.useState(false)
    const isChecked = ctx.value === value
    const isDisabled = Boolean(ctx.disabled || itemDisabled)

    const select = () => {
      if (isDisabled) return
      if (!isChecked) {
        playClickSound()
        ctx.onValueChange(value)
      }
    }

    const outerFill = isChecked
      ? "var(--color-fg)"
      : hovered && !isDisabled
        ? "color-mix(in srgb, var(--color-fg) 8%, transparent)"
        : "transparent"

    const outerStroke = isChecked
      ? "var(--color-fg)"
      : hovered && !isDisabled
        ? "var(--color-muted)"
        : "var(--color-border-strong)"

    const indicator = (
      <button
        ref={forwardedRef}
        id={itemId}
        type="button"
        role="radio"
        aria-checked={isChecked}
        data-value={value}
        data-state={isChecked ? "checked" : "unchecked"}
        disabled={isDisabled}
        onClick={select}
        onMouseEnter={() => {
          if (!isDisabled) setHovered(true)
        }}
        onMouseLeave={() => {
          setHovered(false)
        }}
        onPointerDown={(e) => {
          if (!isDisabled) setPressed(true)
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
          "hit-area-44 relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full touch-manipulation",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          ctx.variant === "default" && className
        )}
        style={{
          WebkitTapHighlightColor: "transparent",
          ...style,
        }}
        {...props}
      >
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{
            scale: pressed && !isDisabled && !prefersReducedMotion ? 0.86 : 1,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : pressed
                ? springs.press
                : DOT_ENTER_SPRING
          }
          className="pointer-events-none inline-flex size-5 items-center justify-center"
        >
          <svg
            viewBox="0 0 20 20"
            shapeRendering="geometricPrecision"
            className="block size-5 overflow-visible"
            aria-hidden="true"
          >
            <circle
              cx={10}
              cy={10}
              r={9.25}
              fill={outerFill}
              stroke={outerStroke}
              strokeWidth={1.5}
              style={{
                transition: prefersReducedMotion
                  ? "none"
                  : "fill 180ms ease, stroke 180ms ease",
              }}
            />
            <motion.circle
              cx={10}
              cy={10}
              r={4}
              fill="var(--color-bg)"
              style={{ transformOrigin: "center", transformBox: "view-box" }}
              initial={false}
              animate={{
                scale: isChecked
                  ? pressed && !isDisabled && !prefersReducedMotion
                    ? 0.775
                    : 1
                  : 0,
                opacity: isChecked ? 1 : 0,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : isChecked
                    ? DOT_ENTER_SPRING
                    : DOT_EXIT_TRANSITION
              }
            />
          </svg>
        </motion.span>
      </button>
    )

    if (ctx.variant === "card") {
      return (
        <div
          onClick={select}
          onMouseEnter={() => {
            if (!isDisabled) setHovered(true)
          }}
          onMouseLeave={() => {
            setHovered(false)
            setPressed(false)
          }}
          onPointerDown={() => {
            if (!isDisabled) setPressed(true)
          }}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          className={cn(
            "squircle-corners flex cursor-pointer gap-3 rounded-[14px] p-3.5 select-none touch-manipulation",
            description ? "items-start" : "items-center",
            "motion-reduce:!transition-none motion-reduce:!transform-none",
            isDisabled && "pointer-events-none cursor-not-allowed opacity-45",
            className
          )}
          style={{
            transform:
              pressed && !isDisabled && !prefersReducedMotion
                ? "scale(0.98)"
                : "scale(1)",
            background: isChecked
              ? "color-mix(in srgb, var(--color-fg) 8%, transparent)"
              : hovered && !isDisabled
                ? "color-mix(in srgb, var(--color-fg) 3%, transparent)"
                : "transparent",
            boxShadow: `inset 0 0 0 1.5px ${
              isChecked
                ? "color-mix(in srgb, var(--color-fg) 32%, transparent)"
                : hovered && !isDisabled
                  ? "var(--color-border-strong)"
                  : "var(--color-border)"
            }`,
            transition: prefersReducedMotion
              ? "none"
              : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <div className={cn("inline-flex shrink-0", description && "pt-0.5")}>
            {indicator}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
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
          </div>
        </div>
      )
    }

    if (!label && !description) {
      return indicator
    }

    return (
      <div
        onMouseEnter={() => {
          if (!isDisabled) setHovered(true)
        }}
        onMouseLeave={() => {
          setHovered(false)
          setPressed(false)
        }}
        onPointerDown={() => {
          if (!isDisabled) setPressed(true)
        }}
        onPointerUp={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        className={cn(
          "flex",
          description ? "items-start gap-3" : "items-center gap-2.5",
          isDisabled && "cursor-not-allowed opacity-55"
        )}
      >
        <div className={cn("inline-flex shrink-0", description && "pt-0.5")}>
          {indicator}
        </div>
        <label
          htmlFor={itemId}
          className={cn(
            "flex flex-col gap-0.5 select-none",
            isDisabled ? "cursor-not-allowed" : "cursor-pointer"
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
RadioGroupItem.displayName = "RadioGroupItem"
