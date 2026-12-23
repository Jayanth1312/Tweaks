import { useEffect, useRef, useState, type ReactNode } from "react"
import { Check, LoaderCircle } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { springs } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

export interface ButtonGroupItem {
  id: string
  label: string
  icon?: ReactNode
  iconOnly?: boolean
  doneLabel?: string
  tone?: "neutral" | "danger"
  disabled?: boolean
  onSelect?: () => void | boolean | Promise<void | boolean>
}

export interface ButtonGroupProps {
  label: string
  items: readonly ButtonGroupItem[]
  expanding?: boolean
  size?: "sm" | "md"
  defaultExpanded?: string | null
  confirmDuration?: number
  onAction?: (id: string) => void
}

export function ButtonGroup({
  label,
  items,
  expanding = false,
  defaultExpanded,
  size = "md",
  confirmDuration = 1400,
  onAction,
}: ButtonGroupProps) {
  const reduced = useReducedMotion()
  const [hover, setHover] = useState<string>()
  const [focus, setFocus] = useState<string>()
  const [touch, setTouch] = useState<string>()
  const [done, setDone] = useState<string>()
  const [busy, setBusy] = useState<string>()
  const reveal = useRef(false)
  const pointer = useRef<number | undefined>(undefined)
  const root = useRef<HTMLDivElement>(null)
  const initial =
    items.find((item) => item.id === defaultExpanded) ??
    items.find((item) => !item.disabled) ??
    items[0]
  const active =
    [hover, touch, focus, busy, done].find((id) => items.some((item) => item.id === id)) ??
    initial?.id
  const tabStop = items.some((item) => item.id === focus) ? focus : initial?.id

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(undefined), confirmDuration)
    return () => clearTimeout(timer)
  }, [done, confirmDuration])

  useEffect(() => {
    if (!touch) return
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setTouch(undefined)
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [touch])

  async function run(item: ButtonGroupItem) {
    if (busy || item.disabled || done === item.id) return
    setTouch(undefined)
    setDone(undefined)
    try {
      onAction?.(item.id)
      const selection = item.onSelect?.()
      if (selection && typeof selection !== "boolean") setBusy(item.id)
      const result = await selection
      if (result !== false && item.doneLabel) setDone(item.id)
    } catch {
      // A rejected action skips the confirmation.
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <div
      ref={root}
      role="toolbar"
      aria-label={label}
      className={cn(
        "isolate inline-flex max-w-full items-stretch",
        expanding
          ? [
              "squircle-corners rounded-(--group-radius) border border-(--color-border-strong) bg-(--color-panel) shadow-xs",
              "gap-(--group-padding) p-(--group-padding) [--group-padding:0.25rem]",
              size === "sm" ? "[--group-radius:14px]" : "[--group-radius:16px]",
            ]
          : "[&>button+button]:-ms-px",
      )}
      onPointerLeave={() => {
        pointer.current = undefined
        setHover(undefined)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(undefined)
      }}
      onKeyDown={(event) => {
        reveal.current = false
        const buttons = Array.from(event.currentTarget.querySelectorAll("button"))
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
        const targets: Record<string, number> = {
          ArrowRight: (index + 1) % buttons.length,
          ArrowLeft: (index + buttons.length - 1) % buttons.length,
          Home: 0,
          End: buttons.length - 1,
        }
        const target = buttons[targets[event.key]]
        if (target) {
          event.preventDefault()
          setHover(undefined)
          setTouch(undefined)
          target.focus()
        }
      }}
    >
      {items.map((item) => {
        const expanded = expanding && active === item.id
        const confirmed = done === item.id
        const show = expanding ? expanded || !item.icon : !item.iconOnly
        return (
          <Button
            key={item.id}
            variant="ghost"
            size={size}
            hoverSound={false}
            containedPress
            aria-label={item.label}
            aria-disabled={item.disabled || !!busy}
            aria-busy={busy === item.id}
            tabIndex={item.id === tabStop ? 0 : -1}
            onPointerMove={(event) => {
              if (
                !expanding ||
                event.pointerType !== "mouse" ||
                pointer.current === event.clientX
              )
                return
              pointer.current = event.clientX
              const rect = event.currentTarget.getBoundingClientRect()
              if (hover && (event.clientX < rect.left + 4 || event.clientX > rect.right - 4))
                return
              setHover(item.id)
              setTouch(undefined)
            }}
            onPointerDown={(event) => {
              if (item.disabled || busy) {
                event.preventDefault()
                return
              }
              reveal.current = expanding && event.pointerType === "touch" && !expanded
              setFocus(undefined)
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) setFocus(item.id)
            }}
            onClick={() => {
              if (item.disabled || busy) return
              if (reveal.current) {
                reveal.current = false
                setTouch(item.id)
              } else void run(item)
            }}
            className={cn(
              "relative shrink-0 origin-bottom cursor-pointer gap-0 focus-visible:z-20 focus-visible:ring-offset-0 pointer-coarse:min-h-11",
              size === "sm" ? "h-8 px-2" : "h-10 px-3",
              expanding
                ? "rounded-[calc(var(--group-radius)-var(--group-padding)-1px)]"
                : [
                    "rounded-none border border-(--color-border-strong) bg-(--color-panel)",
                    "first-of-type:rounded-s-[11px] last-of-type:rounded-e-[11px]",
                    "hover:z-10 active:z-10 hover:bg-[color-mix(in_srgb,var(--color-panel),var(--color-fg)_8%)]",
                  ],
              expanded && "bg-(--color-fg)/8",
              item.tone === "danger" && (expanded || !expanding) && "text-(--color-error)",
            )}
          >
            {item.icon && (
              <span aria-hidden className="grid size-4 place-items-center [&>svg]:size-4">
                {busy === item.id ? (
                  <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                ) : confirmed ? (
                  <Check />
                ) : (
                  item.icon
                )}
              </span>
            )}
            <motion.span
              aria-hidden
              initial={false}
              animate={{ width: show ? "auto" : 0, opacity: show ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : springs.fast}
              className="overflow-hidden"
            >
              <span className={`grid whitespace-nowrap ${item.icon ? "pl-1.5" : ""}`}>
                <span
                  className={
                    confirmed ? "invisible col-start-1 row-start-1" : "col-start-1 row-start-1"
                  }
                >
                  {item.label}
                </span>
                {item.doneLabel && (
                  <span
                    className={
                      confirmed
                        ? "col-start-1 row-start-1"
                        : "invisible col-start-1 row-start-1"
                    }
                  >
                    {item.doneLabel}
                  </span>
                )}
              </span>
            </motion.span>
          </Button>
        )
      })}
      <span className="sr-only" role="status">
        {items.find((item) => item.id === done)?.doneLabel}
      </span>
    </div>
  )
}

export function ExpandingButtonGroup(props: Omit<ButtonGroupProps, "expanding">) {
  return <ButtonGroup {...props} expanding />
}
