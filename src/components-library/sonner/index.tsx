import { Send } from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Button } from "@/components/ui/button"
import { Toaster, toast, type ToasterProps } from "@/components/ui/sonner"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { useScreenSize } from "@/hooks/use-screen-size"

type SonnerVariant =
  | "default"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "action"
  | "promise"
  | "burst"

export default function SonnerShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const screenSize = useScreenSize()
  const isCompact = screenSize.lessThan("sm")
  const [variant] = useTweakString<SonnerVariant>(
    meta.slug,
    "variant",
    "default"
  )
  const [position] = useTweakString<NonNullable<ToasterProps["position"]>>(
    meta.slug,
    "position",
    "bottom-right"
  )
  const [expand] = useTweakBoolean(meta.slug, "expand", false)
  const [closeButton] = useTweakBoolean(meta.slug, "closeButton", true)
  const [soundEnabled] = useTweakBoolean(meta.slug, "sound", true)

  if (view === "blueprint") {
    return (
      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
        <div className="squircle-corners group flex w-full max-w-md items-center justify-center rounded-[20px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-5 sm:p-8">
          <ComponentBlueprint slug={meta.slug} size="lg" />
        </div>
      </div>
    )
  }

  const handleSend = () => {
    switch (variant) {
      case "success":
        toast.success("Deployment complete", {
          description: "Production bundle live in 1.4s.",
        })
        return
      case "info":
        toast.info("Update available", {
          description: "Sonner v2.0.8 is ready to inspect.",
        })
        return
      case "warning":
        toast.warning("Rate limit approaching", {
          description: "82% of monthly quota used.",
        })
        return
      case "error":
        toast.error("Sync failed", {
          description: "Could not reach upstream endpoint.",
        })
        return
      case "action":
        toast("Archived 3 items", {
          description: "Removed from active workspace.",
          action: {
            label: "Undo",
            onClick: () => toast.success("Restored 3 items"),
          },
        })
        return
      case "promise": {
        const run = () =>
          new Promise<{ name: string }>((resolve, reject) => {
            window.setTimeout(() => {
              if (Math.random() > 0.2) {
                resolve({ name: "v2.4.0-rc1" })
              } else {
                reject(new Error("Upstream timeout"))
              }
            }, 1400)
          })

        toast.promise(run, {
          loading: "Publishing release...",
          success: (data) => `Published ${data.name} to edge`,
          error: "Release failed — check network log",
        })
        return
      }
      case "burst":
        toast.info("Queued 3 background tasks", {
          description: "Hover the stack to fan out notifications.",
        })
        window.setTimeout(() => {
          toast.success("Tokens compiled", {
            description: "Generated 42 OKLCH semantic variables.",
          })
        }, 180)
        window.setTimeout(() => {
          toast("Snapshot saved", {
            description: "Stored locally in browser cache.",
          })
        }, 360)
        return
      default:
        toast("Event created", {
          description: "Tuesday, Dec 8 at 11:53 PM",
        })
    }
  }

  return (
    <div className="relative h-full w-full [transform:translateZ(0)]">
      <Toaster
        position={position}
        expand={expand}
        closeButton={closeButton}
        sound={soundEnabled}
        offset={
          isCompact
            ? { bottom: 112, right: 8, top: 64, left: 8 }
            : { bottom: 80, right: 4, top: 4, left: 4 }
        }
      />

      <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pr-[calc(1.5rem+var(--stage-center-pr,0px))] sm:pb-20">
        <Button onClick={handleSend}>
          <Send className="size-3.5" aria-hidden="true" />
          <span>Send</span>
        </Button>
      </div>
    </div>
  )
}
