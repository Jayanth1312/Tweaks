import * as React from "react"
import {
  ArrowUp,
  Brain,
  Camera,
  Check,
  FileText,
  Globe,
  Image,
  Maximize2,
  Minimize2,
  Paperclip,
  Plus,
  Sparkle,
  X,
} from "lucide-react"
import { useReducedMotion } from "motion/react"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const SINGLE_LINE_OVERHEAD = 10 // p-1 (8px) + 1px top/bottom border (2px)
const SINGLE_LINE_TEXT_HEIGHT = 22 // 1 line of leading-[22px]
const MULTI_LINE_OVERHEAD = 48 // pt-2 (8px) + gap-y-1 (4px) + toolbar (30px) + pb-1 (4px) + 2px border
const ATTACHMENTS_ROW_HEIGHT = 36 // h-7 (28px) + mb-2 (8px)

export interface ExpandingAiInputSubmitOptions {
  thinking: boolean
  webSearch: boolean
  files: File[]
}

export interface ExpandingAiInputProps {
  /** Controlled open state. */
  open?: boolean
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean
  /** Callback fired when open state changes. */
  onOpenChange?: (open: boolean) => void
  /** Controlled input value. */
  value?: string
  /** Initial value for uncontrolled usage. */
  defaultValue?: string
  /** Callback fired when input value changes. */
  onValueChange?: (value: string) => void
  /** Callback fired when user submits a non-empty message or attachment. */
  onSubmit?: (value: string, options?: ExpandingAiInputSubmitOptions) => void
  /** Placeholder text shown inside the expanded textarea. */
  placeholder?: string
  /** Accessible label for the textarea. */
  ariaLabel?: string
  /** Accessible label for the collapsed trigger button. */
  triggerAriaLabel?: string
  /** Accessible label for the send button. */
  sendAriaLabel?: string
  /** Horizontal alignment and expansion origin. */
  align?: "start" | "center" | "end"
  /** Positioning scope when expanding the multi-line overlay ("container" or "viewport"). */
  overlayScope?: "container" | "viewport"
  /** Show the leading + action button inside the expanded bar. */
  showPlusButton?: boolean
  /** Optional custom handler for the + button (replaces the built-in action menu). */
  onPlusClick?: () => void
  /** Show the reasoning ("Think") toggle pill inside the expanded bar. */
  showThinkToggle?: boolean
  /** Controlled reasoning toggle state. */
  thinking?: boolean
  /** Initial reasoning toggle state for uncontrolled usage. */
  defaultThinking?: boolean
  /** Callback fired when reasoning toggle changes. */
  onThinkingChange?: (thinking: boolean) => void
  /** Controlled web search toggle state from the + menu. */
  webSearch?: boolean
  /** Initial web search toggle state for uncontrolled usage. */
  defaultWebSearch?: boolean
  /** Callback fired when web search toggle changes. */
  onWebSearchChange?: (webSearch: boolean) => void
  /** Controlled attached files list. */
  files?: File[]
  /** Callback fired when attached files change. */
  onFilesChange?: (files: File[]) => void
  /** Optional custom handler for the "Take a screenshot" menu action. */
  onTakeScreenshot?: () => void
  /** Disables opening and editing. */
  disabled?: boolean
  /** Collapsed & single-line height in px (default 40). */
  minHeight?: number
  /** Maximum inline auto-grow height for the textarea in px before scrolling (default 132). */
  maxHeight?: number
  /** Optional additional classes on the outer dock container. */
  className?: string
}

export const ExpandingAiInput = React.forwardRef<
  HTMLTextAreaElement,
  ExpandingAiInputProps
