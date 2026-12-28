import { useId, useState, type ComponentPropsWithRef } from "react"
import { motion, useReducedMotion } from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export interface RatingProps extends Omit<ComponentPropsWithRef<"fieldset">, "defaultValue"> {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  size?: "sm" | "md" | "lg"
}

export function Rating({
  value,
  defaultValue = 0,
  onValueChange,
  size = "md",
  name,
  disabled,
  className,
  "aria-label": label = "Rating",
  ...props
}: RatingProps) {
  const reduced = useReducedMotion()
  const id = useId()
  const [selection, setSelection] = useState(defaultValue)
  const [hover, setHover] = useState<number | null>(null)
  const selected = value ?? selection
  const displayed = disabled ? selected : hover ?? selected

  return (
    <fieldset
      {...props}
      aria-label={label}
      disabled={disabled}
      className={cn("inline-flex min-w-0 disabled:opacity-50", className)}
    >
      {[1, 2, 3, 4, 5].map((score) => (
        <motion.label
          whileTap={disabled || reduced ? undefined : { scale: 0.78 }}
          transition={springs.overshoot}
          key={score}
          className="flex size-11 cursor-pointer items-center justify-center has-disabled:cursor-not-allowed"
          onPointerEnter={(event) => {
            if (!disabled && event.pointerType === "mouse") setHover(score)
          }}
          onPointerLeave={() => setHover(null)}
        >
          <input
            type="radio"
            name={name ?? id}
            value={score}
            checked={score === selected}
            aria-label={score === 1 ? "1 star" : `${score} stars`}
            className="peer sr-only"
            onChange={() => {
              setHover(null)
              if (value === undefined) setSelection(score)
              onValueChange?.(score)
            }}
          />
          <motion.span
            initial={false}
            animate={reduced || disabled ? { scale: 1, y: 0, rotate: 0 } : {
              scale: hover === score ? 1.2 : 1,
              y: hover === score ? -3 : 0,
              rotate: hover === score ? -9 : 0,
            }}
            transition={reduced ? { duration: 0 } : springs.overshoot}
            className="rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-(--color-accent)"
          >
            <motion.span
              initial={false}
              className="block"
              animate={!reduced && !disabled && selected === score
                ? { scale: [0.85, 1.35, 0.94, 1.04, 1], y: [0, -6, 1, -1, 0] }
                : { scale: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.4, ease: "easeOut" }}
            >
              <Star
                aria-hidden="true"
                strokeWidth={1.6}
                className={cn(
                  "transition-[color,fill] duration-150 motion-reduce:transition-none",
                  { sm: "size-5", md: "size-7", lg: "size-8" }[size],
                  score <= displayed ? "fill-current text-(--color-fg)" : "fill-transparent text-(--color-muted)",
                )}
              />
            </motion.span>
          </motion.span>
        </motion.label>
      ))}
    </fieldset>
  )
}
