import { type ReactNode, type RefObject, useId, useRef, useState } from "react"
import {
  Bell,
  Check,
  CreditCard,
  Palette,
  Briefcase,
  Heart,
  Plug,
  Code,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Settings,
  Search,
  PanelLeft,
  X,
  LockKeyhole,
  UserRound,
} from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Avatar } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  defaultSettings,
  groups,
  styles,
  days,
  type SettingsValue,
  type Options,
  type Group,
  type GroupName,
  type Field,
  type initialProfile,
  type initialStyle,
} from "@/lib/chat-settings"
import { Dialog } from "@base-ui/react/dialog"

const sections = [
  {
    name: "Account",
    icon: UserRound,
    keywords:
      "profile photo username email nickname occupation security verification sign in devices sessions",
  },
  { name: "Billing", icon: CreditCard, keywords: "plan subscription invoices receipts payment" },
  { name: "Appearance", icon: Palette, keywords: "theme fonts text width accessibility" },
  {
    name: "Personalization",
    icon: SlidersHorizontal,
    keywords: "style tone memory instructions nickname",
  },
  { name: "Capabilities", icon: Briefcase, keywords: "tools voice speech" },
  { name: "Notifications", icon: Bell, keywords: "email push alerts" },
  {
    name: "Privacy",
    icon: LockKeyhole,
    keywords: "export download shared chats links data controls",
  },
  { name: "Wellbeing", icon: Heart, keywords: "time focus days schedule report" },
  { name: "Plugins", icon: Plug, keywords: "integrations connections" },
  { name: "Code", icon: Code, keywords: "editor review development" },
] as const
type Section = (typeof sections)[number]["name"]

const compactInput = "h-8! px-2! rounded-lg! sm:text-[13px]!"
const muted = "text-(--color-muted) text-xs leading-5"
const row =
  "grid gap-3 border-b border-(--color-border) py-(--row-space) @sm/settings:grid-cols-[40%_1fr] @sm/settings:items-center @sm/settings:gap-4"
const panel =
  "flex flex-wrap items-center gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface) p-4"

function Heading({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h2 className="text-base font-medium tracking-tight">{title}</h2>
      <p className={muted}>{hint}</p>
    </div>
  )
}

const hints: Record<Field, string> = {
  "Full name": "Shown in shared chats.",
  Username: "Your public profile handle.",
  "Contact email": "Where we send account updates.",
  Nickname: "How should the assistant address you?",
  Occupation: "Used to tailor examples to your work.",
}

