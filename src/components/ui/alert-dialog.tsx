import { AlertDialog as Base } from "@base-ui/react/alert-dialog"
import { CircleCheckBig, TriangleAlert, X } from "lucide-react"
import type { ReactElement, ReactNode } from "react"
import { Button } from "@/components/ui/button"

export interface AlertDialogProps {
  trigger: ReactElement
  title: ReactNode
  description: ReactNode
  variant?: "success" | "error" | "warning"
  action?: string
  onConfirm?: () => void
}

export function AlertDialog({
  trigger,
  title,
  description,
  variant = "error",
  action = "Okay",
  onConfirm,
}: AlertDialogProps) {
  const success = variant === "success"
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-[200] bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Base.Popup
          className={`fixed top-1/2 left-1/2 z-[201] max-h-[90dvh] w-[calc(100%-2rem)] -translate-1/2 overflow-auto rounded-2xl border border-(--color-border) bg-(--color-panel) p-6 text-(--color-fg) shadow-xl outline-none transition duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none ${success ? "flex max-w-lg gap-4 pr-12" : "max-w-sm text-center"}`}
        >
          {success ? (
            <CircleCheckBig className="size-9 shrink-0 text-(--color-success)" />
          ) : (
            <span
              className={`mx-auto mb-4 grid size-12 place-items-center rounded-full ${variant === "warning" ? "bg-amber-500/15 text-amber-600" : "bg-(--color-error)/10 text-(--color-error)"}`}
            >
              <TriangleAlert className="size-5" />
            </span>
          )}
          <div>
            <Base.Title className="text-lg font-semibold">{title}</Base.Title>
            <Base.Description className="mt-2 text-sm leading-relaxed text-(--color-muted)">
              {description}
            </Base.Description>
          </div>
          {success ? (
            <Base.Close
              render={
                <Button
                  aria-label="Close"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-2 right-2"
                />
              }
            >
              <X className="size-4" />
            </Base.Close>
          ) : (
            <div className="mt-5 flex gap-2">
              {variant === "warning" && (
                <Base.Close render={<Button variant="outline" className="flex-1" />}>
                  Cancel
                </Base.Close>
              )}
              <Base.Close
                onClick={onConfirm}
                render={
                  <Button
                    className="flex-1"
                    variant={variant === "warning" ? "destructive" : "solid"}
                  />
                }
              >
                {action}
              </Base.Close>
            </div>
          )}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
