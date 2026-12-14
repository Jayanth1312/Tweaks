import * as React from "react"
import { AlertCircle, CheckCircle2, Eye, EyeOff, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"

const BOUNCE_SPRING = "var(--motion-ease-bounce, cubic-bezier(0.34, 1.7, 0.5, 1))"
const BOUNCE_DUR = "var(--motion-dur-bounce, 460ms)"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

const inputWrapperVariants = cva(
  [
    "squircle-corners relative flex w-full items-center text-(--color-fg)",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45",
    "motion-reduce:!transition-none motion-reduce:!transform-none",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-9 rounded-[10px] px-3 text-base sm:text-xs gap-2",
        md: "h-11 rounded-[12px] px-3.5 text-base sm:text-sm gap-2.5",
        lg: "h-12 rounded-[14px] px-4 text-base gap-3",
      },
      invalid: {
        true: "",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
)

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputWrapperVariants> {
  label?: string
  hint?: string
  error?: string
  leadingIcon?: React.ReactNode
  trailingElement?: React.ReactNode
  clearable?: boolean
  onClear?: () => void
  containerClassName?: string
  inputClassName?: string
  inputOverlay?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      inputClassName,
      inputOverlay,
      size,
      invalid,
      label,
      hint,
      error,
      leadingIcon,
      trailingElement,
      clearable = false,
      onClear,
      id,
      value,
      defaultValue,
      onChange,
      onFocus,
      onBlur,
      disabled,
      ...props
    },
    forwardedRef
  ) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId
    const messageId = `${inputId}-message`
    const prefersReducedMotion = useReducedMotion()
    const [focused, setFocused] = React.useState(false)
    const [hovered, setHovered] = React.useState(false)
    const [pressed, setPressed] = React.useState(false)
    const [clearPressed, setClearPressed] = React.useState(false)
    const [internalValue, setInternalValue] = React.useState(() =>
      defaultValue !== undefined ? String(defaultValue) : ""
    )
    const isControlled = value !== undefined
    const currentValue = isControlled ? String(value) : internalValue
    const hasError = Boolean(error) || Boolean(invalid)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setInternalValue(e.target.value)
      }
      onChange?.(e)
    }

    const handleClear = () => {
      playClickSound()
      if (!isControlled) {
        setInternalValue("")
      }
      onClear?.()
    }

    const ringColor = hasError
      ? "var(--color-error)"
      : focused
        ? "color-mix(in srgb, var(--color-fg) 42%, transparent)"
        : hovered && !disabled
          ? "var(--color-muted)"
          : "var(--color-border-strong)"

    const fillColor = hasError
      ? focused
        ? "color-mix(in srgb, var(--color-error) 7%, transparent)"
        : "color-mix(in srgb, var(--color-error) 3%, transparent)"
      : focused
        ? "color-mix(in srgb, var(--color-fg) 5%, transparent)"
        : hovered && !disabled
          ? "color-mix(in srgb, var(--color-fg) 2%, transparent)"
          : "transparent"

    return (
      <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-(--color-fg) select-none"
          >
            {label}
          </label>
        )}

        <div
          onMouseEnter={() => {
            if (!disabled) setHovered(true)
          }}
          onMouseLeave={() => {
            setHovered(false)
            setPressed(false)
          }}
          onPointerDown={() => {
            if (!disabled) setPressed(true)
          }}
          onPointerUp={() => setPressed(false)}
          onPointerCancel={() => setPressed(false)}
          className={cn(
            inputWrapperVariants({ size, invalid: hasError }),
            className
          )}
          style={{
            transform:
              pressed && !disabled && !prefersReducedMotion
                ? "scaleX(1.012) scaleY(0.96)"
                : "scaleX(1) scaleY(1)",
            background: fillColor,
            boxShadow: focused
              ? `inset 0 0 0 1.5px ${ringColor}, 0 0 0 3px ${
                  hasError
                    ? "color-mix(in srgb, var(--color-error) 14%, transparent)"
                    : "color-mix(in srgb, var(--color-fg) 8%, transparent)"
                }`
              : `inset 0 0 0 1.5px ${ringColor}`,
            transition: prefersReducedMotion
              ? "none"
              : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease`,
          }}
        >
          {leadingIcon && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center transition-colors duration-200 motion-reduce:!transition-none motion-reduce:!transform-none",
                focused ? "text-(--color-fg)" : "text-(--color-muted)"
              )}
              style={{
                transform:
                  focused && !prefersReducedMotion
                    ? "scale(1.1)"
                    : "scale(1)",
                transition: prefersReducedMotion
                  ? "none"
                  : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, color 200ms ease`,
              }}
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          )}

          <div className="relative flex h-full min-w-0 flex-1 items-center">
            <input
              ref={forwardedRef}
              id={inputId}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              onFocus={(e) => {
                setFocused(true)
                onFocus?.(e)
              }}
              onBlur={(e) => {
                setFocused(false)
                setPressed(false)
                onBlur?.(e)
              }}
              disabled={disabled}
              aria-invalid={hasError || undefined}
              aria-describedby={error || hint ? messageId : undefined}
              className={cn(
                "m-0 h-full w-full min-w-0 bg-transparent py-0 leading-normal text-(--color-fg) placeholder:text-(--color-subtle) focus:outline-none disabled:cursor-not-allowed",
                inputClassName
              )}
              {...props}
            />
            {inputOverlay}
          </div>

          <AnimatePresence>
            {clearable && currentValue.length > 0 && !disabled && (
              <motion.button
                type="button"
                initial={prefersReducedMotion ? false : { scale: 0.35, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.45, opacity: 0 }}
                transition={prefersReducedMotion ? { duration: 0 } : springs.overshoot}
                onClick={handleClear}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  setClearPressed(true)
                }}
                onPointerUp={() => setClearPressed(false)}
                onPointerLeave={() => setClearPressed(false)}
                onPointerCancel={() => setClearPressed(false)}
                aria-label="Clear input"
                className="hit-area-44 inline-flex size-5 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_12%,transparent)] hover:text-(--color-fg) focus-visible:outline-2 focus-visible:outline-(--color-accent) motion-reduce:!transition-none motion-reduce:!transform-none"
                style={{
                  transform:
                    clearPressed && !prefersReducedMotion
                      ? "scale(0.8)"
                      : "scale(1)",
                  transition: prefersReducedMotion
                    ? "none"
                    : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 180ms ease, color 180ms ease`,
                }}
              >
                <X className="size-3.5" />
              </motion.button>
            )}
          </AnimatePresence>

          {trailingElement && (
            <span className="inline-flex shrink-0 items-center">
              {trailingElement}
            </span>
          )}
        </div>

        <AnimatePresence initial={false} mode="wait">
          {error ? (
            <motion.p
              key="error"
              id={messageId}
              role="alert"
              initial={
                prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }
              }
              transition={springs.overshoot}
              className="flex items-center gap-1.5 text-xs text-(--color-error)"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </motion.p>
          ) : hint ? (
            <p
              key="hint"
              id={messageId}
              className="text-xs text-(--color-muted)"
            >
              {hint}
            </p>
          ) : null}
        </AnimatePresence>
      </div>
    )
  }
)
Input.displayName = "Input"

export interface PasswordInputProps
  extends Omit<InputProps, "type" | "trailingElement" | "inputOverlay"> {
  defaultVisible?: boolean
  onVisibilityChange?: (visible: boolean) => void
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(
  (
    {
      defaultVisible = false,
      onVisibilityChange,
      disabled,
      ...props
    },
    forwardedRef
  ) => {
    const [visible, setVisible] = React.useState(defaultVisible)
    const [pressed, setPressed] = React.useState(false)
    const [hasToggled, setHasToggled] = React.useState(false)
    const prefersReducedMotion = useReducedMotion()

    const toggleVisibility = () => {
      if (disabled) return
      playClickSound()
      setHasToggled(true)
      setVisible((prev) => {
        const next = !prev
        onVisibilityChange?.(next)
        return next
      })
    }

    return (
      <Input
        ref={forwardedRef}
        type={visible ? "text" : "password"}
        disabled={disabled}
        trailingElement={
          <button
            type="button"
            onClick={toggleVisibility}
            onPointerDown={(e) => {
              e.stopPropagation()
              if (!disabled) setPressed(true)
            }}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onBlur={() => setPressed(false)}
            disabled={disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className={cn(
              "hit-area-44 inline-flex size-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-(--color-accent) disabled:pointer-events-none disabled:opacity-50 motion-reduce:!transition-none motion-reduce:!transform-none",
              visible
                ? "text-(--color-fg)"
                : "text-(--color-muted) hover:text-(--color-fg)"
            )}
            style={{
              transform:
                pressed && !disabled && !prefersReducedMotion
                  ? "scale(0.82)"
                  : "scale(1)",
              background: visible
                ? "color-mix(in srgb, var(--color-fg) 12%, transparent)"
                : "transparent",
              boxShadow: visible
                ? "inset 0 0 0 1.5px color-mix(in srgb, var(--color-fg) 26%, transparent)"
                : "none",
              transition: prefersReducedMotion
                ? "none"
                : `transform ${BOUNCE_DUR} ${BOUNCE_SPRING}, background-color 220ms ease, box-shadow 220ms ease, color 180ms ease`,
            }}
          >
            <motion.span
              key={visible ? "eye-off" : "eye"}
              initial={
                hasToggled && !prefersReducedMotion ? { scale: 0.65 } : false
              }
              animate={{ scale: 1 }}
              transition={
                prefersReducedMotion ? { duration: 0 } : springs.overshoot
              }
              className="inline-flex items-center justify-center"
            >
              {visible ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </motion.span>
          </button>
        }
        {...props}
      />
    )
  }
)
PasswordInput.displayName = "PasswordInput"

export interface EmailInputProps extends Omit<InputProps, "type" | "error"> {
  /** Custom error message shown when the email format is invalid. */
  invalidMessage?: string
  /** Optional external error that overrides client-side validation. */
  error?: string
  /** Show a subtle check icon when the entered email is valid. */
  showValidState?: boolean
  /** Typing pause in ms before showing a client-side invalid email error (default 900). */
  validationDelay?: number
  /** Callback fired with the latest validity state whenever the value changes. */
  onValidChange?: (valid: boolean) => void
}

export const EmailInput = React.forwardRef<HTMLInputElement, EmailInputProps>(
  (
    {
      invalidMessage = "Enter a valid email address (e.g. name@domain.com).",
      error: externalError,
      showValidState = true,
      validationDelay = 900,
      onValidChange,
      value,
      defaultValue,
      onChange,
      onBlur,
      onKeyDown,
      ...props
    },
    forwardedRef
  ) => {
    const [internalValue, setInternalValue] = React.useState(() =>
      defaultValue !== undefined ? String(defaultValue) : ""
    )
    const [showError, setShowError] = React.useState(false)
    const prefersReducedMotion = useReducedMotion()
    const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
    const isControlled = value !== undefined
    const currentValue = isControlled ? String(value) : internalValue
    const trimmed = currentValue.trim()
    const valid = trimmed.length > 0 && isValidEmail(trimmed)

    const clearTimer = React.useCallback(() => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }, [])

    React.useEffect(() => {
      return clearTimer
    }, [clearTimer])

    const clientError = showError && trimmed.length > 0 && !valid ? invalidMessage : undefined
    const resolvedError = externalError ?? clientError

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value
      const nextTrimmed = next.trim()
      const nextValid = nextTrimmed.length > 0 && isValidEmail(nextTrimmed)

      if (!isControlled) {
        setInternalValue(next)
      }
      onValidChange?.(nextValid)

      clearTimer()
      if (nextTrimmed.length === 0 || nextValid) {
        setShowError(false)
      } else {
        setShowError(false)
        timerRef.current = setTimeout(() => {
          setShowError(true)
        }, validationDelay)
      }

      onChange?.(e)
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      clearTimer()
      if (trimmed.length > 0 && !valid) {
        setShowError(true)
      }
      onBlur?.(e)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        clearTimer()
        if (trimmed.length > 0 && !valid) {
          setShowError(true)
        }
      }
      onKeyDown?.(e)
    }

    return (
      <Input
        ref={forwardedRef}
        type="email"
        inputMode="email"
        autoComplete="email"
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        error={resolvedError}
        trailingElement={
          showValidState && valid && !resolvedError ? (
            <motion.span
              initial={prefersReducedMotion ? false : { scale: 0.35, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={
                prefersReducedMotion ? { duration: 0 } : springs.overshoot
              }
              className="inline-flex items-center justify-center"
            >
              <CheckCircle2
                className="size-4 text-(--color-success)"
                aria-label="Valid email"
              />
            </motion.span>
          ) : undefined
        }
        {...props}
      />
    )
  }
)
EmailInput.displayName = "EmailInput"
