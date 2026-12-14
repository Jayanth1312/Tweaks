import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from "@/components/ui/accordion"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function AccordionShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<AccordionProps["variant"]>>(
    meta.slug,
    "variant",
    "flush"
  )
  const [type] = useTweakString<NonNullable<AccordionProps["type"]>>(
    meta.slug,
    "type",
    "single"
  )
  const [collapsible] = useTweakBoolean(meta.slug, "collapsible", true)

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
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <div className="w-full max-w-md">
        <Accordion
          key={type}
          variant={variant}
          type={type}
          collapsible={collapsible}
          defaultValue={type === "multiple" ? ["concentric"] : "concentric"}
        >
          <AccordionItem value="concentric">
            <AccordionTrigger>Concentric squircle geometry</AccordionTrigger>
            <AccordionContent>
              Every nested surface subtracts its container padding and border
              width from the outer radius so corners share a single focal center.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="motion">
            <AccordionTrigger>Spring-driven disclosure</AccordionTrigger>
            <AccordionContent>
              Height and opacity animate together with a moderate spring curve,
              while the plus glyph rotates 45 degrees into a close mark.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="a11y">
            <AccordionTrigger>Accessible by default</AccordionTrigger>
            <AccordionContent>
              Wired with aria-expanded, aria-controls, and region landmarks,
              respecting prefers-reduced-motion automatically.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  )
}
