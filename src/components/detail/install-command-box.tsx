import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check } from "runeicons-react/icons/Check"
import { Copy } from "runeicons-react/icons/Copy"
import { cn } from "@/lib/utils"
import { Tooltip } from "./tooltip"

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun"

const PACKAGE_MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"]

const PM_LABELS: Record<PackageManager, string> = {
  pnpm: "pnpm",
  npm: "npm",
  yarn: "yarn",
  bun: "bun",
}

const PM_PREFIX: Record<PackageManager, string> = {
  pnpm: "pnpm add",
  npm: "npm install",
  yarn: "yarn add",
  bun: "bun add",
}

const PM_EXEC_PREFIX: Record<PackageManager, string> = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx",
}

const REGISTRY_ORIGIN = "https://tweaks.w1ne.workers.dev"

function CopyInstallButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current)
    },
    []
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (resetTimer.current) clearTimeout(resetTimer.current)
      resetTimer.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied install command" : "Copy install command"}
      className="detail-toolbar-btn hit-area-44 flex h-8 w-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[10px] text-(--color-muted) transition-transform duration-(--motion-dur-fast) hover:bg-(--color-surface) hover:text-(--color-fg) active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none motion-reduce:transition-none sm:h-9 sm:w-9 sm:rounded-[12px]"
      title="Copy install command"
    >
      {copied ? (
        <span className="flex items-center justify-center text-(--color-success)">
          <Check size={16} />
        </span>
      ) : (
        <Copy size={16} />
      )}
    </button>
  )
}

interface InstallCommandBoxProps {
  slug?: string
  packages?: string[]
  getCommand?: (pm: PackageManager) => string
}

export function InstallCommandBox({
  slug,
  packages,
  getCommand,
}: InstallCommandBoxProps) {
  const [pm, setPm] = useState<PackageManager>("pnpm")
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])
  const reduceMotion = useReducedMotion() ?? false

  useEffect(() => {
    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDownOutside)
    return () =>
      document.removeEventListener("pointerdown", handlePointerDownOutside)
  }, [])

  const pkgString = packages?.join(" ") ?? ""
  const registryArgs = slug
    ? `shadcn@latest add ${REGISTRY_ORIGIN}/r/${slug}.json`
    : ""
  const commandPrefix = slug ? PM_EXEC_PREFIX[pm] : PM_PREFIX[pm]
  const commandArgs = slug ? registryArgs : pkgString
  const command = getCommand
    ? getCommand(pm)
    : commandArgs
      ? `${commandPrefix} ${commandArgs}`
      : ""

  if (!command) return null

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      setIsOpen(true)
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault()
      setIsOpen(false)
    }
  }

  const handleListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const activeIndex = PACKAGE_MANAGERS.findIndex(
      (_, idx) => optionRefs.current[idx] === document.activeElement
    )
    const fallbackIndex = PACKAGE_MANAGERS.indexOf(pm)
    const currentIndex = activeIndex >= 0 ? activeIndex : fallbackIndex

    if (event.key === "ArrowDown") {
      event.preventDefault()
      const next = (currentIndex + 1) % PACKAGE_MANAGERS.length
      optionRefs.current[next]?.focus()
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      const prev =
        (currentIndex - 1 + PACKAGE_MANAGERS.length) % PACKAGE_MANAGERS.length
      optionRefs.current[prev]?.focus()
    } else if (event.key === "Escape") {
      event.preventDefault()
      setIsOpen(false)
      triggerRef.current?.focus()
    }
  }

  return (
    <div className="detail-elevated-pill relative flex h-10 w-auto items-center gap-1.5 rounded-[14px] p-1 shadow-[0_2px_10px_-2px_rgb(0_0_0/0.05)] focus-within:border-(--color-border-strong) max-[359px]:h-9 max-[359px]:rounded-[12px] sm:h-11 sm:w-full sm:gap-2 sm:rounded-[16px] dark:shadow-[0_4px_16px_-2px_rgb(0_0_0/0.35)]">
      <div ref={dropdownRef} className="relative flex shrink-0 items-center">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setIsOpen((v) => !v)
          }}
          onKeyDown={handleTriggerKeyDown}
          className="detail-toolbar-btn flex h-8 cursor-pointer touch-manipulation items-center gap-1.5 rounded-[10px] bg-(--color-surface) px-2 font-sans text-[13px] font-medium text-(--color-fg) outline-none select-none hover:bg-(--color-surface-2) focus-visible:ring-2 focus-visible:ring-(--color-accent) max-[359px]:h-7 max-[359px]:px-1.5 sm:h-9 sm:gap-2 sm:rounded-[12px] sm:px-3"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label="Select package manager"
        >
          <span>{PM_LABELS[pm]}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="order-first shrink-0 text-(--color-muted) sm:order-none"
            aria-hidden="true"
          >
            <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
          </svg>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ bottom: "calc(100% + 10px)", left: 0 }}
              className="detail-elevated-pill absolute z-50 flex w-max min-w-full flex-col gap-0.5 rounded-[16px] p-1 shadow-[0_12px_32px_-6px_rgb(0_0_0/0.12)] dark:shadow-[0_14px_34px_-6px_rgb(0_0_0/0.55)]"
              role="listbox"
              aria-label="Package manager options"
              onKeyDown={handleListKeyDown}
            >
              {PACKAGE_MANAGERS.map((option, index) => {
                const selected = pm === option
                return (
                  <button
                    key={option}
                    ref={(el) => {
                      optionRefs.current[index] = el
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setPm(option)
                      setIsOpen(false)
                      triggerRef.current?.focus()
                    }}
                    className={cn(
                      "detail-toolbar-btn min-h-9 w-full cursor-pointer touch-manipulation rounded-[12px] px-2.5 py-1.5 text-left font-sans text-[13px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
                      selected
                        ? "font-medium text-(--color-fg)"
                        : "font-normal text-(--color-muted) hover:bg-(--color-surface) hover:text-(--color-fg)"
                    )}
                  >
                    {PM_LABELS[option]}
                  </button>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        aria-hidden="true"
        className="hidden h-5 w-px shrink-0 bg-(--color-border) sm:block"
      />

      <div className="no-scrollbar hidden min-w-0 flex-1 items-center overflow-x-auto px-1 font-mono text-[13px] leading-none whitespace-nowrap select-all sm:flex">
        {getCommand ? (
          <span className="text-(--color-fg)">{command}</span>
        ) : (
          <>
            <span className="text-(--color-muted)">{commandPrefix}</span>
            <span className="ms-1.5 font-normal text-(--color-fg)">
              {commandArgs}
            </span>
          </>
        )}
      </div>

      <Tooltip content="Copy install command" side="top">
        <CopyInstallButton value={command} />
      </Tooltip>
    </div>
  )
}
