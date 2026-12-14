import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
} from "react"
import { File as FileIcon, ImagePlus, Trash2, Upload, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { springs } from "@/lib/motion-tokens"
import { playTickSound, playToastSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type UploadStatus = "uploading" | "complete" | "error"

export interface UploadFileItem {
  id: string
  file: File
  previewUrl?: string
  progress: number
  status: UploadStatus
  errorMessage?: string
}

export interface FileUploadProps {
  /** Maximum number of files allowed in the queue (default 6). */
  maxFiles?: number
  /** Maximum file size in bytes (default 5MB). */
  maxSizeBytes?: number
  /** Comma-separated accept attribute for the file picker. */
  accept?: string
  /** Optional custom uploader. Throw or reject to display the Error state. */
  onUpload?: (
    file: File,
    onProgress: (percent: number) => void
  ) => Promise<void>
  /** Fired whenever files change. */
  onFilesChange?: (files: UploadFileItem[]) => void
  /** Enables subtle sound feedback (default true). */
  sound?: boolean
  className?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`
}

function formatMaxSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024)
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)}MB`
  }
  return `${Math.round(bytes / 1024)}KB`
}

export function FileUpload({
  maxFiles = 6,
  maxSizeBytes = 5 * 1024 * 1024,
  accept,
  onUpload,
  onFilesChange,
  sound = true,
  className,
}: FileUploadProps) {
  const [items, setItems] = useState<UploadFileItem[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const reduceMotion = useReducedMotion() ?? false
  const inputRef = useRef<HTMLInputElement>(null)
  const timersRef = useRef<Map<string, number>>(new Map())
  const previewUrlsRef = useRef<Set<string>>(new Set())
  const dragDepthRef = useRef(0)
  const inputId = useId()

  useEffect(() => {
    onFilesChange?.(items)
  }, [items, onFilesChange])

  useEffect(() => {
    const timers = timersRef.current
    const urls = previewUrlsRef.current
    return () => {
      for (const timer of timers.values()) {
        window.clearInterval(timer)
      }
      timers.clear()
      for (const url of urls) {
        URL.revokeObjectURL(url)
      }
      urls.clear()
    }
  }, [])

  const updateItem = useCallback(
    (id: string, patch: Partial<UploadFileItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
      )
    },
    []
  )

  const runSimulatedUpload = useCallback(
    (id: string) => {
      let progress = 12
      updateItem(id, { progress })
      const intervalId = window.setInterval(() => {
        progress = Math.min(100, progress + Math.round(14 + Math.random() * 18))
        if (progress >= 100) {
          window.clearInterval(intervalId)
          timersRef.current.delete(id)
          updateItem(id, { progress: 100, status: "complete" })
          if (sound) playToastSound("success", 0.08)
        } else {
          updateItem(id, { progress })
        }
      }, 220)
      timersRef.current.set(id, intervalId)
    },
    [sound, updateItem]
  )

  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList)
      if (incoming.length === 0) return

      setItems((prev) => {
        const remainingSlots = Math.max(0, maxFiles - prev.length)
        if (remainingSlots === 0) {
          if (sound) playToastSound("warning", 0.1)
          return prev
        }

        const accepted = incoming.slice(0, remainingSlots)
        const nextItems: UploadFileItem[] = accepted.map((file) => {
          const id = `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`
          const isImage = file.type.startsWith("image/")
          const previewUrl = isImage ? URL.createObjectURL(file) : undefined
          if (previewUrl) previewUrlsRef.current.add(previewUrl)

          const tooLarge = file.size > maxSizeBytes
          if (tooLarge) {
            if (sound) playToastSound("error", 0.1)
            return {
              id,
              file,
              previewUrl,
              progress: 0,
              status: "error" as const,
              errorMessage: `Exceeds ${formatMaxSize(maxSizeBytes)}`,
            }
          }

          return {
            id,
            file,
            previewUrl,
            progress: 0,
            status: "uploading" as const,
          }
        })

        queueMicrotask(() => {
          for (const entry of nextItems) {
            if (entry.status !== "uploading") continue
            if (onUpload) {
              onUpload(entry.file, (pct) => {
                updateItem(entry.id, {
                  progress: Math.max(0, Math.min(100, pct)),
                })
              })
                .then(() => {
                  updateItem(entry.id, { progress: 100, status: "complete" })
                  if (sound) playToastSound("success", 0.08)
                })
                .catch((err: unknown) => {
                  updateItem(entry.id, {
                    status: "error",
                    errorMessage:
                      err instanceof Error ? err.message : "Upload failed",
                  })
                  if (sound) playToastSound("error", 0.1)
                })
            } else {
              runSimulatedUpload(entry.id)
            }
          }
        })

        if (sound) playTickSound(0.08, 1.25)
        return [...prev, ...nextItems]
      })
    },
    [maxFiles, maxSizeBytes, onUpload, runSimulatedUpload, sound, updateItem]
  )

  const removeFile = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer !== undefined) {
      window.clearInterval(timer)
      timersRef.current.delete(id)
    }
    setItems((prev) => {
      const target = prev.find((i) => i.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
        previewUrlsRef.current.delete(target.previewUrl)
      }
      return prev.filter((i) => i.id !== id)
    })
  }, [])

  const removeAll = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      window.clearInterval(timer)
    }
    timersRef.current.clear()
    setItems((prev) => {
      for (const item of prev) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl)
          previewUrlsRef.current.delete(item.previewUrl)
        }
      }
      return []
    })
  }, [])

  const openPicker = () => {
    inputRef.current?.click()
  }

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragDepthRef.current += 1
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      setIsDragging(false)
    }
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragDepthRef.current = 0
    setIsDragging(false)
    if (e.dataTransfer.files?.length) {
      addFiles(e.dataTransfer.files)
    }
  }

  const atLimit = items.length >= maxFiles

  return (
    <div
      data-slot="file-upload"
      data-dragging={isDragging || undefined}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        "squircle-corners relative w-full max-w-md rounded-[22px] border border-dashed p-4 transition-colors duration-200",
        isDragging
          ? "border-(--color-accent) bg-(--color-accent)/[0.04]"
          : "border-(--color-border-strong) bg-(--color-bg)",
        className
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) {
            addFiles(e.target.files)
          }
          e.target.value = ""
        }}
      />

      {items.length === 0 ? (
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { scale: isDragging ? 1.02 : 1 }
          }
          transition={springs.overshoot}
          className="flex flex-col items-center justify-center px-4 py-8 text-center"
        >
          <div className="mb-3 flex size-11 items-center justify-center rounded-full border-[0.5px] border-(--color-border) bg-(--color-surface) text-(--color-muted)">
            <ImagePlus className="size-4.5" strokeWidth={1.6} aria-hidden="true" />
          </div>
          <p className="text-sm font-medium text-(--color-fg)">
            Drop your files here
          </p>
          <p className="mt-1 text-xs text-(--color-muted)">
            Max {maxFiles} files · Up to {formatMaxSize(maxSizeBytes)}
          </p>
          <Button
            variant="outline"
            size="md"
            hoverSound={sound}
            onClick={openPicker}
            className="mt-4"
          >
            <Upload className="size-3.5 text-(--color-muted)" aria-hidden="true" />
            <span>Select files</span>
          </Button>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-(--color-fg) tabular-nums">
              Files ({items.length})
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                hoverSound={sound}
                onClick={openPicker}
                disabled={atLimit}
              >
                <Upload className="size-3.5 text-(--color-muted)" aria-hidden="true" />
                <span>Add files</span>
              </Button>
              <Button
                variant="soft"
                size="sm"
                hoverSound={sound}
                onClick={removeAll}
              >
                <Trash2 className="size-3.5 text-(--color-muted)" aria-hidden="true" />
                <span>Remove all</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout={!reduceMotion}
                  initial={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8, scale: 0.97 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96, transition: { duration: 0.14 } }
                  }
                  transition={reduceMotion ? { duration: 0 } : springs.overshoot}
                  className="squircle-corners rounded-[14px] border-[0.5px] border-(--color-border) bg-(--color-showcase-card) p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="squircle-corners flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[9px] border-[0.5px] border-(--color-border) bg-(--color-surface-2)">
                      {item.previewUrl ? (
                        <img
                          src={item.previewUrl}
                          alt={item.file.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <FileIcon
                          className="size-4 text-(--color-muted)"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-(--color-fg)">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-(--color-muted) tabular-nums">
                        {formatBytes(item.file.size)}
                        {item.errorMessage ? ` · ${item.errorMessage}` : ""}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      hoverSound={sound}
                      onClick={() => removeFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="text-(--color-muted) hover:text-(--color-fg)"
                    >
                      <X className="size-3.5" />
                    </Button>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--color-surface-2)">
                      <motion.div
                        initial={false}
                        animate={{
                          width: `${item.status === "error" ? 100 : item.progress}%`,
                        }}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 260, damping: 28 }
                        }
                        className={cn(
                          "h-full rounded-full",
                          item.status === "error"
                            ? "bg-(--color-error)/65"
                            : item.status === "complete"
                              ? "bg-(--color-success)"
                              : "bg-(--color-fg)"
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-xs tabular-nums",
                        item.status === "error"
                          ? "text-(--color-error)"
                          : item.status === "complete"
                            ? "text-(--color-success)"
                            : "text-(--color-muted)"
                      )}
                    >
                      {item.status === "error"
                        ? "Error"
                        : item.status === "complete"
                          ? "Uploaded"
                          : `${item.progress}%`}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  )
}
