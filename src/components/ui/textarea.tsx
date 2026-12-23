import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

export function Textarea({
  autoGrow,
  className,
  rows = 4,
  ...props
}: ComponentProps<"textarea"> & { autoGrow?: boolean }) {
  return (
    <textarea
      rows={rows}
      className={cn(
        "squircle-corners block w-full rounded-[12px] px-3.5 py-2.5 text-base leading-6 text-(--color-fg) outline-none placeholder:text-(--color-subtle) disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm",
        "[--textarea-stroke:var(--color-border-strong)] [--textarea-halo:transparent]",
        "shadow-[inset_0_0_0_1.5px_var(--textarea-error-stroke,var(--textarea-stroke)),0_0_0_3px_var(--textarea-halo)]",
        "enabled:hover:not-focus:bg-(--color-fg)/2 enabled:hover:not-focus:[--textarea-stroke:var(--color-muted)]",
        "focus:bg-(--color-fg)/5 focus:[--textarea-stroke:color-mix(in_srgb,var(--color-fg)_42%,transparent)] focus:[--textarea-halo:color-mix(in_srgb,var(--color-fg)_8%,transparent)]",
        "aria-invalid:[--textarea-error-stroke:var(--color-error)] aria-invalid:focus:[--textarea-halo:color-mix(in_srgb,var(--color-error)_14%,transparent)]",
        "motion-safe:[transition:transform_var(--motion-dur-bounce)_var(--motion-ease-bounce),background-color_220ms_ease,box-shadow_220ms_ease]",
        "motion-safe:enabled:active:[transform:scaleX(1.012)_scaleY(0.96)]",
        autoGrow ? "max-h-72 min-h-28 resize-none [field-sizing:content]" : "resize-y",
        className,
      )}
      {...props}
    />
  )
}
