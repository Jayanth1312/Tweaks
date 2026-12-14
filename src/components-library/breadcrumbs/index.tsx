import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import {
  BreadcrumbItem,
  BreadcrumbLink,
  Breadcrumbs,
  type BreadcrumbsProps,
} from "@/components/ui/breadcrumbs"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function BreadcrumbsShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<BreadcrumbsProps["variant"]>>(
    meta.slug,
    "variant",
    "minimal"
  )
  const [separatorVariant] = useTweakString<
    NonNullable<BreadcrumbsProps["separatorVariant"]>
  >(meta.slug, "separatorVariant", "chevron")
  const [maxItems] = useTweakString(meta.slug, "maxItems", "all")

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const parsedMaxItems = maxItems === "all" ? undefined : Number(maxItems)

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <Breadcrumbs
        key={maxItems}
        variant={variant}
        separatorVariant={separatorVariant}
        maxItems={parsedMaxItems}
      >
        <BreadcrumbLink href="#home" onClick={(e) => e.preventDefault()}>
          Home
        </BreadcrumbLink>
        <BreadcrumbLink href="#components" onClick={(e) => e.preventDefault()}>
          Components
        </BreadcrumbLink>
        <BreadcrumbLink href="#navigation" onClick={(e) => e.preventDefault()}>
          Navigation
        </BreadcrumbLink>
        <BreadcrumbItem current>Breadcrumbs</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  )
}
