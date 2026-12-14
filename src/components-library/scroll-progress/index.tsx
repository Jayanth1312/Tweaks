import { useRef } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import type {
  ProgressGlow,
  ProgressSize,
  ProgressVariant,
} from "@/components/ui/progress"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function ScrollProgressShowcase({
  meta,
}: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<ProgressVariant>(
    meta.slug,
    "variant",
    "comet"
  )
  const [glow] = useTweakString<ProgressGlow>(meta.slug, "glow", "accent")
  const [size] = useTweakString<ProgressSize>(meta.slug, "size", "sm")
  const [showPercentage] = useTweakBoolean(meta.slug, "showPercentage", false)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      <ScrollProgress
        target={scrollRef}
        fixed={!showPercentage}
        variant={variant}
        glow={glow}
        size={size}
        showPercentage={showPercentage}
        showLabel={showPercentage}
        label="Scroll progress"
        className={showPercentage ? "mx-auto max-w-md px-4 pt-2 sm:px-0" : undefined}
      />

      <div
        ref={scrollRef}
        aria-label="Scrollable demonstration content"
        className="detail-preview-enter h-full w-full overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <section className="flex h-full w-full items-center justify-center pb-20 sm:pb-14">
          <p className="px-4 text-center text-2xl font-medium text-(--color-fg) select-none sm:text-4xl">
            Scroll down ↓
          </p>
        </section>
        <section className="flex h-full w-full items-center justify-center pb-20 sm:pb-14">
          <p className="px-4 text-center text-2xl font-medium text-(--color-fg) select-none sm:text-4xl">
            Scroll down ↓
          </p>
        </section>
        <section className="flex h-full w-full items-center justify-center pb-20 sm:pb-14">
          <p className="px-4 text-center text-2xl font-medium text-(--color-fg) select-none sm:text-4xl">
            Scroll down ↓
          </p>
        </section>
        <section className="flex h-full w-full items-center justify-center pb-20 sm:pb-14">
          <p className="px-4 text-center text-2xl font-medium text-(--color-fg) select-none sm:text-4xl">
            Scroll down ↓
          </p>
        </section>
        <section className="flex h-full w-full items-center justify-center pb-20 sm:pb-14">
          <p className="px-4 text-center text-2xl font-medium text-(--color-fg) select-none sm:text-4xl">
            Scroll up ↑
          </p>
        </section>
      </div>
    </div>
  )
}
