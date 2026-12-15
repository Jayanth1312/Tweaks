import * as React from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type CreditCardVendor =
  | "visa"
  | "mastercard"
  | "amex"
  | "discover"
  | "unknown"

export interface CreditCardProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    "onAnimationStart" | "onDrag" | "onDragEnd" | "onDragStart"
  > {
  /** Card network badge rendered at the bottom-right corner. */
  vendor?: CreditCardVendor
  /** Issuer or brand title shown at the top-left corner. */
  issuer?: string
  /** Cardholder name shown above the card number. */
  holderName?: React.ReactNode
  /** Formatted expiration date (MM/YY). */
  expiry?: React.ReactNode
  /** Card number string or nodes (masked or formatted). */
  cardNumber?: React.ReactNode
  /** Maximum 3D tilt angle in degrees along X and Y axes. */
  maxTilt?: number
  /**
   * Extra distance in pixels around the card bounds where cursor movement
   * still tilts the card smoothly. Set to 0 to track only while over the card.
   */
  proximity?: number
  /** Optional external container ref used as the cursor-tracking zone. */
  trackingRef?: React.RefObject<HTMLElement | null>
  /** Show contactless NFC wave icon at the top-right corner. */
  contactless?: boolean
  /** Enable hover tilt/zoom and press interactions. */
  interactive?: boolean
  /** Enable subtle hover and tap sound cues. */
  sound?: boolean
}

const TILT_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 20,
  mass: 0.8,
} as const

const GLARE_SPRING = {
  type: "spring",
  stiffness: 240,
  damping: 24,
  mass: 0.8,
} as const

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function ContactlessIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5.5 9.5a5.5 5.5 0 0 1 0 5" />
      <path d="M9 7.4a8.7 8.7 0 0 1 0 9.2" />
      <path d="M12.5 5.4a12 12 0 0 1 0 13.2" />
      <path d="M16 3.5a15.3 15.3 0 0 1 0 17" />
    </svg>
  )
}

function VendorBadge({ vendor }: { vendor: CreditCardVendor }) {
  if (vendor === "mastercard") {
    return (
      <svg
        viewBox="0 0 36 22"
        className="h-5 w-8"
        aria-label="Mastercard"
        role="img"
      >
        <circle cx="13.5" cy="11" r="7" fill="#EB001B" />
        <circle cx="22.5" cy="11" r="7" fill="#F79E1B" fillOpacity="0.9" />
      </svg>
    )
  }

  if (vendor === "amex") {
    return (
      <svg
        viewBox="0 0 48 16"
        className="h-3.5 w-10 fill-white"
        aria-label="American Express"
        role="img"
      >
        <text
          x="24"
          y="12"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          letterSpacing="0.8"
          fontFamily="var(--font-sans)"
        >
          AMEX
        </text>
      </svg>
    )
  }

  if (vendor === "discover") {
    return (
      <svg
        viewBox="0 0 56 16"
        className="h-3.5 w-11"
        aria-label="Discover"
        role="img"
      >
        <text
          x="22"
          y="11.5"
          textAnchor="middle"
          fill="white"
          fontSize="8"
          fontWeight="700"
          letterSpacing="0.5"
          fontFamily="var(--font-sans)"
        >
          DISC
        </text>
        <circle cx="38.5" cy="8" r="3.6" fill="#F97316" />
        <text
          x="48"
          y="11.5"
          textAnchor="middle"
          fill="white"
          fontSize="8"
          fontWeight="700"
          letterSpacing="0.5"
          fontFamily="var(--font-sans)"
        >
          ER
        </text>
      </svg>
    )
  }

  if (vendor === "unknown") {
    return (
      <span
        className="flex items-center gap-1"
        aria-label="Card network pending"
      >
        <span className="size-1 rounded-full bg-white/55" />
        <span className="size-1 rounded-full bg-white/55" />
        <span className="size-1 rounded-full bg-white/55" />
      </span>
    )
  }

  // Default: official Visa Inc. wordmark SVG
  return (
    <svg
      viewBox="0 7.8 24 8.4"
      className="h-3.5 w-10 fill-white"
      aria-label="Visa"
      role="img"
    >
      <path d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" />
    </svg>
  )
}

