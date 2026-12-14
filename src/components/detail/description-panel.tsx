import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Check } from "runeicons-react/icons/Check"
import { Copy } from "runeicons-react/icons/Copy"
import { Volume2 } from "runeicons-react/icons/Volume2"
import { VolumeOff } from "runeicons-react/icons/VolumeOff"
import { useLocation } from "wouter"
import type { ComponentMeta } from "@/components-library/registry"
import { ThemeToggleButton } from "@/components/ThemeToggleButton"
import { Button } from "@/components/ui/button"
import {
  BreadcrumbItem,
  BreadcrumbLink,
  Breadcrumbs,
} from "@/components/ui/breadcrumbs"
import { useScreenSize } from "@/hooks/use-screen-size"
import {
  isSoundMuted,
  subscribeSoundMuted,
  toggleSoundMuted,
} from "@/lib/sound"
import { cn } from "@/lib/utils"
import { CodeBlock } from "./code-block"
import { CodeDrawer } from "./code-drawer"
import { DependencyPill } from "./dependency-pill"
import { InstallCommandBox } from "./install-command-box"
import { PropsTable } from "./props-table"
import { Tooltip } from "./tooltip"

function PanelCopyButton({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children?: ReactNode
}) {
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
      aria-label={copied ? "Copied" : "Copy"}
      className={cn(
        "squircle-corners hit-area-44 flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[10px] border-0 bg-transparent p-1.5 hover:bg-(--color-surface-2)",
        className
      )}
      style={{ color: "var(--color-muted)" }}
      title="Copy"
    >
      {copied ? (
        <span className="flex items-center justify-center text-(--color-success)">
          <Check size={16} />
        </span>
      ) : (
        children || <Copy size={16} />
      )}
    </button>
  )
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-normal tracking-wider text-(--color-muted) uppercase">
      {children}
    </p>
  )
}

function CodeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <g strokeLinecap="round" strokeWidth="2" stroke="currentColor">
        <path
          d="m17 7.83l1.697 1.526c1.542 1.389 2.313 2.083 2.313 2.974c0 .89-.771 1.585-2.314 2.973L17 16.83"
          className="transition-transform duration-(--motion-dur-fast) ease-(--motion-ease-out) group-hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
        />
        <path d="m13.987 5l-3.974 14.83" opacity=".5" />
        <path
          d="M7 7.83L5.304 9.356C3.76 10.745 2.99 11.44 2.99 12.33s.771 1.585 2.314 2.973L7 16.83"
          className="transition-transform duration-(--motion-dur-fast) ease-(--motion-ease-out) group-hover:translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
        />
      </g>
    </svg>
  )
}

function MaximizeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}

function MinimizeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 3v3a2 2 0 0 1-2 2H3" />
      <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
      <path d="M3 16h3a2 2 0 0 1 2 2v3" />
      <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  )
}

const squareButtonBase =
  "hit-area-44 flex h-9 w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[12px]"

const squareButtonInactive =
  "bg-(--color-surface) text-(--color-muted) hover:bg-(--color-surface-2) hover:text-(--color-fg)"

const squareButtonActive =
  "bg-(--color-surface-2) text-(--color-fg) ring-1 ring-(--color-border-strong)"

interface DetailToolbarProps {
  item: ComponentMeta
  open: boolean
  codeOpen: boolean
  onToggleOpen: () => void
  onToggleCode: () => void
  className?: string
}

