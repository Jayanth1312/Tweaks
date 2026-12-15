import type { ComponentShowcaseProps } from "@/components-library/registry"
import { BillingPage } from "./billing-page"

export default function BillingPageShowcase({
  standalone = false,
  thumbnail = false,
}: ComponentShowcaseProps) {
  if (standalone) {
    return <BillingPage />
  }

  if (thumbnail) {
    return <BillingPage embedded />
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-[484px] w-[800px] max-w-full overflow-hidden">
        <div className="h-[153.85%] w-[153.85%] origin-top-left scale-[0.65]">
          <BillingPage embedded />
        </div>
      </div>
    </div>
  )
}
