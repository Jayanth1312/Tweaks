import * as React from "react"
import { AlertTriangle, Info, Loader2, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import {
  Toaster as SonnerToaster,
  toast as sonnerToast,
  useSonner,
  type ExternalToast,
  type ToasterProps as SonnerToasterProps,
} from "sonner"
import { useMounted } from "@/hooks/use-mounted"
import { springs } from "@/lib/motion-tokens"
import {
  playClickSound,
  playToastSound,
  type ToastSoundVariant,
} from "@/lib/sound"
import { cn } from "@/lib/utils"

function useDomTheme(): "light" | "dark" {
  const mounted = useMounted()
  const [theme, setTheme] = React.useState<"light" | "dark">("light")

  React.useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    const sync = () => {
      setTheme(root.classList.contains("dark") ? "dark" : "light")
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [mounted])

  return theme
}

function mapToastTypeToSound(type?: string): ToastSoundVariant {
  switch (type) {
    case "success":
      return "success"
    case "info":
      return "info"
    case "warning":
      return "warning"
    case "error":
      return "error"
    case "loading":
      return "loading"
    default:
      return "default"
  }
}

function SonnerSoundObserver({
  sound,
  toasterId,
}: {
  sound: boolean
  toasterId?: string
}) {
  const { toasts } = useSonner()
  const seenTypesRef = React.useRef<Map<string | number, string | undefined>>(
    new Map()
  )

  React.useEffect(() => {
    const activeIds = new Set<string | number>()

    for (const t of toasts) {
      if (toasterId && t.toasterId && t.toasterId !== toasterId) continue
      activeIds.add(t.id)

      if ("delete" in t && t.delete) continue

      const prevType = seenTypesRef.current.get(t.id)
      const isNew = !seenTypesRef.current.has(t.id)
      const typeChanged = prevType !== t.type

      if (isNew || typeChanged) {
        seenTypesRef.current.set(t.id, t.type)
        if (sound) {
          playToastSound(mapToastTypeToSound(t.type))
        }
      }
    }

    for (const id of seenTypesRef.current.keys()) {
      if (!activeIds.has(id)) {
        seenTypesRef.current.delete(id)
      }
    }
  }, [toasts, sound, toasterId])

  return null
}

function AnimatedSuccessIcon() {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scale: 0.65, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={prefersReducedMotion ? { duration: 0.01 } : springs.bouncy}
      className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-(--color-success)/15 text-(--color-success)"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className="size-3"
        aria-hidden="true"
      >
        <motion.path
          d="M3.5 8.5L6.5 11.5L12.5 5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.24, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>
    </motion.span>
  )
}

function AnimatedErrorIcon() {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scale: 0.72, opacity: 0 }}
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { scale: 1, opacity: 1, x: [0, -2.5, 2.5, -1.2, 0] }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
      }
      className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-(--color-error)/15 text-(--color-error)"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className="size-3"
        aria-hidden="true"
      >
        <motion.path
          d="M5 5L11 11M11 5L5 11"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.2, delay: 0.04, ease: [0.22, 1, 0.36, 1] }
          }
        />
      </svg>
    </motion.span>
  )
}

function AnimatedWarningIcon() {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { scale: [0.7, 1.08, 1], opacity: 1 }
      }
      transition={prefersReducedMotion ? { duration: 0.01 } : springs.bouncy}
      className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400"
    >
      <AlertTriangle className="size-3" strokeWidth={2.2} aria-hidden="true" />
    </motion.span>
  )
}

function AnimatedInfoIcon() {
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={prefersReducedMotion ? { duration: 0.01 } : springs.bouncy}
      className="inline-flex size-4.5 shrink-0 items-center justify-center rounded-full bg-(--color-fg)/10 text-(--color-fg)"
    >
      <Info className="size-3" strokeWidth={2.2} aria-hidden="true" />
    </motion.span>
  )
}

function AnimatedLoadingIcon() {
  return (
    <span className="inline-flex size-4.5 shrink-0 items-center justify-center text-(--color-muted)">
      <Loader2
        className="size-3.5 animate-spin motion-reduce:animate-none"
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  )
}

