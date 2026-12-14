import { useState } from "react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function DialogShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [size] = useTweakString<NonNullable<DialogContentProps["size"]>>(
    meta.slug,
    "size",
    "sm"
  )
  const [role] = useTweakString<NonNullable<DialogContentProps["role"]>>(
    meta.slug,
    "role",
    "dialog"
  )
  const [closeOnBackdropClick] = useTweakBoolean(
    meta.slug,
    "closeOnBackdropClick",
    true
  )
  const [workspaceName, setWorkspaceName] = useState("Nexvyn Studio")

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
      <Dialog>
        <DialogTrigger asChild>
          <Button>Open dialog</Button>
        </DialogTrigger>
        <DialogContent
          size={size}
          role={role}
          closeOnBackdropClick={closeOnBackdropClick}
        >
          <DialogHeader>
            <DialogTitle>Rename workspace</DialogTitle>
            <DialogDescription>
              Update the display name shown across shared previews and tokens.
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="my-4">
            <Input
              label="Workspace name"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="Enter workspace name..."
              clearable
              onClear={() => setWorkspaceName("")}
            />
          </DialogBody>

          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="solid">Save changes</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