export const CreditCard = React.forwardRef<HTMLDivElement, CreditCardProps>(
  (
    {
      vendor = "visa",
      issuer = "Untitled.",
      holderName = "John Doe",
      expiry = "06/28",
      cardNumber = "1234 1234 1234 1234",
      maxTilt = 14,
      proximity = 140,
      trackingRef,
      contactless = true,
      interactive = true,
      sound = true,
      className,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const cardRef = React.useRef<HTMLDivElement | null>(null)
    const wasOverCardRef = React.useRef(false)
    const isPressedRef = React.useRef(false)
    const prefersReducedMotion = useReducedMotion() ?? false

    const rawX = useMotionValue(0)
    const rawY = useMotionValue(0)
    const rawScale = useMotionValue(1)
    const rawGlareX = useMotionValue(72)
    const rawGlareY = useMotionValue(20)
    const rawGlareOpacity = useMotionValue(0)

    const smoothX = useSpring(rawX, TILT_SPRING)
    const smoothY = useSpring(rawY, TILT_SPRING)
    const smoothScale = useSpring(rawScale, springs.overshoot)
    const smoothGlareX = useSpring(rawGlareX, GLARE_SPRING)
    const smoothGlareY = useSpring(rawGlareY, GLARE_SPRING)
    const smoothGlareOpacity = useSpring(rawGlareOpacity, GLARE_SPRING)

    const rotateY = useTransform(
      smoothX,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [-maxTilt, maxTilt]
    )
    const rotateX = useTransform(
      smoothY,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [maxTilt, -maxTilt]
    )
    const translateX = useTransform(
      smoothX,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [-6, 6]
    )
    const translateY = useTransform(
      smoothY,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [-5, 5]
    )
    const contentX = useTransform(
      smoothX,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [-3, 3]
    )
    const contentY = useTransform(
      smoothY,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [-2.5, 2.5]
    )

    const shadowX = useTransform(
      smoothX,
      [-1, 1],
      prefersReducedMotion ? [0, 0] : [16, -16]
    )
    const shadowY = useTransform(
      smoothY,
      [-1, 1],
      prefersReducedMotion ? [18, 18] : [26, 10]
    )
    const boxShadow = useMotionTemplate`0 1px 0 rgba(255, 255, 255, 0.22) inset, 0 0 0 1px rgba(255, 255, 255, 0.16) inset, ${shadowX}px ${shadowY}px 38px -12px rgba(127, 29, 29, 0.52), 0 10px 22px -10px rgba(0, 0, 0, 0.35)`

    const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.07) 42%, transparent 72%)`

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        cardRef.current = node
        if (typeof forwardedRef === "function") forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef]
    )

    const resetPose = React.useCallback(() => {
      wasOverCardRef.current = false
      isPressedRef.current = false
      rawX.set(0)
      rawY.set(0)
      rawScale.set(1)
      rawGlareOpacity.set(0)
    }, [rawGlareOpacity, rawScale, rawX, rawY])

    React.useEffect(() => {
      if (prefersReducedMotion || !interactive) {
        resetPose()
        return
      }

      const handlePointerMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return
        const el = cardRef.current
        if (!el) return

        const rect = el.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return

        const zone = trackingRef?.current?.getBoundingClientRect()
        const left = zone ? zone.left : rect.left - proximity
        const right = zone ? zone.right : rect.right + proximity
        const top = zone ? zone.top : rect.top - proximity
        const bottom = zone ? zone.bottom : rect.bottom + proximity

        const insideZone =
          e.clientX >= left &&
          e.clientX <= right &&
          e.clientY >= top &&
          e.clientY <= bottom

        if (!insideZone) {
          if (
            wasOverCardRef.current ||
            rawX.get() !== 0 ||
            rawY.get() !== 0 ||
            rawScale.get() !== 1
          ) {
            resetPose()
          }
          return
        }

        const isOverCard =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom

        if (isOverCard && !wasOverCardRef.current && sound) {
          playHoverSound(0.08, 1.15)
        }
        wasOverCardRef.current = isOverCard

        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const halfW = rect.width / 2 + (zone ? zone.width * 0.25 : proximity * 0.55)
        const halfH = rect.height / 2 + (zone ? zone.height * 0.25 : proximity * 0.55)

        const nx = clamp((e.clientX - cx) / halfW, -1, 1)
        const ny = clamp((e.clientY - cy) / halfH, -1, 1)

        rawX.set(nx)
        rawY.set(ny)

        const gx = clamp(((e.clientX - rect.left) / rect.width) * 100, -15, 115)
        const gy = clamp(((e.clientY - rect.top) / rect.height) * 100, -15, 115)
        rawGlareX.set(gx)
        rawGlareY.set(gy)
        rawGlareOpacity.set(isOverCard ? 1 : 0.65)

        if (!isPressedRef.current) {
          rawScale.set(isOverCard ? 1.028 : 1.012)
        }
      }

      const handleBlurOrLeave = () => {
        resetPose()
      }

      window.addEventListener("pointermove", handlePointerMove, { passive: true })
      window.addEventListener("blur", handleBlurOrLeave)
      document.addEventListener("mouseleave", handleBlurOrLeave)

      return () => {
        window.removeEventListener("pointermove", handlePointerMove)
        window.removeEventListener("blur", handleBlurOrLeave)
        document.removeEventListener("mouseleave", handleBlurOrLeave)
      }
    }, [
      interactive,
      prefersReducedMotion,
      proximity,
      rawGlareOpacity,
      rawGlareX,
      rawGlareY,
      rawScale,
      rawX,
      rawY,
      resetPose,
      sound,
      trackingRef,
    ])

    return (
      <div
        className={cn(
          "relative w-full max-w-[336px] select-none [perspective:950px]",
          className
        )}
      >
        <motion.div
          ref={setRefs}
          role="region"
          aria-label={`${issuer} ${vendor} credit card`}
          tabIndex={interactive ? 0 : -1}
          onClick={(e) => {
            if (interactive && sound) playClickSound()
            onClick?.(e)
          }}
          onPointerDown={(e) => {
            if (interactive && !prefersReducedMotion) {
              isPressedRef.current = true
              rawScale.set(0.962)
            }
            onPointerDown?.(e)
          }}
          onPointerUp={(e) => {
            isPressedRef.current = false
            if (interactive && !prefersReducedMotion) {
              rawScale.set(
                e.pointerType === "touch"
                  ? 1
                  : wasOverCardRef.current
                    ? 1.028
                    : 1.012
              )
            }
            onPointerUp?.(e)
          }}
          onPointerCancel={(e) => {
            isPressedRef.current = false
            if (interactive && !prefersReducedMotion) {
              rawScale.set(1)
            }
            onPointerCancel?.(e)
          }}
          style={{
            rotateX: interactive ? rotateX : 0,
            rotateY: interactive ? rotateY : 0,
            x: interactive ? translateX : 0,
            y: interactive ? translateY : 0,
            scale: interactive && !prefersReducedMotion ? smoothScale : 1,
            transformStyle: "preserve-3d",
            boxShadow,
            backgroundImage:
              "radial-gradient(125% 95% at 82% 8%, color-mix(in srgb, var(--color-accent) 88%, white 18%) 0%, transparent 58%), linear-gradient(135deg, color-mix(in srgb, var(--color-accent) 80%, #991b1b) 0%, color-mix(in srgb, var(--color-accent) 60%, #7f1d1d) 52%, color-mix(in srgb, var(--color-accent) 42%, #450a0a) 100%)",
            WebkitTapHighlightColor: "transparent",
            ...style,
          }}
          className={cn(
            "squircle-corners relative aspect-[1.586/1] w-full rounded-[18px] p-5 sm:p-6 text-white touch-manipulation",
            interactive && "cursor-pointer",
            "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent)",
            "motion-reduce:!transform-none"
          )}
          {...props}
        >
          {/* Specular glare surface */}
          <motion.div
            aria-hidden="true"
            className="squircle-corners pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]"
            style={{
              opacity: prefersReducedMotion ? 0 : smoothGlareOpacity,
              backgroundImage: glareBackground,
            }}
          />

          {/* Subtle metallic micro-sheen border */}
          <div
            aria-hidden="true"
            className="squircle-corners pointer-events-none absolute inset-0 rounded-[18px] bg-[linear-gradient(115deg,rgba(255,255,255,0.14)_0%,transparent_38%,transparent_68%,rgba(255,255,255,0.06)_100%)]"
          />

          {/* Floating inner 3D content plane */}
          <motion.div
            className="relative flex h-full flex-col justify-between"
            style={{
              x: contentX,
              y: contentY,
              transform: prefersReducedMotion ? undefined : "translateZ(18px)",
            }}
          >
            {/* Top row: Issuer + NFC */}
            <div className="flex items-start justify-between gap-3">
              <span className="text-[15px] font-semibold tracking-[-0.015em] text-white/95">
                {issuer}
              </span>
              {contactless && (
                <ContactlessIcon className="size-6 shrink-0 text-white/90" />
              )}
            </div>

            {/* Bottom row: Holder/Expiry/Number + Vendor mark */}
            <div className="flex items-end justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex items-center gap-6 text-[10.5px] font-medium tracking-[0.07em] text-white/90 uppercase">
                  <span className="truncate">{holderName}</span>
                  <span className="shrink-0 tabular-nums">{expiry}</span>
                </div>
                <div className="font-mono text-[14px] font-medium tracking-[0.11em] text-white tabular-nums sm:text-[15.5px]">
                  {cardNumber}
                </div>
              </div>

              <div className="squircle-corners flex h-7 w-12 shrink-0 items-center justify-center rounded-[7px] bg-white/12 ring-1 ring-white/15 backdrop-blur-[2px]">
                <VendorBadge vendor={vendor} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    )
  }
)
CreditCard.displayName = "CreditCard"
