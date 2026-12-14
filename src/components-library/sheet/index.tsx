import { useState } from "react"
import { PanelBottom, PanelLeft, PanelRight, PanelTop } from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean } from "@/components/detail/tweaks-config"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@/components/ui/sheet"
import type { ComponentShowcaseProps } from "@/components-library/registry"

const SHEET_SIDES = [
  { side: "left", label: "Left", icon: PanelLeft },
  { side: "right", label: "Right", icon: PanelRight },
  { side: "bottom", label: "Bottom", icon: PanelBottom },
  { side: "top", label: "Top", icon: PanelTop },
] as const satisfies ReadonlyArray<{
  side: SheetSide
  label: string
  icon: typeof PanelLeft
}>

export default function SheetShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [floating] = useTweakBoolean(meta.slug, "floating", true)
  const [dismissible] = useTweakBoolean(meta.slug, "dismissible", true)
  const [open, setOpen] = useState(false)
  const [side, setSide] = useState<SheetSide>("right")

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const activeSide =
    SHEET_SIDES.find((item) => item.side === side) ?? SHEET_SIDES[1]

  return (
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <Sheet open={open} onOpenChange={setOpen}>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {SHEET_SIDES.map(({ side: itemSide, label, icon: Icon }) => (
            <SheetTrigger
              key={itemSide}
              asChild
              aria-expanded={open && side === itemSide}
            >
              <Button variant="outline" onClick={() => setSide(itemSide)}>
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Button>
            </SheetTrigger>
          ))}
        </div>

        <SheetContent
          side={side}
          floating={floating}
          dismissible={dismissible}
        >
          <SheetHeader>
            <SheetTitle>{activeSide.label} sheet</SheetTitle>
            <SheetDescription>
              Bouncy spring entrance with continuous 24px squircle corners and
              drag-to-dismiss physics.
            </SheetDescription>
          </SheetHeader>

          <SheetFooter>
            <SheetClose asChild>
              <Button variant="ghost">Cancel</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button variant="solid">Done</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
