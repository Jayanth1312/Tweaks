import { useMemo, useState } from "react"
import { ArrowUpRight, MoreHorizontal } from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DataTable,
  DataTableSignalBadge,
  DataTableSparkline,
  type DataTableColumn,
} from "@/components/ui/data-table"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { playClickSound } from "@/lib/sound"

interface LeadRow {
  id: string
  name: string
  email: string
  source: string
  external?: boolean
  status: "PRE-SALE" | "CLOSED" | "LOST" | "CLOSING" | "NEW"
  size: number
  interest: number[]
  trend: "up" | "down"
  probability: "high" | "mid" | "low"
  lastAction: string
}

const INITIAL_LEADS: LeadRow[] = [
  {
    id: "lead-1",
    name: "Andy Shepard",
    email: "a.shepard@gmail.com",
    source: "ORGANIC",
    status: "PRE-SALE",
    size: 120000,
    interest: [20, 32, 28, 42, 40, 56],
    trend: "up",
    probability: "mid",
    lastAction: "Sep 12, 2024",
  },
  {
    id: "lead-2",
    name: "Emily Thompson",
    email: "e.thompson@acme.io",
    source: "SB2024",
    external: true,
    status: "CLOSED",
    size: 200000,
    interest: [18, 25, 42, 38, 55, 62],
    trend: "up",
    probability: "high",
    lastAction: "Sep 12, 2024",
  },
  {
    id: "lead-3",
    name: "Michael Carter",
    email: "m.carter@northstar.co",
    source: "SUMMER2",
    external: true,
    status: "PRE-SALE",
    size: 45000,
    interest: [58, 48, 52, 36, 30, 22],
    trend: "down",
    probability: "low",
    lastAction: "Sep 12, 2024",
  },
  {
    id: "lead-4",
    name: "David Anderson",
    email: "d.anderson@linear.dev",
    source: "DTJ25",
    external: true,
    status: "CLOSING",
    size: 80000,
    interest: [22, 30, 38, 46, 52, 65],
    trend: "up",
    probability: "high",
    lastAction: "Sep 12, 2024",
  },
  {
    id: "lead-5",
    name: "Lily Hernandez",
    email: "lily.h@studio.org",
    source: "ORGANIC",
    status: "LOST",
    size: 110000,
    interest: [60, 54, 44, 48, 32, 20],
    trend: "down",
    probability: "low",
    lastAction: "Sep 11, 2024",
  },
  {
    id: "lead-6",
    name: "Sophia Morgan",
    email: "s.morgan@craft.so",
    source: "AFF20",
    external: true,
    status: "NEW",
    size: 95000,
    interest: [28, 34, 41, 49, 54, 60],
    trend: "up",
    probability: "mid",
    lastAction: "Sep 11, 2024",
  },
]

function statusBadgeVariant(status: LeadRow["status"]) {
  switch (status) {
    case "CLOSED":
      return "success"
    case "LOST":
      return "destructive"
    case "CLOSING":
      return "accent"
    case "NEW":
      return "secondary"
    case "PRE-SALE":
    default:
      return "soft"
  }
}

export default function DataTableShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [rows, setRows] = useState<LeadRow[]>(INITIAL_LEADS)
  const [selectedIds, setSelectedIds] = useState<string[]>(["lead-2", "lead-4"])
  const [layoutMode, setLayoutMode] = useState("list")
  const [highOnly, setHighOnly] = useState(false)

  const displayedRows = useMemo(
    () => (highOnly ? rows.filter((r) => r.probability === "high") : rows),
    [rows, highOnly]
  )

  const columns: DataTableColumn<LeadRow>[] = useMemo(
    () => [
      {
        id: "lead",
        header: "Lead",
        sortable: true,
        sortValue: (row) => row.name,
        cell: (row) => (
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium text-(--color-fg)">
              {row.name}
            </span>
            <span className="truncate text-xs text-(--color-muted)">
              {row.email}
            </span>
          </div>
        ),
      },
      {
        id: "source",
        header: "Source",
        sortable: true,
        sortValue: (row) => row.source,
        cell: (row) => (
          <Badge variant="soft" size="sm" className="font-mono tracking-tight">
            <span className="inline-flex items-center gap-1 leading-none">
              <span>{row.source}</span>
              {row.external && (
                <ArrowUpRight
                  className="size-3 shrink-0 opacity-60"
                  aria-hidden="true"
                />
              )}
            </span>
          </Badge>
        ),
      },
      {
        id: "status",
        header: "Status",
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => (
          <Badge variant={statusBadgeVariant(row.status)} size="sm">
            {row.status}
          </Badge>
        ),
      },
      {
        id: "size",
        header: "Size",
        sortable: true,
        align: "end",
        sortValue: (row) => row.size,
        cell: (row) => (
          <span className="font-medium text-(--color-fg) tabular-nums">
            ${row.size.toLocaleString("en-US")}
          </span>
        ),
      },
      {
        id: "interest",
        header: "Interest",
        cell: (row) => (
          <DataTableSparkline values={row.interest} trend={row.trend} />
        ),
      },
      {
        id: "probability",
        header: "Probability",
        sortable: true,
        sortValue: (row) =>
          row.probability === "high" ? 3 : row.probability === "mid" ? 2 : 1,
        cell: (row) => <DataTableSignalBadge level={row.probability} />,
      },
      {
        id: "lastAction",
        header: "Last action",
        sortable: true,
        sortValue: (row) => row.lastAction,
        cell: (row) => (
          <span className="whitespace-nowrap text-(--color-muted) tabular-nums">
            {row.lastAction}
          </span>
        ),
      },
    ],
    []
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
    <div className="detail-preview-enter no-scrollbar flex h-full w-full items-start justify-center overflow-y-auto p-4 pt-14 pb-28 sm:p-6 sm:pt-14 sm:pb-24">
      <div className="w-full max-w-4xl">
        <DataTable
          data={displayedRows}
          columns={columns}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          selectionLabel="leads"
          searchPlaceholder="Search leads..."
          toolbarStart={
            <Tabs
              value={layoutMode}
              onValueChange={setLayoutMode}
              variant="segmented"
              size="sm"
              className="w-auto gap-0"
            >
              <TabsList>
                <TabsTrigger value="list">List</TabsTrigger>
                <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
              </TabsList>
            </Tabs>
          }
          toolbarEnd={
            <div className="flex items-center gap-2 pe-1">
              <Switch
                size="sm"
                checked={highOnly}
                onCheckedChange={setHighOnly}
                aria-label="High priority only"
              />
              <span className="text-xs font-medium text-(--color-muted) select-none">
                High intent
              </span>
            </div>
          }
          renderRowActions={() => (
            <>
              <Button variant="outline" size="sm" className="h-7 min-h-7 px-2.5 text-xs">
                Engage
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-7"
                aria-label="More options"
                onClick={() => playClickSound()}
              >
                <MoreHorizontal className="size-3.5" />
              </Button>
            </>
          )}
          selectionActions={[
            {
              id: "engage",
              label: "Engage",
              onClick: () => setSelectedIds([]),
            },
            {
              id: "export",
              label: "Export CSV",
              onClick: () => setSelectedIds([]),
            },
            {
              id: "delete",
              label: "Delete",
              destructive: true,
              onClick: (selected) => {
                const remove = new Set(selected.map((r) => r.id))
                setRows((prev) => prev.filter((r) => !remove.has(r.id)))
                setSelectedIds([])
              },
            },
          ]}
        />
      </div>
    </div>
  )
}