function Profile({
  profile,
  save,
  photo,
  setPhoto,
}: {
  profile: typeof initialProfile
  save: (value: typeof initialProfile) => void
  photo: string
  setPhoto: (photo: string) => void
}) {
  const fileInput = useRef<HTMLInputElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const [savedField, setSavedField] = useState<Field>()
  const [editing, setEditing] = useState<Field>()
  const [message, setMessage] = useState("")
  return (
    <>
      <Heading title="My profile" hint="Manage your account and chat profile." />
      <div className={row + " mt-4 border-t"}>
        <div>
          Photo<p className={muted}>JPG or PNG up to 2 MB.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 @sm/settings:justify-end">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Change profile photo"
            className="group relative rounded-full!"
            onClick={() => fileInput.current?.click()}
          >
            <Avatar name={profile["Full name"] || "Account"} src={photo || undefined} size={40} />
            <span className="absolute inset-0 grid place-items-center rounded-full bg-black/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100">
              <Pencil size={15} />
            </span>
          </Button>
          <input
            hidden
            ref={fileInput}
            aria-label="Upload photo"
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              e.target.value = ""
              if (file.size > 2_000_000 || !["image/jpeg", "image/png"].includes(file.type)) {
                setMessage("Choose a JPG or PNG up to 2 MB.")
                return
              }
              const reader = new FileReader()
              reader.onload = () => {
                setPhoto(String(reader.result))
                setMessage("Photo updated.")
              }
              reader.onerror = () => setMessage("Couldn’t read this image.")
              reader.readAsDataURL(file)
            }}
          />
          {photo && (
            <Button
              size="icon-sm"
              aria-label="Remove profile photo"
              variant="ghost"
              className="text-(--color-muted) hover:text-(--color-error)"
              onClick={() => {
                setPhoto("")
                setMessage("Photo removed.")
              }}
            >
              <Trash2 size={15} />
            </Button>
          )}
        </div>
      </div>
      {(Object.keys(profile) as Field[]).map((field) => (
        <div key={field} className={row}>
          <div>
            {field}
            <p className={muted}>{hints[field]}</p>
          </div>
          <div className="relative flex w-fit min-w-0 max-w-full items-center gap-1 @sm/settings:justify-self-end">
            <div className="min-w-0">
              <span
                className={
                  "block truncate px-2 @sm/settings:text-end " +
                  (editing === field ? "invisible" : "")
                }
                title={profile[field]}
              >
                {field === "Username" && profile[field] && "@"}
                {profile[field] || "Not set"}
              </span>
              {editing === field && (
                <form
                  className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const value = String(new FormData(e.currentTarget).get("value")).trim()
                    save({ ...profile, [field]: value })
                    setSavedField(field)
                    setEditing(undefined)
                    editButton.current?.focus()
                  }}
                >
                  <Input
                    name="value"
                    size="sm"
                    className={compactInput}
                    inputClassName="pointer-fine:text-[13px]"
                    required
                    autoFocus
                    aria-label={field}
                    defaultValue={profile[field]}
                    enterKeyHint="done"
                    type={field === "Contact email" ? "email" : "text"}
                    pattern={field === "Username" ? "[a-zA-Z0-9_]+" : ".*\\S.*"}
                    title={
                      field === "Username"
                        ? "Use letters, numbers and underscores"
                        : "Enter a value"
                    }

                    onBlur={() => setEditing(undefined)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && !e.nativeEvent.isComposing) {
                        e.preventDefault()
                        e.stopPropagation()
                        setEditing(undefined)
                        editButton.current?.focus()
                      }
                    }}
                  />
                </form>
              )}
            </div>
            <Button
              size="sm"
              variant="ghost"
              aria-label={"Edit " + field}
              className={editing === field ? "opacity-0 pointer-events-none transition-none!" : ""}
              tabIndex={editing === field ? -1 : 0}
              onClick={(e) => {
                editButton.current = e.currentTarget
                setSavedField(undefined)
                setMessage("")
                setEditing(field)
              }}
            >
              Edit
            </Button>
          </div>
        </div>
      ))}
      <p role="status" className="sr-only">
        {savedField && savedField + " updated."}
      </p>
      <p role="status" className={muted + " empty:hidden"}>
        {message}
      </p>
    </>
  )
}

function Personalization({
  settings,
  update,
  nickname,
  options,
}: {
  settings: typeof initialStyle
  update: (settings: typeof initialStyle) => void
  options: Options
  nickname: string
}) {
  const instructionsId = useId()
  return (
    <>
      <Heading title="Personalization" hint="Choose how the assistant responds in new chats." />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border) py-3">
        <span>Response style</span>
        <div role="group" aria-label="Response style" className="flex flex-wrap gap-1">
          {(Object.keys(styles) as (keyof typeof styles)[]).map((tone) => (
            <Button
              key={tone}
              size="sm"
              variant={settings.tone === tone ? "soft" : "ghost"}
              aria-pressed={settings.tone === tone}
              onClick={() => update({ ...settings, tone })}
            >
              {tone}
            </Button>
          ))}
        </div>
      </div>
      <Preference
        label="Keep answers short"
        checked={settings.concise}
        change={(concise) => update({ ...settings, concise })}
      />
      <div className={panel + " my-4 block!"}>
        <p className={muted}>Style preview</p>
        <p
          className={
            "mt-1 break-words " +
            (options.responseFont === "Serif"
              ? "font-serif "
              : options.responseFont === "Monospace"
                ? "font-mono "
                : "") +
            (options.width === "Narrow"
              ? "max-w-xs"
              : options.width === "Standard"
                ? "max-w-md"
                : "")
          }
        >
          {settings.tone === "Friendly" && "Hi " + nickname + "! "}
          {styles[settings.tone]}{" "}
          {settings.concise
            ? "Choose three priorities and schedule them first."
            : "Start by choosing three priorities. Give each one a block of time on your calendar, then leave Friday afternoon free to catch up."}
        </p>
      </div>
      <label htmlFor={instructionsId} className="mb-2 block">
        Custom instructions
      </label>
      <Textarea
        id={instructionsId}
        rows={3}
        maxLength={1500}
        placeholder="Use plain language and give examples in TypeScript."
        value={settings.instructions}
        onChange={(e) => update({ ...settings, instructions: e.target.value })}
      />
    </>
  )
}

