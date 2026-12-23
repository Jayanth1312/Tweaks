import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useTweakString } from "@/components/detail/tweaks-config"

const messages = {
  error: {
    title: "Invalid email address",
    description: "Enter a valid email address in the format name@example.com.",
  },
  success: {
    title: "Changes saved",
    description: "Your profile is up to date. Your team can now see your new details.",
  },
  warning: {
    title: "Discard changes?",
    description: "You’ll lose the edits you made to your profile.",
    action: "Discard",
  },
}

export default function AlertShowcase({ meta }: ComponentShowcaseProps) {
  const [variant] = useTweakString<keyof typeof messages>(meta.slug, "variant", "error")
  return (
    <ShowcaseStage slug={meta.slug}>
      <AlertDialog
        variant={variant}
        {...messages[variant]}
        trigger={<Button variant="outline">Show alert</Button>}
      />
    </ShowcaseStage>
  )
}