export interface ToasterProps extends SonnerToasterProps {
  /** Plays subtle Web Audio feedback sounds when toasts appear or transition (default true). */
  sound?: boolean
}

function Toaster({
  sound = true,
  theme: controlledTheme,
  className,
  style,
  toastOptions,
  icons,
  position = "bottom-right",
  gap = 10,
  ...props
}: ToasterProps) {
  const domTheme = useDomTheme()
  const resolvedTheme = controlledTheme ?? domTheme

  return (
    <>
      <style>{`
        [data-sonner-toaster].tweak-sonner [data-sonner-toast] {
          corner-shape: squircle;
          transition:
            transform 380ms cubic-bezier(0.22, 1.14, 0.36, 1),
            opacity 260ms cubic-bezier(0.22, 1, 0.36, 1),
            height 320ms cubic-bezier(0.22, 1, 0.36, 1),
            filter 240ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 180ms ease;
          box-shadow:
            0 2px 6px rgb(0 0 0 / 0.05),
            0 12px 28px -6px rgb(0 0 0 / 0.12);
        }
        .dark [data-sonner-toaster].tweak-sonner [data-sonner-toast] {
          box-shadow:
            0 0 0 0.5px var(--color-border-strong),
            0 16px 36px -8px rgb(0 0 0 / 0.65);
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast]:not([data-mounted="true"]) {
          filter: blur(3px);
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast][data-mounted="true"] {
          filter: blur(0px);
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast][data-removed="true"] {
          filter: blur(2px);
          transition:
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 180ms ease-out,
            filter 180ms ease-out;
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast][data-styled="true"] {
          padding: 12px 14px;
          gap: 10px;
          border-radius: 16px;
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast] [data-icon] {
          margin: 0;
          width: 18px;
          height: 18px;
          align-self: center;
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast] [data-close-button] {
          corner-shape: squircle;
          transition:
            background-color 140ms ease,
            color 140ms ease,
            transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        [data-sonner-toaster].tweak-sonner [data-sonner-toast] [data-close-button]:active {
          transform: translate(-35%, -35%) scale(0.9);
        }
        @media (prefers-reduced-motion: reduce) {
          [data-sonner-toaster].tweak-sonner [data-sonner-toast],
          [data-sonner-toaster].tweak-sonner [data-sonner-toast]:not([data-mounted="true"]),
          [data-sonner-toaster].tweak-sonner [data-sonner-toast][data-removed="true"] {
            filter: none !important;
            transition: opacity 10ms linear !important;
          }
        }
      `}</style>
      <SonnerSoundObserver sound={sound} toasterId={props.id} />
      <SonnerToaster
        theme={resolvedTheme}
        position={position}
        gap={gap}
        className={cn("tweak-sonner toaster group font-sans", className)}
        style={
          {
            "--normal-bg": "var(--color-panel-float)",
            "--normal-text": "var(--color-fg)",
            "--normal-border": "var(--color-border-strong)",
            "--success-bg": "var(--color-panel-float)",
            "--success-text": "var(--color-fg)",
            "--success-border":
              "color-mix(in srgb, var(--color-success) 32%, var(--color-border))",
            "--info-bg": "var(--color-panel-float)",
            "--info-text": "var(--color-fg)",
            "--info-border": "var(--color-border-strong)",
            "--warning-bg": "var(--color-panel-float)",
            "--warning-text": "var(--color-fg)",
            "--warning-border":
              "color-mix(in srgb, #f59e0b 35%, var(--color-border))",
            "--error-bg": "var(--color-panel-float)",
            "--error-text": "var(--color-fg)",
            "--error-border":
              "color-mix(in srgb, var(--color-error) 35%, var(--color-border))",
            "--border-radius": "16px",
            ...style,
          } as React.CSSProperties
        }
        icons={{
          success: <AnimatedSuccessIcon />,
          info: <AnimatedInfoIcon />,
          warning: <AnimatedWarningIcon />,
          error: <AnimatedErrorIcon />,
          loading: <AnimatedLoadingIcon />,
          close: <X className="size-3.5" aria-hidden="true" />,
          ...icons,
        }}
        toastOptions={{
          ...toastOptions,
          classNames: {
            toast: cn(
              "squircle-corners font-sans bg-(--color-panel-float) text-(--color-fg) border border-(--color-border-strong)/80",
              toastOptions?.classNames?.toast
            ),
            title: cn(
              "text-[13px] font-medium tracking-[-0.01em] text-(--color-fg)",
              toastOptions?.classNames?.title
            ),
            description: cn(
              "!text-[12px] !leading-snug !text-(--color-muted)",
              toastOptions?.classNames?.description
            ),
            actionButton: cn(
              "squircle-corners !rounded-[8px] !bg-(--color-fg) !px-2.5 !py-1 !text-xs !font-medium !text-(--color-bg) transition-transform active:scale-[0.96] cursor-pointer",
              toastOptions?.classNames?.actionButton
            ),
            cancelButton: cn(
              "squircle-corners !rounded-[8px] !border !border-(--color-border) !bg-(--color-surface) !px-2.5 !py-1 !text-xs !font-medium !text-(--color-fg) transition-transform active:scale-[0.96] cursor-pointer",
              toastOptions?.classNames?.cancelButton
            ),
            closeButton: cn(
              "squircle-corners !border-(--color-border-strong) !bg-(--color-panel-float) !text-(--color-muted) hover:!bg-(--color-surface-2) hover:!text-(--color-fg)",
              toastOptions?.classNames?.closeButton
            ),
            ...toastOptions?.classNames,
          },
        }}
        {...props}
      />
    </>
  )
}

