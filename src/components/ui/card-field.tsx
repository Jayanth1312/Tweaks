import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react"
import { Check, CreditCard, Lock } from "lucide-react"
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { BOUNCE_CSS, springs } from "@/lib/motion-tokens"
import { playClickSound, playTickSound, playToastSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const NOT_DIGIT = /\D/g
const TEST_CARD = "4242424242424242"

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown"

interface BrandSpec {
  brand: CardBrand
  match: RegExp
  groups: number[]
  cvc: number
}

const BRANDS: BrandSpec[] = [
  { brand: "amex", match: /^3[47]/, groups: [4, 6, 5], cvc: 4 },
  { brand: "visa", match: /^4/, groups: [4, 4, 4, 4], cvc: 3 },
  {
    brand: "mastercard",
    match: /^(5[1-5]|2[2-7])/,
    groups: [4, 4, 4, 4],
    cvc: 3,
  },
  {
    brand: "discover",
    match: /^(6011|65|64[4-9])/,
    groups: [4, 4, 4, 4],
    cvc: 3,
  },
]

const UNKNOWN: BrandSpec = {
  brand: "unknown",
  match: /^/,
  groups: [4, 4, 4, 4],
  cvc: 3,
}

const BRAND_NAMES: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  unknown: "Card",
}

export interface CardDetails {
  brand: CardBrand
  last4: string
  /** Formatted as MM/YY */
  expiry: string
}

export interface CardFieldProps {
  /** Amount charged by the pay CTA. */
  amount?: number
  /** Currency symbol prefix. */
  currency?: string
  /** Async or sync payment handler. Rejecting keeps the card values intact. */
  onPay?: (card: CardDetails) => Promise<void> | void
  /** Called whenever the card number, detected brand, or expiry changes. */
  onCardChange?: (card: {
    brand: CardBrand
    number: string
    expiry: string
  }) => void
  /** Optional content rendered between the card input and the pay CTA. */
  beforeSubmit?: React.ReactNode
  /** Shows a "Use test card" button that auto-types a valid test card. */
  testMode?: boolean
  /** Enables subtle tactile Web Audio feedback. */
  sound?: boolean
  className?: string
}

const specFor = (digits: string) =>
  BRANDS.find((spec) => spec.match.test(digits)) ?? UNKNOWN

const lengthOf = (spec: BrandSpec) =>
  spec.groups.reduce((sum, size) => sum + size, 0)

function groupsOf(digits: string, spec: BrandSpec) {
  const out: string[] = []
  let offset = 0
  for (const size of spec.groups) {
    if (offset >= digits.length) break
    out.push(digits.slice(offset, offset + size))
    offset += size
  }
  return out
}

