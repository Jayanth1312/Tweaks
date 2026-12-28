import { useId, useState } from "react"
import {
  Archive, ArchiveRestore, CheckCheck, CircleCheck, Inbox,
  Mail, MailOpen, MessageSquare, UserPlus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface InboxItem {
  id: string
  kind: "comment" | "invite" | "approval"
  title: string
  message: string
  time: string
  read?: boolean
  archived?: boolean
}

interface InboxPageProps {
  items?: InboxItem[]
  defaultItems?: InboxItem[]
  onChange?: (items: InboxItem[]) => void
}

const icons = { comment: MessageSquare, invite: UserPlus, approval: CircleCheck }

export function InboxPage({ items, defaultItems = [], onChange }: InboxPageProps) {
  const [local, setLocal] = useState(defaultItems)
  const [view, setView] = useState("all")
  const [status, setStatus] = useState("")
  const titleId = useId()
  const entries = items ?? local
  const inbox = entries.filter((item) => !item.archived)
  const unread = inbox.filter((item) => !item.read)
  const archived = entries.filter((item) => item.archived)
  const visible = view === "archived" ? archived : view === "unread" ? unread : inbox

  function update(next: InboxItem[], announcement: string) {
    if (items === undefined) setLocal(next)
    onChange?.(next)
    setStatus(announcement)
  }

  function change(item: InboxItem, patch: Partial<InboxItem>, action: string) {
    update(entries.map((entry) => entry.id === item.id ? { ...entry, ...patch } : entry),
      `${action} — ${item.title}`)
  }

  return (
    <section aria-labelledby={titleId} className="@container/inbox min-h-full bg-(--color-bg) text-(--color-fg)">
      <div className="mx-auto max-w-3xl px-4 py-6 @lg/inbox:px-8 @lg/inbox:py-12">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 id={titleId} className="flex items-center gap-2 text-2xl font-medium tracking-tight">
            Inbox
            <span className="rounded-full bg-(--color-surface-2) px-2 py-0.5 font-mono text-xs tabular-nums">
              {unread.length}<span className="sr-only"> unread</span>
            </span>
          </h1>
          {view !== "archived" && (
            <Button
              variant="outline"
              size="sm"
              className="pointer-coarse:min-h-11"
              disabled={!unread.length}
              onClick={() => update(entries.map((item) => item.archived ? item : { ...item, read: true }), "All caught up")}
            >
              <CheckCheck aria-hidden="true" className="size-4" />
              Mark all as read
            </Button>
          )}
        </header>
        <span role="status" className="sr-only">{status}</span>
        <Tabs variant="underline" value={view} onValueChange={setView} className="gap-0">
          <TabsList aria-label="Filter notifications">
            <TabsTrigger className="hit-area-44 px-2" value="all">All</TabsTrigger>
            <TabsTrigger className="hit-area-44 px-2" value="unread">Unread</TabsTrigger>
            <TabsTrigger className="hit-area-44 px-2" value="archived">Archived</TabsTrigger>
          </TabsList>
          <TabsContent value={view}>
            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-sm text-(--color-muted)">
                <Inbox aria-hidden="true" className="size-7" strokeWidth={1.5} />
                {view === "unread" ? "You’re all caught up" : view === "archived" ? "No archived notifications" : "Your inbox is empty"}
              </div>
            ) : (
              <ul className="divide-y divide-(--color-border)">
                {visible.map((item) => {
                  const Icon = icons[item.kind]
                  const ReadIcon = item.read ? Mail : MailOpen
                  const ArchiveIcon = item.archived ? ArchiveRestore : Archive
                  const readAction = item.read ? "Mark as unread" : "Mark as read"
                  const archiveAction = item.archived ? "Restore to inbox" : "Archive"
                  return (
                    <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 py-5 @lg/inbox:grid-cols-[auto_minmax(0,1fr)_auto]">
                      <span className="squircle-corners relative grid size-10 place-items-center rounded-xl bg-(--color-surface)">
                        <Icon aria-hidden="true" className="size-5" strokeWidth={1.6} />
                        {!item.read && (
                          <span className="absolute top-0 right-0 size-2 rounded-full bg-(--color-accent) ring-2 ring-(--color-bg)">
                            <span className="sr-only">Unread</span>
                          </span>
                        )}
                      </span>
                      <div className="space-y-1 text-sm [overflow-wrap:anywhere]">
                        <h2 className={item.read ? "font-normal" : "font-medium"}>{item.title}</h2>
                        <p className="leading-5 text-(--color-muted)">{item.message}</p>
                        <p className="text-xs text-(--color-muted)">{item.time}</p>
                      </div>
                      <div className="col-start-2 flex justify-end gap-2 text-(--color-muted) @lg/inbox:col-start-3">
                        <Button
                          variant="ghost" size="icon" className="hit-area-44"
                          title={readAction} aria-label={`${readAction} — ${item.title}`}
                          onClick={() => change(item, { read: !item.read }, readAction)}
                        >
                          <ReadIcon aria-hidden="true" className="size-4" />
                        </Button>
                        <Button
                          variant="ghost" size="icon" className="hit-area-44"
                          title={archiveAction} aria-label={`${archiveAction} — ${item.title}`}
                          onClick={() => change(item, { archived: !item.archived }, archiveAction)}
                        >
                          <ArchiveIcon aria-hidden="true" className="size-4" />
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  )
}

export default InboxPage
