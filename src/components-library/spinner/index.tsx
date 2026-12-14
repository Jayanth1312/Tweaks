import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import {
  Spinner,
  type SpinnerSize,
  type SpinnerSpeed,
  type SpinnerVariant,
} from "@/components/ui/spinner"
import type { ComponentShowcaseProps } from "@/components-library/registry"

const FEATURED_SPINNERS: { variant: SpinnerVariant; label: string }[] = [
  { variant: "helix", label: "helix" },
  { variant: "newton-cradle", label: "newton-cradle" },
  { variant: "cipher", label: "cipher" },
  { variant: "default", label: "Default" },
]

export default function SpinnerShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<"featured" | SpinnerVariant>(
    meta.slug,
    "variant",
    "featured"
  )
  const [size] = useTweakString<Exclude<SpinnerSize, number>>(
    meta.slug,
    "size",
    "xl"
  )
  const [speed] = useTweakString<Exclude<SpinnerSpeed, number>>(
    meta.slug,
    "speed",
    "normal"
  )

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const items =
    variant === "featured"
      ? FEATURED_SPINNERS
      : [{ variant, label: variant }]

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 md:gap-20">
        {items.map((item) => (
          <div
            key={item.variant}
            className="flex flex-col items-center gap-4"
          >
            <div className="flex size-14 items-center justify-center text-(--color-fg)">
              <Spinner
                variant={item.variant}
                size={size}
                speed={speed}
                label={`${item.label} spinner`}
              />
            </div>
            <span className="font-mono text-xs text-(--color-muted)">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
