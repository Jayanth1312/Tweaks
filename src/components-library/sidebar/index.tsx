import { useState } from "react"
import { Menu } from "@base-ui/react/menu"
import {
  Check,
  CircleUserRound,
  CreditCard,
  EllipsisVertical,
  File,
  Folder,
  House,
  Layers,
  LockKeyhole,
  Settings,
  Users,
} from "lucide-react"
import { useTweakBoolean, useTweakString } from "@/components/detail/tweaks-config"
import { Avatar } from "@/components/ui/avatar"
import { Sidebar, type SidebarItem, type SidebarMode, type SidebarVariant } from "@/components/ui/sidebar"
import { useScreenSize } from "@/hooks/use-screen-size"
import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { people } from "../people"

const workspace: SidebarItem[] = [
  { label: "Overview", icon: <House /> },
  {
    label: "Projects",
    icon: <Folder />,
    children: [
      { label: "Website", icon: <File /> },
      { label: "Design system", icon: <Layers /> },
    ],
  },
  { label: "Team", icon: <Users /> },
]
const utilities: SidebarItem[] = [{ label: "Settings", icon: <Settings /> }]
const splitUtilities: SidebarItem[] = [{
  ...utilities[0],
  children: [
    { label: "Profile", icon: <CircleUserRound /> },
    { label: "Billing", icon: <CreditCard /> },
    { label: "Security", icon: <LockKeyhole /> },
  ],
}]

function AccountMenu({ right, compact, split, account, onChange }: {
  right: boolean
  compact: boolean
  split: boolean
  account: typeof people[number]
  onChange: (person: typeof people[number]) => void
}) {
  const screen = useScreenSize()
  const details = (person: typeof account) => (
    <span className="min-w-0 flex-1 text-left text-[13px] leading-4 font-semibold">
      <span className="block truncate">{person.name}</span>
      <span className="block truncate font-normal text-(--color-muted)">{person.email}</span>
    </span>
  )
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Switch account"
        className={`group flex h-11 w-full cursor-pointer items-center overflow-hidden rounded-xl px-[4px] py-1.5 ${right ? "flex-row-reverse" : ""} outline-none focus-visible:ring-2 focus-visible:ring-(--color-fg)/30 ${compact ? "justify-center" : split ? "gap-6" : "gap-2.5"}`}
      >
        <span className="inline-flex shrink-0 rounded-full ring-(--color-fg)/15 transition-shadow duration-150 group-hover:ring-2 group-data-popup-open:ring-2 motion-reduce:transition-none">
          <Avatar {...account} size={28} status="online" />
        </span>
        {!compact && (
          <>
            {details(account)}
            <EllipsisVertical className="size-4 shrink-0 text-(--color-muted) transition-colors group-hover:text-(--color-fg) group-data-popup-open:text-(--color-fg)" />
          </>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side={screen.width < 960 ? "top" : right ? "left" : "right"}
          align={screen.width < 960 ? "start" : "end"}
          sideOffset={10}
          collisionPadding={12}
          className="z-[210]"
        >
          <Menu.Popup className="max-h-(--available-height) w-64 max-w-[calc(100vw-24px)] origin-(--transform-origin) overflow-y-auto rounded-2xl border border-(--color-border) bg-(--color-panel) p-1.5 text-sm text-(--color-fg) shadow-xl outline-none transition duration-200 ease-[cubic-bezier(.2,1.45,.4,1)] data-starting-style:scale-90 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none dark:bg-(--color-surface-2)">
            <Menu.RadioGroup
              value={account.id}
              onValueChange={(id) =>
                onChange(people.find((person) => person.id === id) ?? account)
              }
            >
              {people.slice(0, 3).map((person) => (
                <Menu.RadioItem
                  closeOnClick
                  key={person.id}
                  value={person.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[10px] p-2 outline-none data-highlighted:bg-(--color-fg)/7"
                >
                  <Avatar
                    {...person}
                    size={34}
                    status={person === account ? "online" : "offline"}
                  />
                  {details(person)}
                  <Menu.RadioItemIndicator>
                    <Check size={16} />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function WorkspaceSidebar({ slug, variant }: { slug: string; variant: SidebarVariant }) {
  const [mode, setMode] = useTweakString<SidebarMode>(slug, "mode", "expanded")
  const [side] = useTweakString<"left" | "right">(slug, "side", "left")
  const [collapse] = useTweakString<"compact" | "closed">(slug, "collapse", "compact")
  const [searchable] = useTweakBoolean(slug, "search", false)
  const split = variant === "split"
  const compact = mode === "compact"
  const [active, setActive] = useState(split ? "Profile" : "Overview")
  const [account, setAccount] = useState(people[0])

  return (
    <div className="h-[clamp(340px,calc(100dvh-12rem),440px)] w-full max-w-[700px]">
      <Sidebar
        side={side}
        variant={variant}
        mode={mode}
        onModeChange={setMode}
        collapseTo={collapse}
        brand={
          split ? (
            <Layers size={19} aria-label="Tweak Studio" />
          ) : (
            <div className={`flex min-w-0 items-center gap-2.5 ${side === "right" ? "flex-row-reverse" : ""}`}>
              <span className="grid w-9 shrink-0 place-items-center pointer-coarse:w-11">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-(--color-fg) text-(--color-bg)">
                  <Layers size={18} strokeWidth={1.8} />
                </span>
              </span>
              {!compact && (
                <span className="truncate text-sm font-semibold">Tweak Studio</span>
              )}
            </div>
          )
        }
        items={workspace}
        utilities={split ? splitUtilities : utilities}
        active={active}
        onSelect={setActive}
        searchable={searchable}
        footer={<AccountMenu right={side === "right"} compact={compact} split={split} account={account} onChange={setAccount} />}
      >
        <div className="p-4 @[32rem]:p-6">
          <h2 className={`text-lg font-semibold [overflow-wrap:anywhere] @[32rem]:text-xl ${split ? "font-serif" : ""}`}>
            {active}
          </h2>
          {split && active === "Profile" && (
            <dl className="mt-5 divide-y divide-(--color-border) border-y border-(--color-border) text-sm">
              {[["Name", account.name], ["Email", account.email]].map(([label, value]) => (
                <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
                  <dt className="text-(--color-muted)">{label}</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </Sidebar>
    </div>
  )
}

export default function SidebarShowcase({ meta }: ComponentShowcaseProps) {
  const [variant] = useTweakString<SidebarVariant>(meta.slug, "variant", "classic")
  return (
    <div className="h-full w-full pr-[var(--stage-center-pr,0px)] transition-[padding] duration-300 ease-out motion-reduce:transition-none">
      <ShowcaseStage slug={meta.slug}>
        <WorkspaceSidebar key={variant} slug={meta.slug} variant={variant} />
      </ShowcaseStage>
    </div>
  )
}
