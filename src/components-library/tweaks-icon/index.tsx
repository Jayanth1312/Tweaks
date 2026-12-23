import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { TweaksIcon } from "@/components/ui/tweaks-icon"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export default function TweaksIconShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [locked, setLocked] = useState(false)
  const [accent, setAccent] = useState(false)

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-6 pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="detail-preview-enter flex h-full w-full flex-col items-center justify-center gap-8 p-6 pb-20">
      {/* Main hero comparison: Animated vs Static */}
      <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="squircle-corners flex flex-col items-center justify-between gap-4 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-6">
          <span className="font-mono text-[11px] tracking-[0.04em] text-(--color-muted) uppercase">
            Animated
          </span>
          <div className="flex h-28 items-center justify-center">
            <TweaksIcon
              size="xl"
              animated
              accent={accent}
              label="Animated Tweaks icon"
            />
          </div>
          <span className="font-mono text-[11px] text-(--color-subtle)">
            hover or click to snap
          </span>
        </div>

        <div className="squircle-corners flex flex-col items-center justify-between gap-4 rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-6">
          <span className="font-mono text-[11px] tracking-[0.04em] text-(--color-muted) uppercase">
            Static icon
          </span>
          <div className="flex h-28 items-center justify-center">
            <TweaksIcon
              size="xl"
              animated={false}
              assembled={locked}
              interactive={false}
              accent={accent}
              label="Static Tweaks icon"
            />
          </div>
          <span className="font-mono text-[11px] text-(--color-subtle)">
            {locked ? "4 pieces locked" : "3 combined + 1 incoming"}
          </span>
        </div>
      </div>

      {/* Quick inspection controls + real browser tab scale preview */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="squircle-corners inline-flex items-center gap-1 rounded-[12px] border-[0.5px] border-(--color-border) bg-(--color-surface) p-1">
          <button
            type="button"
            onClick={() => {
              playClickSound()
              setLocked(false)
            }}
            className={cn(
              "cursor-pointer rounded-[8px] px-2.5 py-1 font-mono text-[11px] transition-colors",
              !locked
                ? "bg-(--color-bg) text-(--color-fg)"
                : "text-(--color-muted) hover:text-(--color-fg)"
            )}
          >
            Poised
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound()
              setLocked(true)
            }}
            className={cn(
              "cursor-pointer rounded-[8px] px-2.5 py-1 font-mono text-[11px] transition-colors",
              locked
                ? "bg-(--color-bg) text-(--color-fg)"
                : "text-(--color-muted) hover:text-(--color-fg)"
            )}
          >
            Locked
          </button>
        </div>

        <div className="squircle-corners inline-flex items-center gap-1 rounded-[12px] border-[0.5px] border-(--color-border) bg-(--color-surface) p-1">
          <button
            type="button"
            onClick={() => {
              playClickSound()
              setAccent(false)
            }}
            className={cn(
              "cursor-pointer rounded-[8px] px-2.5 py-1 font-mono text-[11px] transition-colors",
              !accent
                ? "bg-(--color-bg) text-(--color-fg)"
                : "text-(--color-muted) hover:text-(--color-fg)"
            )}
          >
            Mono
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound()
              setAccent(true)
            }}
            className={cn(
              "cursor-pointer rounded-[8px] px-2.5 py-1 font-mono text-[11px] transition-colors",
              accent
                ? "bg-(--color-bg) text-(--color-fg)"
                : "text-(--color-muted) hover:text-(--color-fg)"
            )}
          >
            Accent
          </button>
        </div>

        {/* Simulated browser tab at 16px & 32px favicon scale */}
        <div className="squircle-corners inline-flex items-center gap-2.5 rounded-[12px] border-[0.5px] border-(--color-border) bg-(--color-surface) px-3 py-1.5">
          <TweaksIcon
            size="sm"
            animated={false}
            assembled={locked}
            interactive={false}
            accent={accent}
            className="size-4"
            label="16px tab icon preview"
          />
          <span className="text-[12px] text-(--color-fg)">
            Tweaks - Components & Pages
          </span>
          <span className="font-mono text-[10px] text-(--color-subtle) tabular-nums">
            16px
          </span>
          <span className="h-3 w-px bg-(--color-border)" aria-hidden="true" />
          <TweaksIcon
            size="sm"
            animated={false}
            assembled={locked}
            interactive={false}
            accent={accent}
            className="size-7"
            label="28px icon preview"
          />
        </div>
      </div>
    </div>
  )
}
