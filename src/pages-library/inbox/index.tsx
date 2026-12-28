import type { ComponentShowcaseProps } from "@/components-library/registry"
import { InboxPage, type InboxItem } from "./inbox-page"

const notifications: InboxItem[] = [
  { id: "1", kind: "comment", title: "Maya Chen mentioned you", message: "Can we use the compact header on the mobile checkout too?", time: "2 min ago" },
  { id: "2", kind: "approval", title: "Design review approved", message: "Noah approved the new onboarding flow in Project Atlas.", time: "28 min ago" },
  { id: "3", kind: "invite", title: "You joined Studio North", message: "Alex added you to the design systems team.", time: "1 hr ago" },
  { id: "4", kind: "comment", title: "Sam Rivera replied to your comment", message: "The spacing is updated. Take a look at the latest revision.", time: "Yesterday", read: true },
  { id: "5", kind: "approval", title: "Release notes published", message: "Version 2.4 is now available to your workspace.", time: "Yesterday", read: true },
  { id: "6", kind: "invite", title: "You joined Project Atlas", message: "Maya added you as an editor.", time: "Last week", read: true, archived: true },
]

export default function InboxShowcase({ standalone }: ComponentShowcaseProps) {
  return (
    <div className={standalone ? "min-h-dvh bg-(--color-bg) pt-14" : "h-full overflow-y-auto bg-(--color-bg)"}>
      <InboxPage defaultItems={notifications} />
    </div>
  )
}
