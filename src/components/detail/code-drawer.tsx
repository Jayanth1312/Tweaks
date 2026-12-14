import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react"
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
} from "motion/react"
import { Check } from "runeicons-react/icons/Check"
import { ChevronLeft } from "runeicons-react/icons/ChevronLeft"
import { Copy } from "runeicons-react/icons/Copy"
import type { ComponentFile, ComponentMeta } from "@/components-library/registry"
import { cn } from "@/lib/utils"
import { CodeSnippet } from "./code-snippet"

function DrawerCopyButton({
  value,
  tabIndex = 0,
}: {
  value: string
  tabIndex?: number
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
      // Ignore clipboard permission errors
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      tabIndex={tabIndex}
      aria-label={copied ? "Copied" : "Copy code"}
      className="squircle-corners hit-area-44 flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[10px] border-0 bg-transparent p-1.5 text-(--color-muted) hover:bg-(--color-surface-2) hover:text-(--color-fg)"
      title="Copy code"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="flex items-center justify-center text-(--color-success) motion-reduce:transition-none"
          >
            <Check size={16} />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="flex items-center justify-center motion-reduce:transition-none"
          >
            <Copy size={16} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

interface CodeDrawerProps {
  open: boolean
  onClose: () => void
  item?: ComponentMeta
}

function getFileName(pathString: string) {
  return pathString.split("/").pop() || pathString
}

export function CodeDrawer({ open, onClose, item }: CodeDrawerProps) {
  const dragControls = useDragControls()
  const reduceMotion = useReducedMotion() ?? false
  const [files, setFiles] = useState<ComponentFile[]>([])
  const [selectedFileIndex, setSelectedFileIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const loadedSlugRef = useRef<string | null>(null)
  const tabLayoutId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    if (!open || !item?.loadFiles) return
    if (loadedSlugRef.current === item.slug && files.length > 0) return

    let cancelled = false
    setLoading(true)
    setSelectedFileIndex(0)

    item
      .loadFiles()
      .then((loaded) => {
        if (!cancelled) {
          setFiles(loaded)
          loadedSlugRef.current = item.slug
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFiles([
            {
              path: `${item.slug}.tsx`,
              content: "// Unable to load source.",
            },
          ])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, item, files.length])

  const selectedFile = files[selectedFileIndex] || files[0]
  const code = selectedFile?.content || ""
  const filename = selectedFile ? getFileName(selectedFile.path) : "code.tsx"

  const handleDownload = () => {
    if (!code) return
    const blob = new Blob([code], { type: "text/typescript" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const moveTabFocus = (index: number) => {
    setSelectedFileIndex(index)
    tabRefs.current[index]?.focus()
  }

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (files.length <= 1) return
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault()
        moveTabFocus((selectedFileIndex + 1) % files.length)
        break
      case "ArrowLeft":
        event.preventDefault()
        moveTabFocus((selectedFileIndex - 1 + files.length) % files.length)
        break
      case "Home":
        event.preventDefault()
        moveTabFocus(0)
        break
      case "End":
        event.preventDefault()
        moveTabFocus(files.length - 1)
        break
      default:
        break
    }
  }

  return (
    <motion.div
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.4 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 120) onClose()
      }}
      initial={false}
      animate={{ y: open ? "0%" : "110%" }}
      transition={
        reduceMotion
          ? { duration: 0.01 }
          : { type: "spring", stiffness: 280, damping: 32 }
      }
      aria-hidden={!open}
      className={cn(
        "absolute inset-0 z-20 flex h-full flex-col overflow-hidden rounded-[inherit]",
        "border-0 shadow-none"
      )}
      style={{
        ["--detail-code-bg" as string]: "var(--color-panel)",
        backgroundColor: "var(--color-panel)",
      }}
    >
      <div
        className="flex w-full shrink-0 cursor-row-resize touch-none justify-center pt-3 pb-1 select-none"
        onPointerDown={(e) => dragControls.start(e)}
      >
        <div className="h-1 w-10 rounded-full bg-(--color-muted) opacity-30" />
      </div>

      <div className="flex shrink-0 flex-col pt-1 select-none">
        <div className="flex items-center justify-between px-4 pb-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              onClose()
            }}
            tabIndex={open ? 0 : -1}
            className="hit-area-44 flex cursor-pointer touch-manipulation items-center gap-2 border-0 bg-transparent p-0 text-sm font-normal text-(--color-muted) hover:text-(--color-fg)"
          >
            <ChevronLeft size={16} />
            <span>Source Code</span>
          </button>
        </div>

        {(files.length > 0 || (code && !loading)) && (
          <div className="mt-1 flex items-center justify-between gap-3 px-4 pb-2 sm:px-6">
            <div className="relative min-w-0 flex-1">
              <div
                role="tablist"
                aria-label="Source files"
                className="no-scrollbar flex w-full items-center justify-start gap-1 overflow-x-auto pe-8"
                onKeyDown={handleTabKeyDown}
              >
                {files.map((file, index) => {
                  const displayName = getFileName(file.path)
                  const isActive = selectedFileIndex === index
                  return (
                    <button
                      key={file.path}
                      ref={(el) => {
                        tabRefs.current[index] = el
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={open ? (isActive ? 0 : -1) : -1}
                      onClick={() => {
                        setSelectedFileIndex(index)
                      }}
                      className={cn(
                        "squircle-corners relative min-h-9 shrink-0 cursor-pointer touch-manipulation whitespace-nowrap rounded-[10px] border-0 bg-transparent px-3 py-1.5 text-xs font-normal focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                        "text-(--color-muted) hover:text-(--color-fg)",
                        isActive && "text-(--color-fg)"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`${tabLayoutId}-active-code-tab`}
                          className="squircle-corners absolute inset-0 -z-10 rounded-[10px] bg-(--color-surface-2)"
                          transition={
                            reduceMotion
                              ? { duration: 0.01 }
                              : { type: "spring", stiffness: 500, damping: 30 }
                          }
                        />
                      )}
                      {displayName}
                    </button>
                  )
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 bottom-0 w-8"
                style={{
                  background:
                    "linear-gradient(to left, var(--color-panel) 25%, transparent)",
                }}
              />
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!code || loading}
                tabIndex={open ? 0 : -1}
                className="hit-area-44 flex cursor-pointer touch-manipulation items-center gap-1.5 border-0 bg-transparent p-0 text-xs text-(--color-muted) hover:text-(--color-fg) disabled:cursor-not-allowed disabled:opacity-50"
                title="Download source file"
              >
                <svg
                  aria-hidden="true"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                <span className="hidden font-mono sm:inline">{filename}</span>
              </button>
              {code && !loading && (
                <DrawerCopyButton value={code} tabIndex={open ? 0 : -1} />
              )}
            </div>
          </div>
        )}
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-2 py-4 select-text">
        {loading ? (
          <pre className="px-4 font-mono text-[13px] text-(--color-muted) sm:px-6">
            <code>Loading...</code>
          </pre>
        ) : code ? (
          <CodeSnippet code={code} />
        ) : (
          <pre className="px-4 font-mono text-[13px] text-(--color-muted) sm:px-6">
            <code>{"// No code loaded."}</code>
          </pre>
        )}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16"
        style={{
          background:
            "linear-gradient(to top, var(--color-panel) 30%, transparent)",
        }}
      />
    </motion.div>
  )
}