function luhn(digits: string) {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

function formatExpiry(digits: string) {
  let d = digits
  if (d.length === 1 && Number(d) > 1) {
    d = `0${d}`
  }
  if (d.length <= 2) {
    return d.length === 2 ? `${d} / ` : d
  }
  return `${d.slice(0, 2)} / ${d.slice(2, 4)}`
}

function expiryProblem(digits: string) {
  if (digits.length < 4) return null
  const month = Number(digits.slice(0, 2))
  const year = 2000 + Number(digits.slice(2, 4))
  if (month < 1 || month > 12) {
    return "That month doesn't exist"
  }
  const now = new Date()
  const thisMonth = now.getFullYear() * 12 + now.getMonth()
  if (year * 12 + month - 1 < thisMonth) {
    return "This card has expired"
  }
  return null
}

function BrandMark({ brand, back }: { brand: CardBrand; back: boolean }) {
  if (back) {
    return brand === "amex" ? (
      <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
        <rect
          className="fill-(--color-surface-2) stroke-(--color-border-strong)"
          height="19"
          rx="4"
          width="31"
          x="0.5"
          y="0.5"
        />
        <rect
          className="fill-(--color-muted)/45"
          height="2"
          rx="1"
          width="12"
          x="4"
          y="12"
        />
        <rect
          className="fill-(--color-accent)"
          height="5"
          rx="1.5"
          width="9"
          x="19"
          y="4"
        />
      </svg>
    ) : (
      <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
        <rect
          className="fill-(--color-surface-2) stroke-(--color-border-strong)"
          height="19"
          rx="4"
          width="31"
          x="0.5"
          y="0.5"
        />
        <rect
          className="fill-(--color-fg)/55"
          height="4"
          width="31"
          x="0.5"
          y="3"
        />
        <rect
          className="fill-(--color-bg)"
          height="4"
          rx="1"
          width="16"
          x="4"
          y="10"
        />
        <rect
          className="fill-(--color-accent)"
          height="5"
          rx="1.5"
          width="7"
          x="21"
          y="9.5"
        />
      </svg>
    )
  }

  switch (brand) {
    case "visa":
      return (
        <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
          <rect
            className="fill-white stroke-(--color-border)"
            height="19"
            rx="4"
            width="31"
            x="0.5"
            y="0.5"
          />
          <text
            fill="#1a1f71"
            fontFamily="var(--font-sans), sans-serif"
            fontSize="8.5"
            fontStyle="italic"
            fontWeight="800"
            textAnchor="middle"
            x="16"
            y="13.2"
          >
            VISA
          </text>
        </svg>
      )
    case "mastercard":
      return (
        <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
          <rect
            className="fill-(--color-surface-2) stroke-(--color-border)"
            height="19"
            rx="4"
            width="31"
            x="0.5"
            y="0.5"
          />
          <circle cx="13" cy="10" fill="#eb001b" r="5" />
          <circle cx="19" cy="10" fill="#f79e1b" r="5" />
          <path
            d="M16 6a5 5 0 0 1 0 8a5 5 0 0 1 0-8z"
            fill="#ff5f00"
          />
        </svg>
      )
    case "amex":
      return (
        <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
          <rect fill="#1f72cd" height="20" rx="4" width="32" />
          <text
            fill="white"
            fontFamily="var(--font-sans), sans-serif"
            fontSize="7.2"
            fontWeight="800"
            letterSpacing="0.2"
            textAnchor="middle"
            x="16"
            y="12.6"
          >
            AMEX
          </text>
        </svg>
      )
    case "discover":
      return (
        <svg aria-hidden="true" className="h-5 w-8" viewBox="0 0 32 20">
          <rect
            className="fill-white stroke-(--color-border)"
            height="19"
            rx="4"
            width="31"
            x="0.5"
            y="0.5"
          />
          <circle cx="23.5" cy="10" fill="#f58220" r="3.5" />
          <text
            fill="#18181b"
            fontFamily="var(--font-sans), sans-serif"
            fontSize="5.4"
            fontWeight="800"
            x="4"
            y="12"
          >
            DISC
          </text>
        </svg>
      )
    default:
      return (
        <CreditCard
          aria-hidden="true"
          className="h-5 w-7 text-(--color-muted)"
          strokeWidth={1.5}
        />
      )
  }
}

function BrandSlot({
  brand,
  back,
  reduceMotion,
}: {
  brand: CardBrand
  back: boolean
  reduceMotion: boolean
}) {
  return (
    <span className="relative flex h-5 w-8 shrink-0 items-center justify-center">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={back ? `back-${brand}` : brand}
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 6, scale: 0.84, filter: "blur(2px)" }
          }
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -6, scale: 0.84, filter: "blur(2px)" }
          }
          transition={reduceMotion ? { duration: 0 } : springs.overshoot}
          className="absolute inset-0 flex items-center justify-center"
        >
          <BrandMark back={back} brand={brand} />
        </motion.span>
      </AnimatePresence>
      <span aria-live="polite" className="sr-only">
        {brand === "unknown" ? "" : BRAND_NAMES[brand]}
      </span>
    </span>
  )
}

function playSteps(
  steps: (() => void)[],
  timer: RefObject<ReturnType<typeof setTimeout> | undefined>,
  pauseAfter: number,
  onTick?: () => void
) {
  const run = (i: number) => {
    if (i >= steps.length) return
    steps[i]()
    onTick?.()
    timer.current = setTimeout(() => run(i + 1), i === pauseAfter ? 280 : 42)
  }
  run(0)
}

function nextExpiry(previous: string, raw: string, inputType: string) {
  let digits = raw.replace(NOT_DIGIT, "").slice(0, 4)
  if (
    inputType === "deleteContentBackward" &&
    previous.length === 2 &&
    digits.length === 2
  ) {
    digits = digits.slice(0, 1)
  }
  if (digits.length === 1 && Number(digits) > 1) {
    digits = `0${digits}`
  }
  return digits
}

function stepsBack(event: KeyboardEvent<HTMLInputElement>, value: string) {
  const input = event.currentTarget
  const atStart = input.selectionStart === 0 && input.selectionEnd === 0
  return (
    (event.key === "Backspace" && value.length === 0) ||
    (event.key === "ArrowLeft" && atStart)
  )
}

