import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import { Tabs, TabsList, TabsTrigger, type TabsProps } from "@/components/ui/tabs"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function TabGroupShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<NonNullable<TabsProps["variant"]>>(
    meta.slug,
    "variant",
    "segmented"
  )
  const [size] = useTweakString<NonNullable<TabsProps["size"]>>(
    meta.slug,
    "size",
    "md"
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
      <div className="no-scrollbar flex max-w-full justify-center overflow-x-auto">
        <Tabs
          defaultValue="tokens"
          variant={variant}
          size={size}
          className="w-auto max-w-full"
        >
          <TabsList>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="motion">Motion</TabsTrigger>
            <TabsTrigger value="anatomy">Anatomy</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  )
}
