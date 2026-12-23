import { ContextMenu as Menu } from "@base-ui/react/context-menu"
import { ChevronRight } from "lucide-react"
import type { ReactNode } from "react"

export type ContextAction = {
  label: string
  icon?: ReactNode
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  separatorBefore?: boolean
  items?: ContextAction[]
  onSelect?: () => void
}

const row =
  "flex min-h-8 cursor-default items-center justify-between gap-6 rounded-lg px-2 text-sm outline-none data-highlighted:bg-(--color-fg)/8 data-popup-open:bg-(--color-fg)/8 data-disabled:opacity-40 pointer-coarse:min-h-11"

function MenuItemLabel({ icon, label }: Pick<ContextAction, "icon" | "label">) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {icon && (
        <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center [&>svg]:size-4">
          {icon}
        </span>
      )}
      <span>{label}</span>
    </span>
  )
}

function MenuList({ items }: { items: ContextAction[] }) {
  return (
    <Menu.Portal>
      <Menu.Positioner sideOffset={2} collisionPadding={8} className="z-[210]">
        <Menu.Popup className="max-h-(--available-height) min-w-40 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-xl border border-(--color-border) bg-(--color-panel-float) p-1 text-(--color-fg) shadow-lg outline-none transition duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none">
          {items.map((item) => (
            <div key={item.label}>
              {item.separatorBefore && (
                <Menu.Separator className="my-1 h-px bg-(--color-border)" />
              )}
              {item.items ? (
                <Menu.SubmenuRoot>
                  <Menu.SubmenuTrigger className={row} disabled={item.disabled}>
                    <MenuItemLabel icon={item.icon} label={item.label} />
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
                  </Menu.SubmenuTrigger>
                  <MenuList items={item.items} />
                </Menu.SubmenuRoot>
              ) : (
                <Menu.Item
                  disabled={item.disabled}
                  onClick={item.onSelect}
                  className={item.danger ? row + " text-(--color-error)" : row}
                >
                  <MenuItemLabel icon={item.icon} label={item.label} />
                  {item.shortcut && (
                    <span className="shrink-0 text-xs text-(--color-muted)">{item.shortcut}</span>
                  )}
                </Menu.Item>
              )}
            </div>
          ))}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  )
}

export function ContextMenu({
  children,
  items,
  className,
}: {
  children: ReactNode
  items: ContextAction[]
  className?: string
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        tabIndex={0}
        aria-haspopup="menu"
        className={className}
        onKeyDown={(event) => {
          if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
          event.preventDefault()
          const box = event.currentTarget.getBoundingClientRect()
          event.currentTarget.dispatchEvent(
            new MouseEvent("contextmenu", {
              bubbles: true,
              cancelable: true,
              clientX: box.x + box.width / 2,
              clientY: box.y + box.height / 2,
            }),
          )
        }}
      >
        {children}
      </Menu.Trigger>
      <MenuList items={items} />
    </Menu.Root>
  )
}