function ghostsFor(spec: BrandSpec, typedLength: number) {
  let typed = typedLength
  return spec.groups.map((size) => {
    const used = Math.min(size, typed)
    typed -= used
    return "0".repeat(size - used)
  })
}

function NumberMirror({
  spec,
  groups,
  typedLength,
  collapsed,
  hideGhost,
  shift,
  reduceMotion,
  groupRefs,
}: {
  spec: BrandSpec
  groups: string[]
  typedLength: number
  collapsed: boolean
  hideGhost: boolean
  shift: number
  reduceMotion: boolean
  groupRefs: RefObject<(HTMLSpanElement | null)[]>
}) {
  const ghost = ghostsFor(spec, typedLength)
  const slide = reduceMotion ? { duration: 0 } : springs.bouncy
  const fade = { duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }

  return (
    <motion.div
      animate={{ transform: `translateX(${-shift}px)` }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-base sm:text-[15px] tracking-wide whitespace-pre text-(--color-fg) tabular-nums"
      initial={false}
      transition={slide}
    >
      {spec.groups.map((size, i) => {
        const typed = groups[i] ?? ""
        const isLast = i === spec.groups.length - 1
        return (
          <motion.span
            key={`${spec.brand}-${size}-${i}`}
            ref={(el) => {
              groupRefs.current[i] = el
            }}
            animate={{ opacity: collapsed && !isLast ? 0 : 1 }}
            initial={false}
            transition={fade}
          >
            {typed}
            <span
              className={cn(
                "text-(--color-subtle)/50 transition-opacity duration-150",
                hideGhost && "opacity-0"
              )}
            >
              {ghost[i]}
            </span>
            {isLast ? "" : " "}
          </motion.span>
        )
      })}
    </motion.div>
  )
}

function Hint({
  id,
  error,
  onCvc,
  spec,
  reduceMotion,
}: {
  id: string
  error: string | null
  onCvc: boolean
  spec: BrandSpec
  reduceMotion: boolean
}) {
  let key = "secure"
  let body: ReactNode = (
    <>
      <Lock aria-hidden="true" className="size-3 shrink-0 -translate-y-[0.5px]" />
      <span>Encrypted end to end</span>
    </>
  )
  if (error) {
    key = error
    body = error
  } else if (onCvc) {
    key = "cvc"
    body = `${spec.cvc} digits, ${spec.brand === "amex" ? "on the front" : "on the back"} of your card`
  }

  return (
    <div className="relative mt-2.5 flex h-4 items-center text-xs" id={id}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.p
          key={key}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={reduceMotion ? { duration: 0 } : springs.fast}
          className={cn(
            "flex items-center gap-1.5 leading-none",
            error ? "text-(--color-error)" : "text-(--color-muted)"
          )}
        >
          {body}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export function CardField({
  amount = 48,
  currency = "$",
  onPay,
  onCardChange,
  beforeSubmit,
  testMode = true,
  sound = true,
  className,
}: CardFieldProps) {
  const [number, setNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [editingNumber, setEditingNumber] = useState(true)
  const [focus, setFocus] = useState<"number" | "expiry" | "cvc" | null>(null)
  const [numberError, setNumberError] = useState(false)
  const [rowPressed, setRowPressed] = useState(false)
  const [status, setStatus] = useState<"idle" | "paying" | "paid">("idle")
  const reduceMotion = useReducedMotion() ?? false
  const shakeX = useMotionValue(0)

  const numberRef = useRef<HTMLInputElement>(null)
  const expiryRef = useRef<HTMLInputElement>(null)
  const cvcRef = useRef<HTMLInputElement>(null)
  const groupRefs = useRef<(HTMLSpanElement | null)[]>([])
  const caretRef = useRef<number | null>(null)
  const fillTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const onCardChangeRef = useRef(onCardChange)
  useEffect(() => {
    onCardChangeRef.current = onCardChange
  }, [onCardChange])
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [shift, setShift] = useState(0)
  const id = useId()
  const numberId = `${id}-number`
  const hintId = `${id}-hint`

  const spec = specFor(number)
  const full = lengthOf(spec)
  const numberDone = number.length === full && luhn(number)
  const collapsed = numberDone && !editingNumber
  const groups = groupsOf(number, spec)

  useEffect(() => {
    const formattedExpiry =
      expiry.length > 2 ? `${expiry.slice(0, 2)}/${expiry.slice(2)}` : expiry
    onCardChangeRef.current?.({
      brand: spec.brand,
      number: groups.join(" "),
      expiry: formattedExpiry,
    })
  }, [number, expiry, spec.brand, groups])
  const expiryError = expiryProblem(expiry)
  const expiryDone = expiry.length === 4 && !expiryError
  const cvcDone = cvc.length === spec.cvc
  const ready = numberDone && expiryDone && cvcDone

  const error = numberError
    ? "That card number doesn't look right"
    : expiryError

  useEffect(
    () => () => {
      clearTimeout(fillTimer.current)
      clearTimeout(resetTimer.current)
    },
    []
  )

  useLayoutEffect(() => {
    const input = numberRef.current
    if (caretRef.current === null || !input) return
    if (document.activeElement !== input) {
      caretRef.current = null
      return
    }
    const want = caretRef.current
    caretRef.current = null
    let seen = 0
    let at = 0
    const value = input.value
    while (at < value.length && seen < want) {
      if (value[at] !== " ") seen += 1
      at += 1
    }
    input.setSelectionRange(at, at)
  })

  useLayoutEffect(() => {
    if (!collapsed) {
      setShift(0)
      return
    }
    const last = groupRefs.current[groups.length - 1]
    setShift(last ? last.offsetLeft : 0)
  }, [collapsed, groups.length])

  const collapse = () => {
    setEditingNumber(false)
    if (sound) playTickSound(0.1, 1.35)
    requestAnimationFrame(() => expiryRef.current?.focus())
  }

  const touch = () => {
    clearTimeout(resetTimer.current)
    setStatus((current) => (current === "paying" ? current : "idle"))
  }

  const writeNumber = (digits: string, caretDigits: number | null) => {
    const nextSpec = specFor(digits)
    const clipped = digits.slice(0, lengthOf(nextSpec))
    caretRef.current = caretDigits
    setNumber(clipped)
    setCvc((current) => current.slice(0, nextSpec.cvc))
    touch()

    const complete = clipped.length === lengthOf(nextSpec)
    const bad = complete && !luhn(clipped)
    setNumberError(bad)
    if (bad) {
      if (sound) playToastSound("error", 0.1)
      if (!reduceMotion) {
        animate(shakeX, [0, -8, 7, -4, 2, 0], {
          duration: 0.36,
          ease: "easeOut",
        })
      }
    } else if (complete && !bad) {
      collapse()
    }
  }

  const onNumber = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    const caret = event.target.selectionStart ?? raw.length
    const before = raw.slice(0, caret).replace(NOT_DIGIT, "").length
    writeNumber(raw.replace(NOT_DIGIT, ""), before)
  }

  const onExpiry = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = nextExpiry(
      expiry,
      event.target.value,
      (event.nativeEvent as InputEvent).inputType
    )
    setExpiry(digits)
    touch()
    if (digits.length === 4 && !expiryProblem(digits)) {
      if (sound) playTickSound(0.08, 1.5)
      cvcRef.current?.focus()
    }
  }

  const onCvc = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(NOT_DIGIT, "").slice(0, spec.cvc)
    setCvc(next)
    touch()
    if (next.length === spec.cvc && sound) {
      playTickSound(0.08, 1.65)
    }
  }

  const editNumber = () => {
    if (sound) playClickSound(0.12, 1.05)
    setEditingNumber(true)
    requestAnimationFrame(() => {
      const input = numberRef.current
      if (input) {
        input.focus()
        input.setSelectionRange(input.value.length, input.value.length)
      }
    })
  }

  const onExpiryKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (stepsBack(event, expiry)) {
      event.preventDefault()
      editNumber()
    }
  }

  const onCvcKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (stepsBack(event, cvc)) {
      event.preventDefault()
      const target = expiryRef.current
      target?.focus()
      target?.setSelectionRange(target.value.length, target.value.length)
    }
    if (event.key === "Enter" && ready) {
      pay()
    }
  }

  const onNumberBlur = () => {
    setFocus(null)
    if (numberDone) setEditingNumber(false)
  }

  const fillTestCard = () => {
    if (sound) playClickSound()
    clearTimeout(fillTimer.current)
    setExpiry("")
    setCvc("")
    setEditingNumber(true)
    numberRef.current?.focus()
    const year = String((new Date().getFullYear() + 3) % 100).padStart(2, "0")
    const steps = [
      ...[...TEST_CARD].map(
        (_, i) => () => writeNumber(TEST_CARD.slice(0, i + 1), i + 1)
      ),
      () => setExpiry("1"),
      () => setExpiry("12"),
      () => setExpiry(`12${year[0]}`),
      () => {
        setExpiry(`12${year}`)
        cvcRef.current?.focus()
      },
      () => setCvc("1"),
      () => setCvc("12"),
      () => setCvc("123"),
    ]
    playSteps(
      steps,
      fillTimer,
      TEST_CARD.length - 1,
      sound ? () => playTickSound(0.05, 1.35) : undefined
    )
  }

  const pay = async () => {
    if (!ready || status !== "idle") return
    if (sound) playClickSound()
    setStatus("paying")
    const details: CardDetails = {
      brand: spec.brand,
      last4: number.slice(-4),
      expiry: `${expiry.slice(0, 2)}/${expiry.slice(2)}`,
    }
    try {
      await (onPay?.(details) ??
        new Promise((resolve) => setTimeout(resolve, 1000)))
    } catch {
      if (sound) playToastSound("error")
      setStatus("idle")
      return
    }
    setStatus("paid")
    if (sound) playToastSound("success")
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => {
      setNumber("")
      setExpiry("")
      setCvc("")
      setEditingNumber(true)
      setStatus("idle")
    }, 2400)
  }

  const money = `${currency}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
  })}`

  const ringColor = error
    ? "var(--color-error)"
    : focus !== null
      ? "color-mix(in srgb, var(--color-fg) 42%, transparent)"
      : "var(--color-border-strong)"

  return (
    <div
      data-slot="card-field"
      className={cn(
        "squircle-corners w-full max-w-sm rounded-[24px] border-[0.5px] border-(--color-border) bg-(--color-showcase-card) p-4 sm:p-5",
        "shadow-[0_2px_12px_rgb(0_0_0/0.04)] dark:shadow-[0_14px_34px_-10px_rgb(0_0_0/0.55)]",
        className
      )}
    >
      <div className="flex items-baseline justify-between">
        <label
          className="text-sm font-medium text-(--color-fg) select-none"
          htmlFor={numberId}
        >
          Card
        </label>
        {testMode && (
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            transition={springs.press}
            onClick={fillTestCard}
            className="hit-area-44 cursor-pointer touch-manipulation rounded-md text-xs text-(--color-muted) underline decoration-(--color-border-strong) underline-offset-4 outline-none transition-colors duration-150 hover:text-(--color-fg) focus-visible:ring-2 focus-visible:ring-(--color-accent)"
          >
            Use test card
          </motion.button>
        )}
      </div>

      <motion.div
        onPointerDown={() => setRowPressed(true)}
        onPointerUp={() => setRowPressed(false)}
        onPointerLeave={() => setRowPressed(false)}
        onPointerCancel={() => setRowPressed(false)}
        className="squircle-corners mt-2.5 flex h-12 items-center gap-2.5 rounded-[14px] bg-(--color-bg) px-3 sm:gap-3 sm:px-3.5"
        style={{
          x: shakeX,
          transform:
            rowPressed && !reduceMotion
              ? "scaleX(1.01) scaleY(0.97)"
              : "scaleX(1) scaleY(1)",
          boxShadow:
            focus !== null
              ? `inset 0 0 0 1.5px ${ringColor}, 0 0 0 3px ${
                  error
                    ? "color-mix(in srgb, var(--color-error) 14%, transparent)"
                    : "color-mix(in srgb, var(--color-fg) 8%, transparent)"
                }`
              : `inset 0 0 0 1.5px ${ringColor}`,
          transition: reduceMotion
            ? "none"
            : `transform ${BOUNCE_CSS}, box-shadow 220ms ease`,
        }}
      >
        <BrandSlot
          back={focus === "cvc"}
          brand={spec.brand}
          reduceMotion={reduceMotion}
        />

        <div className="relative h-full min-w-0 flex-1 overflow-hidden">
          <NumberMirror
            collapsed={collapsed}
            groupRefs={groupRefs}
            groups={groups}
            hideGhost={collapsed || (number.length === 0 && focus !== "number")}
            reduceMotion={reduceMotion}
            shift={shift}
            spec={spec}
            typedLength={number.length}
          />
          {number.length === 0 && focus !== "number" && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-base sm:text-[15px] text-(--color-subtle)">
              Card number
            </span>
          )}
          <input
            aria-describedby={hintId}
            aria-invalid={numberError || undefined}
            autoComplete="cc-number"
            className={cn(
              "absolute inset-0 h-full w-full bg-transparent text-base sm:text-[15px] tracking-wide text-transparent caret-(--color-fg) tabular-nums outline-none",
              collapsed && "pointer-events-none"
            )}
            id={numberId}
            inputMode="numeric"
            onBlur={onNumberBlur}
            onChange={onNumber}
            onFocus={() => {
              setFocus("number")
              setEditingNumber(true)
            }}
            onKeyDown={(event) => {
              if (event.key === "Tab" && !event.shiftKey && numberDone) {
                event.preventDefault()
                collapse()
              }
            }}
            ref={numberRef}
            spellCheck={false}
            tabIndex={collapsed ? -1 : 0}
            value={groups.join(" ")}
          />
          {collapsed && (
            <button
              aria-label={`Edit card number ending ${number.slice(-4)}`}
              className="absolute inset-0 cursor-text touch-manipulation rounded-md outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-inset"
              onClick={editNumber}
              type="button"
            />
          )}
        </div>

        <AnimatePresence initial={false}>
          {collapsed && (
            <motion.div
              key="rest"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 18, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: 12, transition: { duration: 0.12 } }
              }
              transition={reduceMotion ? { duration: 0 } : springs.overshoot}
              className="flex shrink-0 items-center gap-2 sm:gap-2.5"
            >
              <input
                aria-invalid={Boolean(expiryError) || undefined}
                aria-label="Expiry, month and year"
                autoComplete="cc-exp"
                className={cn(
                  "h-10 w-[4.85rem] sm:w-[4.4rem] bg-transparent text-base sm:text-[15px] tabular-nums outline-none placeholder:text-(--color-subtle)",
                  expiryError ? "text-(--color-error)" : "text-(--color-fg)"
                )}
                inputMode="numeric"
                onBlur={() => setFocus(null)}
                onChange={onExpiry}
                onFocus={() => setFocus("expiry")}
                onKeyDown={onExpiryKey}
                placeholder="MM / YY"
                ref={expiryRef}
                value={formatExpiry(expiry)}
              />
              <input
                aria-label="Security code"
                autoComplete="cc-csc"
                className="h-10 w-[2.95rem] sm:w-[2.6rem] bg-transparent text-base sm:text-[15px] text-(--color-fg) tabular-nums outline-none placeholder:text-(--color-subtle)"
                inputMode="numeric"
                onBlur={() => setFocus(null)}
                onChange={onCvc}
                onFocus={() => setFocus("cvc")}
                onKeyDown={onCvcKey}
                placeholder={spec.cvc === 4 ? "CVV" : "CVC"}
                ref={cvcRef}
                value={cvc}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {beforeSubmit && <div className="mt-4">{beforeSubmit}</div>}

      <Hint
        error={error}
        id={hintId}
        onCvc={focus === "cvc"}
        reduceMotion={reduceMotion}
        spec={spec}
      />

      <span aria-live="polite" className="sr-only">
        {status === "paying"
          ? "Processing payment"
          : status === "paid"
            ? `Paid ${money}`
            : ""}
      </span>

      <motion.button
        type="button"
        aria-disabled={!ready}
        whileTap={ready && !reduceMotion ? { scale: 0.96 } : undefined}
        transition={springs.press}
        onClick={pay}
        className={cn(
          "squircle-corners mt-4 flex h-11 w-full touch-manipulation items-center justify-center gap-2 rounded-[14px] text-sm font-medium outline-none",
          "transition-colors duration-200 ease-out focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-showcase-card)",
          status === "paid"
            ? "cursor-default bg-(--color-success) text-white"
            : ready
              ? "cursor-pointer bg-(--color-fg) text-(--color-bg) hover:bg-(--color-fg)/90"
              : "cursor-not-allowed bg-(--color-surface-2) text-(--color-muted)/60"
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={status}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.94 }}
            transition={reduceMotion ? { duration: 0 } : springs.overshoot}
            className="inline-flex items-center gap-2"
          >
            {status === "idle" && `Pay ${money}`}
            {status === "paying" && (
              <>
                <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
                Processing
              </>
            )}
            {status === "paid" && (
              <>
                <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
                Paid {money}
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