function Preference({
  label,
  hint,
  disabled,
  checked,
  change,
}: {
  label: string
  hint?: string
  disabled?: boolean
  checked: boolean
  change: (value: boolean) => void
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b border-(--color-border) py-(--row-space) last:border-0">
      <div>
        {label}
        {hint && <p className={muted}>{hint}</p>}
      </div>
      <Switch
        disabled={disabled}
        size="xs"
        aria-label={label}
        checked={checked}
        onCheckedChange={change}
      />
    </div>
  )
}

function OptionsPanel({
  popup,
  name,
  values,
  update,
}: {
  popup: RefObject<HTMLDivElement | null>
  name: GroupName
  values: Options
  update: (values: Options) => void
}) {
  const list: readonly Group[] = groups[name]
  function change(key: string, value: string | boolean) {
    const next = { ...values, [key]: value }
    for (const group of list)
      for (const field of group.options) {
        if (field.requires === key && !value && field.clearWhenDisabled)
          Object.assign(next, { [field.key]: false })
      }
    update(next)
  }
  return (
    <>
      {list.map((group) => (
        <section className="mb-7 last:mb-0" key={group.title}>
          <h2 className="mb-1 text-sm font-medium">{group.title}</h2>
          {group.options.map((field) => {
            const disabled = !!field.requires && !values[field.requires as keyof Options]
            return field.choices ? (
              <div
                key={field.key}
                className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-(--color-border) py-2 last:border-0"
              >
                <span>{field.label}</span>
                <div className="ml-auto w-36 max-w-full">
                  <Select
                    value={String(values[field.key as keyof Options])}
                    disabled={disabled}
                    onValueChange={(value) => change(field.key, value)}
                  >
                    <SelectTrigger size="sm" className="h-8! px-2!" aria-label={field.label}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent portalContainer={popup} aria-label={field.label}>
                      {field.choices.map((choice) => (
                        <SelectItem key={choice} value={choice}>
                          {choice}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <Preference
                key={field.key}
                label={field.label}
                hint={field.hint}
                disabled={disabled}
                checked={Boolean(values[field.key as keyof Options])}
                change={(on) => change(field.key, on)}
              />
            )
          })}
        </section>
      ))}
    </>
  )
}

function Schedule({
  value,
  update,
}: {
  value: SettingsValue["schedule"]
  update: (value: SettingsValue["schedule"]) => void
}) {
  return (
    <fieldset className="mt-3 grid gap-4">
      <legend className="mb-2">Quiet days</legend>
      <div className="flex flex-wrap gap-1">
        {days.map((day) => {
          const active = value.days.includes(day)
          return (
            <Button
              key={day}
              aria-label={day}
              size="icon-sm"
              className="rounded-full!"
              variant={active ? "solid" : "soft"}
              aria-pressed={active}
              onClick={() =>
                update({
                  ...value,
                  days: active ? value.days.filter((d) => d !== day) : [...value.days, day],
                })
              }
            >
              {day[0]}
            </Button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-4">
        {(["start", "end"] as const).map((key) => (
          <label key={key} className="flex items-center gap-2">
            {key === "start" ? "From" : "To"}
            <input
              type="time"
              required
              className="rounded-lg bg-(--color-surface-2) px-2 py-1.5"
              value={value[key]}
              onChange={(e) => {
                if (e.target.value) update({ ...value, [key]: e.target.value })
              }}
            />
          </label>
        ))}
      </div>
      <p className={muted}>
        {!value.days.length
          ? "Select a day to activate quiet hours."
          : value.start === value.end
            ? "Quiet all day."
            : value.start > value.end
              ? "Ends the next day, in your local time."
              : "Uses your local time."}
      </p>
    </fieldset>
  )
}

/** Supply application-owned actions for sessions, shared links and connected apps. */
export function SettingsList({
  title,
  hint,
  action,
  rows,
  empty,
}: {
  title: string
  hint?: string
  action?: ReactNode
  rows: {
    id: string
    label: string
    icon?: ReactNode
    description?: string
    status?: string
    action?: ReactNode
  }[]
  empty?: string
}) {
  return (
    <section className="mt-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{title}</h2>
        {action}
      </div>
      {hint && <p className={muted}>{hint}</p>}
      {rows.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center gap-3 border-b border-(--color-border) py-3 last:border-0"
        >
          {item.icon}
          <div className="min-w-0 flex-[1_1_9rem] break-words">
            {item.label}
            {item.description && <p className={muted}>{item.description}</p>}
          </div>
          {item.status && <span className={muted}>{item.status}</span>}
          {item.action}
        </div>
      ))}
      {!rows.length && (
        <p role="status" className="mt-3">
          {empty}
        </p>
      )}
    </section>
  )
}

export type BillingInfo = {
  plan: string
  summary: string
  features: string[]
  manage?: ReactNode
  details?: ReactNode
  invoices: { id: string; date: string; total: string; status: string; details: ReactNode }[]
}
function Billing({ billing }: { billing: BillingInfo }) {
  const [expanded, setExpanded] = useState("")
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading title={billing.plan} hint={billing.summary} />
        {billing.manage}
      </div>
      {billing.details}
      <ul className="mt-5 space-y-2 text-(--color-muted)">
        {billing.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <Check size={15} />
            {feature}
          </li>
        ))}
      </ul>
      <h2 className="mt-8 mb-2 text-sm font-medium">Invoices</h2>
      {!billing.invoices.length ? (
        <p className={muted}>No invoices yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-(--color-border)">
          <table className="w-full text-start text-xs tabular-nums [&_td]:p-2 [&_th]:p-2 [&_th]:text-start [&_th]:font-medium">
            <thead className="text-(--color-muted)">
              <tr>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            {billing.invoices.map((invoice) => (
              <tbody key={invoice.id} className="border-t border-(--color-border)">
                <tr>
                  <td>{invoice.date}</td>
                  <td>{invoice.total}</td>
                  <td>{invoice.status}</td>
                  <td>
                    <Button
                      variant="link"
                      size="sm"
                      aria-label={"Invoice " + invoice.id}
                      aria-expanded={expanded === invoice.id}
                      onClick={() => setExpanded(expanded === invoice.id ? "" : invoice.id)}
                    >
                      {expanded === invoice.id ? "Hide" : "View"}
                    </Button>
                  </td>
                </tr>
                {expanded === invoice.id && (
                  <tr>
                    <td colSpan={4} className="bg-(--color-surface)">
                      {invoice.details}
                    </td>
                  </tr>
                )}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </>
  )
}

export interface SettingsPageProps {
  /** Controlled state. Use onChange to persist edits and apply preferences in your app. */
  value?: SettingsValue
  defaultValue?: SettingsValue
  onChange?: (value: SettingsValue) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  embedded?: boolean
  thumbnail?: boolean
  background?: string
  /** Supply verification and session controls from your identity provider. */
  account?: ReactNode
  /** Omit to hide Billing. Provide your own portal button and invoice details. */
  billing?: BillingInfo
  privacy?: ReactNode
  plugins?: ReactNode
  report?: ReactNode
  apiKeysUrl?: string
  hiddenSections?: Section[]
}

export function SettingsPage({
  embedded = false,
  thumbnail = false,
  background,
  value,
  defaultValue = defaultSettings,
  onChange,
  open: controlledOpen,
  onOpenChange,
  account,
  billing,
  privacy,
  plugins,
  report,
  apiKeysUrl,
  hiddenSections = [],
}: SettingsPageProps) {
  const [local, setLocal] = useState(defaultValue)
  const current = value ?? local
  const { profile, photo, personalization: style, options, schedule } = current
  function update(patch: Partial<SettingsValue>) {
    const next = { ...current, ...patch }
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  const stage = useRef<HTMLDivElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [localOpen, setLocalOpen] = useState(false)
  const open = controlledOpen ?? localOpen
  function setOpen(next: boolean) {
    if (controlledOpen === undefined) setLocalOpen(next)
    setNavigation(false)
    setQuery("")
    onOpenChange?.(next)
  }
  const available = sections.filter(
    (item) => !hiddenSections.includes(item.name) && (item.name !== "Billing" || billing),
  )
  const [selected, setSection] = useState<Section>("Account")
  const section = available.find((item) => item.name === selected)?.name ?? available[0]?.name
  const [navigation, setNavigation] = useState(false)
  const [query, setQuery] = useState("")
  if (!section) return null
  function exportSettings() {
    const blob = new Blob(
      [JSON.stringify({ profile, personalization: style, options, schedule }, null, 2)],
      { type: "application/json" },
    )
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "settings.json"
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const matches = available.filter(({ name, keywords }) => {
    const fields =
      name === "Billing" || name === "Account"
        ? []
        : groups[name].flatMap((group) => [
            group.title,
            ...group.options.map((field) => field.label),
          ])
    return [name, keywords, ...fields].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  })
  function selectSection(name: Section) {
    setSection(name)
    setQuery("")
    if (navigation || query) popup.current?.focus()
    setNavigation(false)
  }

  const shell =
    "relative flex h-full max-h-[620px] w-full max-w-[900px] overflow-hidden rounded-[18px] border border-(--color-border-strong)/60 bg-(--color-panel-float) text-[13px] leading-5 text-(--color-fg) shadow-[0_3px_10px_#0002,0_28px_80px_-12px_#0006] outline-none"
  const appearance = [
    options.theme === "Dark"
      ? "dark [color-scheme:dark]"
      : options.theme === "Light"
        ? "[color-scheme:light] [--color-fg:#111] [--color-bg:white] [--color-panel-float:white] [--color-surface:#f5f5f5] [--color-surface-2:#ededed] [--color-border:#e5e5e5] [--color-border-strong:#ccc] [--color-muted:#666]"
        : "",
    options.contrast ? "[--color-muted:var(--color-fg)]!" : "",
    options.interfaceFont === "Serif"
      ? "font-serif"
      : options.interfaceFont === "System"
        ? "font-[system-ui]"
        : "",
  ].join(" ")
  const content = (
    <>
      <nav
        aria-label="Settings sections"
        className={
          "shrink-0 flex-col gap-1 overflow-y-auto border-(--color-border) bg-(--color-surface) p-3 @2xl/stage:flex @2xl/stage:w-46 @2xl/stage:border-r " +
          (navigation ? "flex w-full" : "hidden")
        }
      >
        <div className="mb-2 flex items-center gap-2">
          <Input
            ref={search}
            className="h-7! gap-1.5! rounded-lg! px-2!"
            size="sm"
            type="search"
            aria-label="Search settings"
            placeholder="Search"
            leadingIcon={<Search size={14} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) selectSection(matches[0].name)
            }}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            className="@2xl/stage:hidden"
            aria-label="Back to settings"
            onClick={() => selectSection(section)}
          >
            <X size={16} />
          </Button>
        </div>
        {matches.map(({ name, icon: Icon }) => (
          <div
            key={name}
            className={
              (name === "Appearance" || name === "Plugins") && !query
                ? "mt-2 border-t border-(--color-border) pt-3"
                : ""
            }
          >
            <button
              type="button"
              aria-current={section === name ? "page" : undefined}
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className:
                  "w-full justify-start! gap-2.5! text-[13px]! aria-[current=page]:bg-(--color-fg)/10 @max-2xl/stage:min-h-11",
              })}
              onClick={() => selectSection(name)}
            >
              <Icon size={16} strokeWidth={1.65} />
              {name}
            </button>
          </div>
        ))}
        {!matches.length && (
          <p role="status" className={muted}>
            No matching settings.
          </p>
        )}
        <div className="mt-auto">
          {apiKeysUrl && (
            <a href={apiKeysUrl} className="block px-2 pt-4 underline">
              API keys ↗
            </a>
          )}
        </div>
        {profile["Full name"] && (
          <div className="flex items-center gap-2 px-1 pt-3">
            <Avatar name={profile["Full name"] || "Account"} src={photo || undefined} size={28} />
            <div className="min-w-0">
              <p className="truncate font-medium">{profile["Full name"]}</p>
              <p className="truncate text-xs text-(--color-muted)">@{profile.Username}</p>
            </div>
          </div>
        )}
      </nav>
      <div
        className={"min-w-0 flex-1 flex-col @2xl/stage:flex " + (navigation ? "hidden" : "flex")}
      >
        <div className="flex items-center gap-2 border-b border-(--color-border) px-3 py-2 @2xl/stage:px-5">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Show settings menu"
            className="@2xl/stage:hidden"
            onClick={() => {
              setNavigation(true)
              requestAnimationFrame(() => search.current?.focus())
            }}
          >
            <PanelLeft size={16} />
          </Button>
          <span className="text-(--color-muted)">Settings</span>
          <span className="text-(--color-muted)">/</span>
          <span className="font-medium">{section}</span>
          {thumbnail ? (
            <X className="ml-auto" size={16} />
          ) : (
            <Dialog.Close
              render={
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="ml-auto"
                  aria-label="Close settings"
                />
              }
            >
              <X size={16} />
            </Dialog.Close>
          )}
        </div>
        <div
          key={section}
          className="@container/settings min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin] [--row-space:10px]"
        >
          <div className="px-4 pt-4 pb-6 @md/settings:px-5">
            {section === "Account" ? (
              <>
                <Profile
                  profile={profile}
                  save={(profile) => update({ profile })}
                  photo={photo}
                  setPhoto={(photo) => update({ photo })}
                />
                {account && <div className="mt-8">{account}</div>}
              </>
            ) : section === "Billing" ? (
              billing && <Billing billing={billing} />
            ) : (
              <>
                {section === "Personalization" && (
                  <div className="mb-7">
                    <Personalization
                      settings={style}
                      update={(personalization) => update({ personalization })}
                      nickname={profile.Nickname}
                      options={options}
                    />
                  </div>
                )}
                <OptionsPanel
                  popup={popup}
                  name={section}
                  values={options}
                  update={(options) => update({ options })}
                />
                {section === "Wellbeing" && (
                  <>
                    {options.quiet && (
                      <Schedule value={schedule} update={(schedule) => update({ schedule })} />
                    )}
                    {report}
                  </>
                )}
                {section === "Plugins" && plugins}
                {section === "Privacy" && (
                  <>
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                      <Heading
                        title="Your data"
                        hint="Download your profile and preferences as JSON."
                      />
                      <Button size="sm" variant="outline" onClick={exportSettings}>
                        Download
                      </Button>
                    </div>
                    {privacy}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
  const layer =
    "absolute inset-0 flex items-center justify-center p-3 @2xl/stage:p-8 @4xl/stage:p-12"
  return (
    <div
      ref={stage}
      className={
        "@container/stage relative isolate flex w-full items-center justify-center overflow-clip bg-(--color-surface) " +
        (embedded ? "h-full" : "h-dvh")
      }
    >
      {background && (
        <img src={background} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
      )}
      {thumbnail ? (
        <div className={layer}>
          <div className={shell + " " + appearance}>{content}</div>
        </div>
      ) : (
        <Dialog.Root modal="trap-focus" open={open} disablePointerDismissal onOpenChange={setOpen}>
          <Dialog.Trigger render={<Button className="shadow-lg" />}>
            <Settings size={16} /> Open settings
          </Dialog.Trigger>
          <Dialog.Portal container={stage}>
            <div
              className={layer + " bg-black/10"}
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpen(false)
              }}
            >
              <Dialog.Popup
                aria-label="Settings"
                ref={popup}
                initialFocus={popup}
                className={
                  shell +
                  " " +
                  appearance +
                  (options.motion ? " transition-none! " : " ") +
                  " transition-[opacity,scale] duration-200 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none"
                }
              >
                {content}
              </Dialog.Popup>
            </div>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  )
}