>(
  (
    {
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      value: controlledValue,
      defaultValue = "",
      onValueChange,
      onSubmit,
      placeholder = "Ask anything...",
      ariaLabel = "Message",
      triggerAriaLabel = "Ask AI",
      sendAriaLabel = "Send",
      align = "center",
      overlayScope = "viewport",
      showPlusButton = true,
      onPlusClick,
      showThinkToggle = true,
      thinking: controlledThinking,
      defaultThinking = false,
      onThinkingChange,
      webSearch: controlledWebSearch,
      defaultWebSearch = false,
      onWebSearchChange,
      files: controlledFiles,
      onFilesChange,
      onTakeScreenshot,
      disabled = false,
      minHeight = 40,
      maxHeight = 132,
      className,
    },
    forwardedRef
  ) => {
    const prefersReducedMotion = useReducedMotion() ?? false
    const singleLineRowHeight = Math.max(28, minHeight - SINGLE_LINE_OVERHEAD)

    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
    const isOpenControlled = controlledOpen !== undefined
    const isOpen = isOpenControlled ? controlledOpen : uncontrolledOpen

    const [uncontrolledValue, setUncontrolledValue] =
      React.useState(defaultValue)
    const isValueControlled = controlledValue !== undefined
    const currentValue = isValueControlled
      ? controlledValue
      : uncontrolledValue

    const [uncontrolledThinking, setUncontrolledThinking] =
      React.useState(defaultThinking)
    const isThinkingControlled = controlledThinking !== undefined
    const isThinking = isThinkingControlled
      ? controlledThinking
      : uncontrolledThinking

    const [uncontrolledWebSearch, setUncontrolledWebSearch] =
      React.useState(defaultWebSearch)
    const isWebSearchControlled = controlledWebSearch !== undefined
    const isWebSearch = isWebSearchControlled
      ? controlledWebSearch
      : uncontrolledWebSearch

    const [uncontrolledFiles, setUncontrolledFiles] = React.useState<File[]>([])
    const isFilesControlled = controlledFiles !== undefined
    const attachedFiles = isFilesControlled
      ? controlledFiles
      : uncontrolledFiles

    const [menuOpen, setMenuOpen] = React.useState(false)
    const [isMultiline, setIsMultiline] = React.useState(false)
    const [isExpandedOverlay, setIsExpandedOverlay] = React.useState(false)
    const [shellHeight, setShellHeight] = React.useState(minHeight)

    const dockRef = React.useRef<HTMLDivElement | null>(null)
    const shellRef = React.useRef<HTMLDivElement | null>(null)
    const triggerRef = React.useRef<HTMLButtonElement | null>(null)
    const plusButtonRef = React.useRef<HTMLButtonElement | null>(null)
    const menuRef = React.useRef<HTMLDivElement | null>(null)
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null)
    const fileInputRef = React.useRef<HTMLInputElement | null>(null)
    const imageInputRef = React.useRef<HTMLInputElement | null>(null)
    const focusTimerRef = React.useRef<number | null>(null)

    const setTextareaRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        textareaRef.current = node
        if (typeof forwardedRef === "function") {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef]
    )

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (!isOpenControlled) {
          setUncontrolledOpen(next)
        }
        if (!next) {
          setMenuOpen(false)
          setIsExpandedOverlay(false)
        }
        onOpenChange?.(next)
      },
      [isOpenControlled, onOpenChange]
    )

    const setValue = React.useCallback(
      (next: string) => {
        if (!isValueControlled) {
          setUncontrolledValue(next)
        }
        onValueChange?.(next)
      },
      [isValueControlled, onValueChange]
    )

    const setThinking = React.useCallback(
      (next: boolean) => {
        if (!isThinkingControlled) {
          setUncontrolledThinking(next)
        }
        onThinkingChange?.(next)
      },
      [isThinkingControlled, onThinkingChange]
    )

    const setWebSearch = React.useCallback(
      (next: boolean) => {
        if (!isWebSearchControlled) {
          setUncontrolledWebSearch(next)
        }
        onWebSearchChange?.(next)
      },
      [isWebSearchControlled, onWebSearchChange]
    )

    const setFiles = React.useCallback(
      (next: File[]) => {
        if (!isFilesControlled) {
          setUncontrolledFiles(next)
        }
        onFilesChange?.(next)
      },
      [isFilesControlled, onFilesChange]
    )

    const appendFiles = React.useCallback(
      (incoming: FileList | File[] | null) => {
        if (!incoming) return
        const list = Array.from(incoming)
        if (list.length === 0) return
        setFiles([...attachedFiles, ...list])
      },
      [attachedFiles, setFiles]
    )

    const removeFile = React.useCallback(
      (index: number) => {
        playClickSound()
        setFiles(attachedFiles.filter((_, idx) => idx !== index))
        textareaRef.current?.focus()
      },
      [attachedFiles, setFiles]
    )

    const handleScreenshot = React.useCallback(async () => {
      setMenuOpen(false)
      if (onTakeScreenshot) {
        onTakeScreenshot()
        textareaRef.current?.focus()
        return
      }

      if (
        typeof navigator !== "undefined" &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getDisplayMedia === "function"
      ) {
        try {
          const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
          })
          const video = document.createElement("video")
          video.srcObject = stream
          await video.play()
          const canvas = document.createElement("canvas")
          canvas.width = video.videoWidth || 1280
          canvas.height = video.videoHeight || 720
          const ctx = canvas.getContext("2d")
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, "image/png")
            )
            if (blob) {
              const file = new File(
                [blob],
                `screenshot-${new Date().toISOString().slice(11, 19).replaceAll(":", "-")}.png`,
                { type: "image/png" }
              )
              appendFiles([file])
            }
          }
          stream.getTracks().forEach((track) => track.stop())
        } catch {
          // User cancelled capture or display capture is unavailable.
        }
      }

      textareaRef.current?.focus()
    }, [appendFiles, onTakeScreenshot])

    const hasAttachments = attachedFiles.length > 0

    const syncHeight = React.useCallback(() => {
      const ta = textareaRef.current
      if (!ta) return

      if (isExpandedOverlay) {
        ta.style.height = "100%"
        ta.style.overflowY = "auto"
        return
      }

      const attachmentsOffset = hasAttachments ? ATTACHMENTS_ROW_HEIGHT : 0

      if (currentValue.length === 0 && !hasAttachments) {
        ta.style.height = `${SINGLE_LINE_TEXT_HEIGHT}px`
        ta.style.overflowY = "hidden"
        setIsMultiline(false)
        setShellHeight(minHeight)
        return
      }

      ta.style.height = "auto"
      const rawScrollHeight = ta.scrollHeight
      const hasNewline = currentValue.includes("\n")
      // Stay two-tier until emptied: the two-tier textarea is wider, so
      // re-measuring there would flip back to single-line and flicker.
      const nextMultiline =
        hasAttachments ||
        hasNewline ||
        isMultiline ||
        rawScrollHeight > SINGLE_LINE_TEXT_HEIGHT + 6
      const clampedTextareaHeight = nextMultiline
        ? Math.min(Math.max(rawScrollHeight, SINGLE_LINE_TEXT_HEIGHT), maxHeight)
        : SINGLE_LINE_TEXT_HEIGHT
      ta.style.height = `${clampedTextareaHeight}px`
      ta.style.overflowY =
        nextMultiline && rawScrollHeight > maxHeight ? "auto" : "hidden"

      setIsMultiline(nextMultiline)
      setShellHeight(
        nextMultiline
          ? clampedTextareaHeight + MULTI_LINE_OVERHEAD + attachmentsOffset
          : minHeight
      )
    }, [
      isExpandedOverlay,
      isMultiline,
      hasAttachments,
      currentValue,
      maxHeight,
      minHeight,
    ])

    React.useEffect(() => {
      if (isOpen) {
        syncHeight()
      } else {
        setIsMultiline(false)
        setIsExpandedOverlay(false)
        setShellHeight(minHeight)
      }
    }, [isOpen, currentValue, hasAttachments, minHeight, syncHeight])

    React.useEffect(() => {
      return () => {
        if (focusTimerRef.current !== null) {
          window.clearTimeout(focusTimerRef.current)
          focusTimerRef.current = null
        }
      }
    }, [])

    const handleOpen = React.useCallback(() => {
      if (disabled || isOpen) return
      playClickSound()
      setOpen(true)
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current)
      }
      const delay = prefersReducedMotion ? 0 : 180
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null
        textareaRef.current?.focus()
      }, delay)
    }, [disabled, isOpen, prefersReducedMotion, setOpen])

    const handleClose = React.useCallback(
      (restoreFocus = false) => {
        if (focusTimerRef.current !== null) {
          window.clearTimeout(focusTimerRef.current)
          focusTimerRef.current = null
        }
        setMenuOpen(false)
        setIsExpandedOverlay(false)
        setIsMultiline(false)
        setOpen(false)
        setShellHeight(minHeight)
        textareaRef.current?.blur()
        if (restoreFocus) {
          triggerRef.current?.focus()
        }
      },
      [minHeight, setOpen]
    )

    React.useEffect(() => {
      if (!isOpen && !menuOpen) return
      function handlePointerDown(event: PointerEvent) {
        const target = event.target as Node | null
        if (!target || !dockRef.current) return
        if (!dockRef.current.contains(target)) {
          if (menuOpen) setMenuOpen(false)
          if (
            isOpen &&
            !isExpandedOverlay &&
            !currentValue.trim() &&
            attachedFiles.length === 0
          ) {
            handleClose(false)
          }
        }
      }
      document.addEventListener("pointerdown", handlePointerDown)
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown)
      }
    }, [
      isOpen,
      menuOpen,
      isExpandedOverlay,
      currentValue,
      attachedFiles.length,
      handleClose,
    ])

    const handleSubmit = React.useCallback(() => {
      const trimmed = currentValue.trim()
      if ((!trimmed && attachedFiles.length === 0) || disabled) return
      playClickSound()
      setMenuOpen(false)
      setIsExpandedOverlay(false)
      setIsMultiline(false)
      onSubmit?.(trimmed, {
        thinking: isThinking,
        webSearch: isWebSearch,
        files: attachedFiles,
      })
      setValue("")
      if (attachedFiles.length > 0) {
        setFiles([])
      }
      if (textareaRef.current) {
        textareaRef.current.value = ""
      }
      setShellHeight(minHeight)
    }, [
      attachedFiles,
      currentValue,
      disabled,
      isThinking,
      isWebSearch,
      minHeight,
      onSubmit,
      setFiles,
      setValue,
    ])

    const handleMenuKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        const items = Array.from(
          menuRef.current?.querySelectorAll<HTMLButtonElement>(
            '[role="menuitem"], [role="menuitemcheckbox"]'
          ) ?? []
        )
        if (items.length === 0) return

        const activeIndex = items.indexOf(
          document.activeElement as HTMLButtonElement
        )

        if (event.key === "ArrowDown") {
          event.preventDefault()
          const next = items[(activeIndex + 1) % items.length]
          next?.focus()
        } else if (event.key === "ArrowUp") {
          event.preventDefault()
          const prev =
            items[(activeIndex - 1 + items.length) % items.length]
          prev?.focus()
        } else if (event.key === "Home") {
          event.preventDefault()
          items[0]?.focus()
        } else if (event.key === "End") {
          event.preventDefault()
          items[items.length - 1]?.focus()
        } else if (event.key === "Escape") {
          event.preventDefault()
          setMenuOpen(false)
          plusButtonRef.current?.focus()
        }
      },
      []
    )

    const canSend =
      (currentValue.trim().length > 0 || attachedFiles.length > 0) && !disabled
    const isTwoTier = isMultiline || isExpandedOverlay || hasAttachments

    const alignClass =
      align === "end"
        ? "justify-end"
        : align === "center"
          ? "justify-center"
          : "justify-start"

    const overlayPositionClass =
      overlayScope === "viewport"
        ? "fixed inset-4 z-50 m-auto sm:inset-10 sm:max-h-[640px] sm:max-w-3xl"
        : "absolute inset-2 z-30 m-auto sm:inset-4 sm:max-h-[640px] sm:max-w-3xl"

    const scrimPositionClass =
      overlayScope === "viewport"
        ? "fixed inset-0 z-40"
        : "absolute inset-0 z-20"

    const menuItemClass =
      "flex h-9 w-full cursor-pointer touch-manipulation items-center gap-2.5 rounded-[12px] px-2.5 text-left text-[13.5px] leading-none text-(--color-fg) transition-colors duration-100 hover:bg-(--color-surface-2) focus-visible:bg-(--color-surface-2) focus-visible:outline-none"

    return (
      <div
        ref={dockRef}
        className={cn(
          !isExpandedOverlay && "@container relative",
          "flex w-full max-w-[440px] items-end",
          align === "center" && "mx-auto",
          alignClass,
          className
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(event) => {
            appendFiles(event.target.files)
            event.target.value = ""
            textareaRef.current?.focus()
          }}
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(event) => {
            appendFiles(event.target.files)
            event.target.value = ""
            textareaRef.current?.focus()
          }}
        />

        {isOpen && isExpandedOverlay && (
          <div
            aria-hidden="true"
            onClick={() => {
              playClickSound()
              setIsExpandedOverlay(false)
              textareaRef.current?.focus()
            }}
            className={cn(
              scrimPositionClass,
              "bg-(--color-bg)/65 backdrop-blur-[2px] animate-in fade-in-0 duration-150 motion-reduce:animate-none"
            )}
          />
        )}

        {isOpen && menuOpen && !onPlusClick && (
          <div
            ref={menuRef}
            role="menu"
            aria-label="Composer options"
            onKeyDown={handleMenuKeyDown}
            className={cn(
              "squircle-corners pointer-events-auto w-[256px] max-w-[calc(100vw-2rem)] origin-bottom-left rounded-[18px] border-[0.5px] border-(--color-border) bg-(--color-panel-float) p-1.5",
              "shadow-[0_4px_12px_rgb(0_0_0/0.08),0_12px_28px_rgb(0_0_0/0.12)] dark:shadow-[0_10px_28px_rgb(0_0_0/0.48)]",
              "animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-1.5 duration-150 motion-reduce:animate-none",
              isExpandedOverlay
                ? overlayScope === "viewport"
                  ? "fixed start-6 bottom-20 z-60 sm:start-14 sm:bottom-24"
                  : "absolute start-4 bottom-18 z-40 sm:start-7 sm:bottom-20"
                : "absolute start-0 bottom-[calc(100%+8px)] z-30"
            )}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                playClickSound()
                setMenuOpen(false)
                fileInputRef.current?.click()
              }}
              className={menuItemClass}
            >
              <Paperclip
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 text-(--color-fg)/85"
              />
              <span className="min-w-0 flex-1 truncate py-0.5 leading-none">
                Upload or add files
              </span>
              <span className="shrink-0 text-xs leading-none text-(--color-muted) tabular-nums">
                Ctrl+U
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                playClickSound()
                setMenuOpen(false)
                imageInputRef.current?.click()
              }}
              className={menuItemClass}
            >
              <Image
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 text-(--color-fg)/85"
              />
              <span className="min-w-0 flex-1 truncate py-0.5 leading-none">
                Add image
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                playClickSound()
                void handleScreenshot()
              }}
              className={menuItemClass}
            >
              <Camera
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 text-(--color-fg)/85"
              />
              <span className="min-w-0 flex-1 truncate py-0.5 leading-none">
                Take a screenshot
              </span>
            </button>

            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={isWebSearch}
              onClick={() => {
                playClickSound()
                setWebSearch(!isWebSearch)
              }}
              className={menuItemClass}
            >
              <Globe
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4 shrink-0 text-(--color-fg)/85"
              />
              <span className="min-w-0 flex-1 truncate py-0.5 leading-none">
                Web search
              </span>
              {isWebSearch && (
                <Check
                  aria-hidden="true"
                  strokeWidth={2}
                  className="size-4 shrink-0 text-[#3b82f6] dark:text-[#60a5fa]"
                />
              )}
            </button>
          </div>
        )}

        <div
          ref={shellRef}
          onClick={() => {
            if (!isOpen) handleOpen()
          }}
          style={
            isExpandedOverlay
              ? undefined
              : {
                  height: `${isOpen ? shellHeight : minHeight}px`,
                  minHeight: `${minHeight}px`,
                  minWidth: `${minHeight}px`,
                  width: isOpen ? "100%" : `${minHeight}px`,
                  borderRadius: `${minHeight / 2}px`,
                }
          }
          className={cn(
            "pointer-events-auto overflow-hidden border border-(--color-border) text-(--color-fg)",
            "bg-(--color-panel-float) dark:bg-(--color-surface)",
            "shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--color-fg)_5%,transparent),0_0_0_0.5px_color-mix(in_srgb,var(--color-fg)_5%,transparent),0_2px_10px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--color-fg)_6%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-fg)_5%,transparent),0_4px_18px_rgb(0_0_0/0.24)]",
            "transition-[width,height,border-radius,corner-shape,box-shadow,border-color,background-color,transform]",
            isOpen
              ? "[transition-duration:440ms,360ms,340ms,340ms,180ms,180ms,150ms,460ms] [transition-timing-function:cubic-bezier(0.34,1.48,0.64,1),cubic-bezier(0.34,1.4,0.64,1),cubic-bezier(0.22,1,0.36,1),cubic-bezier(0.22,1,0.36,1),ease,ease,ease,cubic-bezier(0.34,1.7,0.5,1)]"
              : "[transition-duration:280ms,280ms,280ms,280ms,180ms,180ms,150ms,460ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1),cubic-bezier(0.22,1,0.36,1),cubic-bezier(0.22,1,0.36,1),cubic-bezier(0.22,1,0.36,1),ease,ease,ease,cubic-bezier(0.34,1.7,0.5,1)]",
            "motion-reduce:transition-none motion-reduce:active:scale-100",
            !isOpen &&
              !disabled &&
              "hover:border-(--color-border-strong) hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,var(--color-panel-float))] active:scale-[0.92] dark:hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,var(--color-surface))]",
            "has-[.ai-trigger:focus-visible]:border-(--color-fg)/30 has-[.ai-trigger:focus-visible]:ring-2 has-[.ai-trigger:focus-visible]:ring-(--color-fg)/12",
            "has-[textarea:focus-visible]:border-(--color-fg)/22",
            isExpandedOverlay
              ? cn(
                  overlayPositionClass,
                  "squircle-corners rounded-[22px] shadow-[0_18px_48px_rgb(0_0_0/0.18)] dark:shadow-[0_24px_56px_rgb(0_0_0/0.55)]"
                )
              : isOpen
                ? cn(
                    "relative cursor-text",
                    isTwoTier ? "squircle-corners" : "squircle-pill-smooth"
                  )
                : "corner-round relative cursor-pointer",
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-label={triggerAriaLabel}
            aria-expanded={isOpen}
            onClick={(event) => {
              event.stopPropagation()
              handleOpen()
            }}
            className={cn(
              "ai-trigger hit-area-44 absolute inset-0 flex cursor-pointer touch-manipulation items-center justify-center rounded-full border-0 bg-transparent text-(--color-fg) outline-none",
              "transition-[opacity,transform] [transition-duration:150ms,420ms] [transition-timing-function:ease-out,cubic-bezier(0.34,1.5,0.64,1)] motion-reduce:transition-none",
              isOpen
                ? "pointer-events-none scale-75 opacity-0"
                : "delay-75 motion-reduce:delay-0"
            )}
          >
            <Sparkle
              aria-hidden="true"
              strokeWidth={1.65}
              className="size-5"
            />
          </button>

          <div
            aria-hidden={!isOpen}
            className={cn(
              "grid",
              isExpandedOverlay
                ? "h-full w-full grid-cols-[auto_1fr_auto] grid-rows-[minmax(0,1fr)_auto] gap-x-1.5 gap-y-1.5 p-2.5"
                : cn(
                    "absolute inset-y-0 w-[calc(100cqi-2px)]",
                    align === "end"
                      ? "end-0"
                      : align === "center"
                        ? "left-1/2 -translate-x-1/2"
                        : "start-0",
                    isTwoTier
                      ? "grid-cols-[auto_1fr_auto] grid-rows-[auto_auto] items-end gap-x-1.5 gap-y-1 px-1 pt-2 pb-1"
                      : "grid-cols-[auto_1fr_auto] items-center gap-x-1.5 p-1"
                  ),
              "transition-opacity ease-out motion-reduce:transition-none",
              isOpen
                ? "pointer-events-auto opacity-100 duration-200 delay-100 motion-reduce:delay-0"
                : "pointer-events-none opacity-0 duration-100"
            )}
          >
            <div
              onClick={() => {
                if (isOpen) textareaRef.current?.focus()
              }}
              style={
                !isTwoTier
                  ? { height: `${singleLineRowHeight}px` }
                  : undefined
              }
              className={cn(
                "flex min-w-0 flex-col",
                isExpandedOverlay
                  ? "col-span-2 col-start-1 row-start-1 min-h-0"
                  : isTwoTier
                    ? "col-span-2 col-start-1 row-start-1 w-full"
                    : "col-start-2 row-start-1 w-full justify-center"
              )}
            >
              {hasAttachments && (
                <div className="mb-2 flex flex-wrap gap-1.5 px-1">
                  {attachedFiles.map((file, idx) => (
                    <span
                      key={`${file.name}-${idx}`}
                      className="inline-flex h-7 max-w-[180px] items-center gap-1.5 rounded-full bg-(--color-surface-2) ps-2.5 pe-1.5 text-xs text-(--color-fg)"
                    >
                      <FileText
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="size-3.5 shrink-0 text-(--color-muted)"
                      />
                      <span className="truncate">{file.name}</span>
                      <button
                        type="button"
                        disabled={disabled || !isOpen}
                        tabIndex={isOpen ? 0 : -1}
                        aria-label={`Remove ${file.name}`}
                        onClick={(event) => {
                          event.stopPropagation()
                          removeFile(idx)
                        }}
                        className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--color-muted) transition-colors hover:bg-(--color-surface) hover:text-(--color-fg)"
                      >
                        <X aria-hidden="true" className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <textarea
                ref={setTextareaRefs}
                rows={1}
                value={currentValue}
                disabled={disabled || !isOpen}
                tabIndex={isOpen ? 0 : -1}
                placeholder={placeholder}
                aria-label={ariaLabel}
                onChange={(event) => {
                  setValue(event.target.value)
                }}
                onKeyDown={(event) => {
                  if (
                    (event.ctrlKey || event.metaKey) &&
                    event.key.toLowerCase() === "u"
                  ) {
                    event.preventDefault()
                    setMenuOpen(false)
                    fileInputRef.current?.click()
                    return
                  }
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault()
                    handleSubmit()
                  } else if (event.key === "Escape") {
                    event.preventDefault()
                    if (menuOpen) {
                      setMenuOpen(false)
                    } else if (isExpandedOverlay) {
                      setIsExpandedOverlay(false)
                    } else {
                      handleClose(true)
                    }
                  }
                }}
                style={
                  isExpandedOverlay
                    ? undefined
                    : {
                        minHeight: `${SINGLE_LINE_TEXT_HEIGHT}px`,
                        maxHeight: `${maxHeight}px`,
                      }
                }
                className={cn(
                  "block w-full resize-none border-0 bg-transparent text-base sm:text-[15px] text-(--color-fg) outline-none placeholder:text-(--color-muted)",
                  isExpandedOverlay
                    ? "min-h-0 flex-1 px-1.5 py-1 leading-[26px]"
                    : isTwoTier
                      ? "px-2.5 py-1 leading-[22px]"
                      : "px-0.5 py-0 leading-[22px]"
                )}
              />
            </div>

            {isTwoTier && (
              <button
                type="button"
                disabled={disabled || !isOpen}
                tabIndex={isOpen ? 0 : -1}
                aria-label={
                  isExpandedOverlay ? "Minimize editor" : "Expand editor"
                }
                aria-expanded={isExpandedOverlay}
                onClick={() => {
                  playClickSound()
                  setMenuOpen(false)
                  setIsExpandedOverlay((prev) => !prev)
                  textareaRef.current?.focus()
                }}
                className="hit-area-44 relative z-10 col-start-3 row-start-1 flex size-7 cursor-pointer touch-manipulation items-center justify-center self-start justify-self-end rounded-full border-0 text-(--color-muted) transition-[background-color,color,transform] [transition-duration:180ms,180ms,460ms] [transition-timing-function:ease,ease,cubic-bezier(0.34,1.7,0.5,1)] hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] hover:text-(--color-fg) active:scale-[0.84] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                {isExpandedOverlay ? (
                  <Minimize2
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                ) : (
                  <Maximize2
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                )}
              </button>
            )}

            {showPlusButton ? (
              <button
                ref={plusButtonRef}
                type="button"
                disabled={disabled || !isOpen}
                tabIndex={isOpen ? 0 : -1}
                aria-label="Composer options"
                aria-haspopup={onPlusClick ? undefined : "menu"}
                aria-expanded={onPlusClick ? undefined : menuOpen}
                onClick={() => {
                  playClickSound()
                  if (onPlusClick) {
                    onPlusClick()
                  } else {
                    setMenuOpen((prev) => !prev)
                  }
                }}
                className={cn(
                  "hit-area-44 col-start-1 flex size-[30px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border-0 text-(--color-muted)",
                  isTwoTier ? "row-start-2" : "row-start-1",
                  "transition-[background-color,color,box-shadow,transform] [transition-duration:180ms,180ms,180ms,460ms] [transition-timing-function:ease,ease,ease,cubic-bezier(0.34,1.7,0.5,1)] hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] hover:text-(--color-fg) active:scale-[0.84] motion-reduce:transition-none motion-reduce:active:scale-100",
                  menuOpen && "bg-(--color-fg) text-(--color-bg) hover:bg-(--color-fg)/90 hover:text-(--color-bg)"
                )}
              >
                <Plus
                  aria-hidden="true"
                  strokeWidth={1.8}
                  className={cn(
                    "size-4 transition-transform duration-(--motion-dur-bounce) ease-(--motion-ease-bounce) motion-reduce:transition-none",
                    menuOpen && "rotate-45"
                  )}
                />
              </button>
            ) : (
              <span
                className={cn(
                  "col-start-1 w-2 shrink-0",
                  isTwoTier ? "row-start-2" : "row-start-1"
                )}
                aria-hidden="true"
              />
            )}

            <div
              className={cn(
                "col-start-3 flex shrink-0 items-center gap-1 justify-self-end",
                isTwoTier ? "row-start-2" : "row-start-1"
              )}
            >
              {isWebSearch && (
                <button
                  type="button"
                  disabled={disabled || !isOpen}
                  tabIndex={isOpen ? 0 : -1}
                  aria-label="Web search enabled (click to disable)"
                  aria-pressed={true}
                  onClick={() => {
                    playClickSound()
                    setWebSearch(false)
                    textareaRef.current?.focus()
                  }}
                  className="hit-area-44 flex size-[30px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--color-fg)_12%,transparent)] text-[#3b82f6] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-fg)_22%,transparent)] transition-[background-color,box-shadow,transform] [transition-duration:180ms,180ms,460ms] [transition-timing-function:ease,ease,cubic-bezier(0.34,1.7,0.5,1)] hover:bg-[color-mix(in_srgb,var(--color-fg)_18%,transparent)] active:scale-[0.84] dark:text-[#60a5fa] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Globe
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                </button>
              )}

              {showThinkToggle && (
                <button
                  type="button"
                  disabled={disabled || !isOpen}
                  tabIndex={isOpen ? 0 : -1}
                  aria-pressed={isThinking}
                  onClick={() => {
                    playClickSound()
                    setThinking(!isThinking)
                  }}
                  className={cn(
                    "hit-area-44 flex h-[30px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-full px-2.5 text-sm leading-none font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
                    isThinking
                      ? "bg-[color-mix(in_srgb,var(--color-fg)_14%,transparent)] text-(--color-fg) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-fg)_24%,transparent)]"
                      : "text-(--color-muted) hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] hover:text-(--color-fg)"
                  )}
                >
                  <Brain
                    aria-hidden="true"
                    strokeWidth={1.6}
                    className="size-4 shrink-0"
                  />
                  <span className="leading-none">Think</span>
                </button>
              )}

              <button
                type="button"
                disabled={!canSend || !isOpen}
                tabIndex={isOpen ? 0 : -1}
                aria-label={sendAriaLabel}
                onClick={() => {
                  handleSubmit()
                  textareaRef.current?.focus()
                }}
                className={cn(
                  "hit-area-44 flex size-[30px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border-0 bg-(--color-fg) text-(--color-bg)",
                  "transition-[transform,opacity,background-color] [transition-duration:460ms,160ms,160ms] [transition-timing-function:cubic-bezier(0.34,1.7,0.5,1),ease,ease] motion-reduce:transition-none",
                  "hover:opacity-90 active:not-disabled:scale-[0.84] motion-reduce:active:not-disabled:scale-100",
                  "disabled:cursor-default disabled:bg-(--color-surface-2) disabled:text-(--color-muted)",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-fg)/50"
                )}
              >
                <ArrowUp
                  aria-hidden="true"
                  strokeWidth={2}
                  className="size-4"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
)

ExpandingAiInput.displayName = "ExpandingAiInput"
