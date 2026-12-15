import type { ComponentShowcaseProps } from "@/components-library/registry"
import { BillingPage } from "./billing-page"

export default function BillingPageShowcase({
  standalone = false,
}: ComponentShowcaseProps) {
  if (standalone) {
    return (
      <div data-mobile-preview-surface>
        <BillingPage />
      </div>
    )
  }

  return <BillingPage embedded />
}
