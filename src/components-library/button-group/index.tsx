import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { Archive, ArrowLeft, Clock, Copy, Ellipsis, Flag, Pencil, Trash2 } from "lucide-react"
import { useTweakString } from "@/components/detail/tweaks-config"
import { ButtonGroup } from "@/components/ui/button-group"
import { useState } from "react"

const actions = [
  { id: "edit", label: "Edit", icon: <Pencil /> },
  { id: "duplicate", label: "Duplicate", icon: <Copy /> },
  {
    id: "delete",
    label: "Delete",
    icon: <Trash2 />,
    tone: "danger" as const,
  },
]
const mail = [
  { id: "archive", label: "Archive", icon: <Archive /> },
  { id: "report", label: "Report", icon: <Flag /> },
  { id: "snooze", label: "Snooze", icon: <Clock /> },
  actions[2],
]

export default function GroupShowcase({ meta }: ComponentShowcaseProps) {
  const [variant] = useTweakString<string>(meta.slug, "variant", "expanding")
  const [size] = useTweakString<"sm" | "md">(meta.slug, "size", "md")
  const [more, setMore] = useState(false)
  return (
    <ShowcaseStage slug={meta.slug}>
      <div className="flex max-w-full flex-wrap justify-center gap-2 max-[380px]:[&_button]:px-2 max-[380px]:[&_button]:text-xs">
        {variant === "split" ? (
          <>
            <ButtonGroup
              size={size}
              label="Navigation"
              items={[
                {
                  id: "back",
                  label: "Back",
                  icon: <ArrowLeft />,
                  iconOnly: true,
                  onSelect: () => setMore(false),
                },
              ]}
            />
            <ButtonGroup
              size={size}
              label="Messages"
              items={(more ? actions : mail.slice(0, 2)).map(({ id, label }) => ({ id, label }))}
            />
            <ButtonGroup
              size={size}
              label="More actions"
              items={[
                { id: "snooze", label: "Snooze" },
                {
                  id: "more",
                  label: "More",
                  iconOnly: true,
                  icon: <Ellipsis />,
                  onSelect: () => setMore((open) => !open),
                },
              ]}
            />
          </>
        ) : (
          <ButtonGroup
            key={variant}
            size={size}
            label="Actions"
            expanding={variant === "expanding"}
            items={variant === "expanding" ? mail : actions}
          />
        )}
      </div>
    </ShowcaseStage>
  )
}