export function DetailToolbar({
  item,
  open,
  codeOpen,
  onToggleOpen,
  onToggleCode,
  className,
}: DetailToolbarProps) {
  const hasCode = Boolean(item.loadFiles)
  const [muted, setMuted] = useState(isSoundMuted)

  useEffect(() => {
    return subscribeSoundMuted(() => {
      setMuted(isSoundMuted())
    })
  }, [])

  const handleSoundToggle = () => {
    const nextMuted = toggleSoundMuted()
    setMuted(nextMuted)
  }

  return (
    <div
      data-inspect-ui
      className={cn(
        "detail-elevated-pill pointer-events-auto flex items-center gap-1 rounded-[16px] p-1 shadow-[0_2px_10px_-2px_rgb(0_0_0/0.06)] dark:shadow-[0_4px_16px_-2px_rgb(0_0_0/0.35)]",
        className
      )}
    >
      <Tooltip
        content={open ? "Close panel (F)" : "Open panel (F)"}
        side="bottom"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          hoverSound={false}
          onClick={onToggleOpen}
          aria-label={open ? "Close panel" : "Open panel"}
          aria-expanded={open}
          className={cn(
            squareButtonBase,
            open && !codeOpen ? squareButtonActive : squareButtonInactive
          )}
        >
          {open ? (
            <MaximizeIcon className="h-[18px] w-[18px]" />
          ) : (
            <MinimizeIcon className="h-[18px] w-[18px]" />
          )}
        </Button>
      </Tooltip>

      <Tooltip content="Standalone preview (P)" side="bottom">
        <Button
          asChild
          variant="ghost"
          size="icon"
          hoverSound={false}
          className={cn(squareButtonBase, squareButtonInactive)}
        >
          <a
            href={`/preview/${item.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View standalone preview"
          >
            <ExternalLinkIcon className="h-[18px] w-[18px]" />
          </a>
        </Button>
      </Tooltip>

      {hasCode && (
        <Tooltip
          content={codeOpen ? "Hide code (C)" : "Source code (C)"}
          side="bottom"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            hoverSound={false}
            onClick={onToggleCode}
            aria-label={codeOpen ? "Hide code" : "Source code"}
            aria-pressed={codeOpen}
            className={cn(
              squareButtonBase,
              "group",
              codeOpen ? squareButtonActive : squareButtonInactive
            )}
          >
            <CodeIcon className="h-[18px] w-[18px]" />
          </Button>
        </Tooltip>
      )}

      <Tooltip content="Toggle sound (M)" side="bottom">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          hoverSound={false}
          onClick={handleSoundToggle}
          aria-label={muted ? "Unmute UI sounds" : "Mute UI sounds"}
          aria-pressed={!muted}
          className={cn(squareButtonBase, squareButtonInactive)}
        >
          {muted ? <VolumeOff size={16} /> : <Volume2 size={16} />}
        </Button>
      </Tooltip>

      <Tooltip content="Switch theme (T)" side="bottom">
        <ThemeToggleButton
          className={cn(squareButtonBase, squareButtonInactive)}
        />
      </Tooltip>
    </div>
  )
}

interface DescriptionPanelProps {
  item: ComponentMeta
  open: boolean
  codeOpen: boolean
  onCloseCode: () => void
  onOpenCode: () => void
}

export function DescriptionPanel({
  item,
  open,
  codeOpen,
  onCloseCode,
  onOpenCode,
}: DescriptionPanelProps) {
  const [location, navigate] = useLocation()
  const isPageRoute = location.startsWith("/pages/")
  const screenSize = useScreenSize()
  const isMobile = screenSize.lessThan("md")
  const reduceMotion = useReducedMotion() ?? false
  const hasCode = Boolean(item.loadFiles)

  const springTransition = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 280, damping: 32 }

  return (
    <motion.aside
      aria-label={`${item.title} documentation and source`}
      aria-hidden={!open}
      initial={false}
      animate={{ x: open ? "0%" : "105%" }}
      transition={springTransition}
      className={cn(
        "pointer-events-none z-40 h-full",
        isMobile
          ? "fixed inset-2 h-auto"
          : "absolute inset-y-0 right-0 w-1/2 pl-2"
      )}
    >
      <div className="detail-side-card pointer-events-auto relative flex h-full w-full flex-col overflow-hidden rounded-[24px] sm:rounded-[32px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-12"
          style={{
            background:
              "linear-gradient(to bottom, var(--color-panel) 25%, transparent)",
          }}
        />

        <div className="no-scrollbar flex flex-1 flex-col gap-6 overflow-y-auto p-5 pt-16 text-left sm:gap-10 sm:p-8 sm:pt-16">
          <Breadcrumbs className="-mb-2 sm:-mb-6">
            <BreadcrumbLink
              href="/"
              onClick={(e) => {
                e.preventDefault()
                navigate("/")
              }}
            >
              Home
            </BreadcrumbLink>
            <BreadcrumbLink
              href={isPageRoute ? "/pages" : "/components"}
              onClick={(e) => {
                e.preventDefault()
                navigate(isPageRoute ? "/pages" : "/components")
              }}
            >
              {isPageRoute ? "Pages" : "Components"}
            </BreadcrumbLink>
            <BreadcrumbItem current>{item.title}</BreadcrumbItem>
          </Breadcrumbs>

          <div className="flex flex-col gap-2 text-left">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-normal tracking-tight text-balance text-(--color-fg) sm:text-3xl">
                {item.title}
              </h1>
              <span className="detail-badge">{item.category}</span>
            </div>
            <p className="mt-1 text-base leading-relaxed text-pretty text-(--color-muted)">
              {item.summary}
            </p>
          </div>

          {item.dependencies && item.dependencies.length > 0 && (
            <div className="detail-section">
              <SectionLabel>Dependencies</SectionLabel>
              <div className="flex flex-wrap gap-2">
                {item.dependencies.map((dep) => (
                  <DependencyPill key={dep.name} name={dep.name} />
                ))}
              </div>
            </div>
          )}

          {item.interaction && (
            <div className="detail-section">
              <SectionLabel>Interaction Type</SectionLabel>
              <p className="text-sm leading-relaxed text-pretty text-(--color-muted)">
                {item.interaction}
              </p>
            </div>
          )}

          {item.props && item.props.length > 0 && (
            <div className="detail-section">
              <SectionLabel>Props</SectionLabel>
              <p className="-mt-1 text-sm leading-relaxed text-(--color-muted)">
                Options you can pass to customize this component.
              </p>
              <PropsTable props={item.props} />
            </div>
          )}

          {(item.slug ||
            (item.installPackages && item.installPackages.length > 0)) && (
            <div className="detail-section">
              <SectionLabel>Installation</SectionLabel>
              <div className="w-full pt-1">
                <InstallCommandBox
                  slug={item.slug}
                  packages={item.installPackages}
                />
              </div>
            </div>
          )}

          {item.usage && (
            <div className="detail-section">
              <SectionLabel>How to use</SectionLabel>
              <div className="detail-code-wrapper">
                <PanelCopyButton value={item.usage} className="detail-copy-btn" />
                <CodeBlock variant="usage">{item.usage}</CodeBlock>
              </div>
            </div>
          )}

          {hasCode && (
            <div className="detail-section pb-8">
              <SectionLabel>Source Code</SectionLabel>
              <p className="text-sm leading-relaxed text-(--color-muted)">
                Open the source drawer with{" "}
                <kbd className="squircle-corners rounded-[6px] border border-(--color-border) bg-(--color-surface) px-1.5 py-0.5 font-mono text-[11px] text-(--color-fg)">
                  C
                </kbd>{" "}
                or click below to read, copy, or download the full TSX
                implementation.
              </p>
              <button
                type="button"
                onClick={onOpenCode}
                tabIndex={open ? 0 : -1}
                className="squircle-corners inline-flex min-h-10 w-fit cursor-pointer touch-manipulation items-center gap-2 rounded-[12px] border border-(--color-border) bg-(--color-surface) px-3.5 py-2 text-xs font-medium text-(--color-fg) hover:bg-(--color-surface-2)"
              >
                <CodeIcon className="h-4 w-4" />
                <span>View source code</span>
              </button>
            </div>
          )}
        </div>

        <CodeDrawer open={codeOpen} onClose={onCloseCode} item={item} />
      </div>
    </motion.aside>
  )
}
