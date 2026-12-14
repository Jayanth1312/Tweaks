import { useState } from "react"
import { Copy, Delete, Layers, Settings, Trash2 } from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
  type DropdownContentProps,
} from "@/components/ui/dropdown"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function DropdownShowcase({ meta }: ComponentShowcaseProps) {
  const [showGrid, setShowGrid] = useState(true)
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [side] = useTweakString<NonNullable<DropdownContentProps["side"]>>(
    meta.slug,
    "side",
    "bottom"
  )
  const [align] = useTweakString<NonNullable<DropdownContentProps["align"]>>(
    meta.slug,
    "align",
    "center"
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

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <Dropdown>
        <DropdownTrigger>
          <span>Actions</span>
        </DropdownTrigger>
        <DropdownContent side={side} align={align}>
          <DropdownItem icon={<Copy className="size-4" />} shortcut="⌘D">
            Duplicate
          </DropdownItem>
          <DropdownItem icon={<Layers className="size-4" />} shortcut="⌘G">
            Group selection
          </DropdownItem>
          <DropdownItem icon={<Settings className="size-4" />}>
            Inspect tokens
          </DropdownItem>
          <DropdownSeparator />
          <DropdownCheckboxItem
            checked={showGrid}
            onCheckedChange={setShowGrid}
          >
            4px baseline grid
          </DropdownCheckboxItem>
          <DropdownSeparator />
          <DropdownItem
            destructive
            icon={<Trash2 className="size-4" />}
            shortcut={<Delete className="size-3.5" />}
          >
            Delete layer
          </DropdownItem>
        </DropdownContent>
      </Dropdown>
    </div>
  )
}
