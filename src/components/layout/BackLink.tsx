import { useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Link } from "wouter"
import { springs } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

function BackChevronArrowIcon({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion()
  const transition = reduceMotion ? { duration: 0 } : springs.fast

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex size-4 shrink-0 items-center justify-center overflow-hidden"
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full"
        initial={false}
        animate={
          reduceMotion
            ? { opacity: active ? 0 : 1 }
            : active
              ? { opacity: 0, x: 5, scale: 0.92 }
              : { opacity: 1, x: 0, scale: 1 }
        }
        transition={transition}
      >
        <path d="m15 18-6-6 6-6" />
      </motion.svg>
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full"
        initial={false}
        animate={
          reduceMotion
            ? { opacity: active ? 1 : 0 }
            : active
              ? { opacity: 1, x: 0, scale: 1 }
              : { opacity: 0, x: 7, scale: 0.92 }
        }
        transition={
          reduceMotion
            ? transition
            : { ...transition, delay: active ? 0.05 : 0 }
        }
      >
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </motion.svg>
    </span>
  )
}

export function BackLink({
  href = "/",
  label = "Home",
  className,
  onClick,
}: {
  href?: string
  label?: string
  className?: string
  onClick?: () => void
}) {
  const [active, setActive] = useState(false)

  return (
    <Link
      href={href}
      onClick={() => {
        onClick?.()
      }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setActive(true)
      }}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={cn(
        "hit-area-44 squircle-corners inline-flex touch-manipulation items-center gap-1.5 rounded-[8px] text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none",
        className
      )}
    >
      <BackChevronArrowIcon active={active} />
      <span>{label}</span>
    </Link>
  )
}