function wrapActionWithSound(
  action: ExternalToast["action"],
  onClickSound: () => void
): ExternalToast["action"] {
  if (
    !action ||
    typeof action !== "object" ||
    !("onClick" in action) ||
    typeof action.onClick !== "function"
  ) {
    return action
  }
  const orig = action.onClick
  return {
    ...action,
    onClick: (e) => {
      onClickSound()
      orig(e)
    },
  }
}

function enhanceOptions(data?: ExternalToast): ExternalToast | undefined {
  if (!data) return data
  return {
    ...data,
    action: wrapActionWithSound(data.action, () => playClickSound()),
    cancel: wrapActionWithSound(data.cancel, () => playToastSound("dismiss")),
  }
}

type ToastCallable = typeof sonnerToast

const toast: ToastCallable = Object.assign(
  (message: Parameters<ToastCallable>[0], data?: ExternalToast) =>
    sonnerToast(message, enhanceOptions(data)),
  {
    success: (
      message: Parameters<ToastCallable["success"]>[0],
      data?: ExternalToast
    ) => sonnerToast.success(message, enhanceOptions(data)),
    info: (
      message: Parameters<ToastCallable["info"]>[0],
      data?: ExternalToast
    ) => sonnerToast.info(message, enhanceOptions(data)),
    warning: (
      message: Parameters<ToastCallable["warning"]>[0],
      data?: ExternalToast
    ) => sonnerToast.warning(message, enhanceOptions(data)),
    error: (
      message: Parameters<ToastCallable["error"]>[0],
      data?: ExternalToast
    ) => sonnerToast.error(message, enhanceOptions(data)),
    custom: (
      jsx: Parameters<ToastCallable["custom"]>[0],
      data?: ExternalToast
    ) => sonnerToast.custom(jsx, enhanceOptions(data)),
    message: (
      message: Parameters<ToastCallable["message"]>[0],
      data?: ExternalToast
    ) => sonnerToast.message(message, enhanceOptions(data)),
    loading: (
      message: Parameters<ToastCallable["loading"]>[0],
      data?: ExternalToast
    ) => sonnerToast.loading(message, enhanceOptions(data)),
    promise: sonnerToast.promise,
    dismiss: (id?: string | number) => {
      playToastSound("dismiss")
      return sonnerToast.dismiss(id)
    },
    getHistory: sonnerToast.getHistory,
    getToasts: sonnerToast.getToasts,
  }
)

export { Toaster, toast, useSonner }
export type { ExternalToast }
