import { useRef } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import {
  useTweakBoolean,
  useTweakNumber,
  useTweakString,
} from "@/components/detail/tweaks-config"
import { CreditCard, type CreditCardVendor } from "@/components/ui/credit-card"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function CreditCardShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [vendor] = useTweakString<CreditCardVendor>(meta.slug, "vendor", "visa")
  const [issuer] = useTweakString(meta.slug, "issuer", "Untitled.")
  const [holderName] = useTweakString(meta.slug, "holderName", "JOHN DOE")
  const [maxTilt] = useTweakNumber(meta.slug, "maxTilt", 14)
  const [contactless] = useTweakBoolean(meta.slug, "contactless", true)
  const stageRef = useRef<HTMLDivElement | null>(null)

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
    <div
      ref={stageRef}
      className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-8 sm:pb-24"
    >
      <CreditCard
        vendor={vendor}
        issuer={issuer || "Untitled."}
        holderName={holderName || "JOHN DOE"}
        maxTilt={maxTilt}
        contactless={contactless}
        expiry="06/28"
        cardNumber="1234 1234 1234 1234"
        trackingRef={stageRef}
      />
    </div>
  )
}
