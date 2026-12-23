import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { OtpInput } from "@/components/ui/otp-input"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"

export default function OtpShowcase({ meta }: ComponentShowcaseProps) {
  const [variant] = useTweakString<"single" | "double">(meta.slug, "variant", "single")
  const [mask] = useTweakBoolean(meta.slug, "mask", false)
  const [disabled] = useTweakBoolean(meta.slug, "disabled", false)
  return (
    <ShowcaseStage slug={meta.slug}>
      <div className="grid max-w-full gap-3">
        <label htmlFor="code" className="text-sm font-medium">
          Verification code
        </label>
        <OtpInput id="code" variant={variant} mask={mask} disabled={disabled} />
      </div>
    </ShowcaseStage>
  )
}
