import { cn } from "@/lib/utils"

export const bottomBarButtonClass = cn(
  "detail-toolbar-btn flex shrink-0 cursor-pointer touch-manipulation items-center justify-center",
  "border-[0.5px] border-(--color-border) bg-(--color-bg) text-(--color-fg) backdrop-blur-sm",
  "shadow-[0_2px_10px_-2px_rgb(0_0_0/0.05)] dark:shadow-[0_4px_16px_-2px_rgb(0_0_0/0.35)]",
  "transition-[opacity,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out)",
  "hover:bg-(--color-surface) active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40",
  "motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)"
)

export const bottomBarIconButtonClass = cn(
  "squircle-corners flex shrink-0 cursor-pointer touch-manipulation items-center justify-center",
  "border-[0.5px] border-(--color-border) bg-(--color-bg) text-(--color-fg) backdrop-blur-sm",
  "shadow-[0_2px_10px_-2px_rgb(0_0_0/0.05)] dark:shadow-[0_4px_16px_-2px_rgb(0_0_0/0.35)]",
  "hover:bg-(--color-surface) disabled:pointer-events-none disabled:opacity-40",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent)",
  "h-10 w-10 rounded-[14px] max-[359px]:h-9 max-[359px]:w-9 max-[359px]:rounded-[12px] sm:h-11 sm:w-11 sm:rounded-[16px]"
)
