import * as React from "react"
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export type SortDirection = "asc" | "desc"

export interface DataTableColumn<TData> {
  id: string
  header: React.ReactNode
  accessorKey?: keyof TData
  sortValue?: (row: TData) => string | number
  sortable?: boolean
  align?: "start" | "center" | "end"
  headerClassName?: string
  cellClassName?: string
  cell: (row: TData, index: number) => React.ReactNode
}

export interface DataTableSelectionAction<TData> {
  id: string
  label: string
  destructive?: boolean
  onClick: (selectedRows: TData[]) => void
}

export interface DataTableProps<TData>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  data: TData[]
  columns: DataTableColumn<TData>[]
  getRowId?: (row: TData, index: number) => string
  /** Enables row checkboxes and the floating bulk-action bar (default true). */
  selectable?: boolean
  /** Controlled selected row IDs. */
  selectedIds?: string[]
  /** Initial selected row IDs for uncontrolled usage. */
  defaultSelectedIds?: string[]
  /** Callback fired whenever selected row IDs change. */
  onSelectedIdsChange?: (ids: string[]) => void
  /** Actions shown in the floating selection bar when rows are selected. */
  selectionActions?: DataTableSelectionAction<TData>[]
  /** Noun used in "{n} selected {selectionLabel}" (default 'items'). */
  selectionLabel?: string
  /** Enables built-in search input in the toolbar (default true). */
  searchable?: boolean
  searchPlaceholder?: string
  searchQuery?: string
  onSearchQueryChange?: (query: string) => void
  /** Keys or custom matcher used by built-in search. */
  searchFilter?: (row: TData, query: string) => boolean
  /** Optional custom controls rendered on the left of the toolbar. */
  toolbarStart?: React.ReactNode
  /** Optional custom controls rendered before search on the right of the toolbar. */
  toolbarEnd?: React.ReactNode
  /** Optional hover/focus row actions rendered on the trailing edge of each row. */
  renderRowActions?: (row: TData) => React.ReactNode
  /** Optional click handler when clicking a row body. */
  onRowClick?: (row: TData) => void
  /** Default sort column ID. */
  defaultSortId?: string
  /** Default sort direction. */
  defaultSortDirection?: SortDirection
  /** Empty state message when no rows match. */
  emptyMessage?: string
  pagination?: { page: number; size: number; onPageChange: (page: number) => void }
  renderPagination?: (page: number, pageCount: number) => React.ReactNode
}

function defaultGetRowId<TData>(row: TData, index: number): string {
  if (
    row &&
    typeof row === "object" &&
    "id" in row &&
    (typeof (row as { id?: unknown }).id === "string" ||
      typeof (row as { id?: unknown }).id === "number")
  ) {
    return String((row as { id: string | number }).id)
  }
  return String(index)
}

export function DataTableSparkline({
  values,
  trend = "up",
  className,
}: {
  values: number[]
  trend?: "up" | "down" | "neutral"
  className?: string
}) {
  if (values.length < 2) return null
  const w = 56
  const h = 20
  const pad = 2
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  const points = values
    .map((val, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2)
      const y = h - pad - ((val - min) / span) * (h - pad * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")

  const strokeColor =
    trend === "up"
      ? "var(--color-success)"
      : trend === "down"
        ? "var(--color-error)"
        : "var(--color-muted)"

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 overflow-visible", className)}
    >
      <polyline
        points={points}
        stroke={strokeColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DataTableSignalBadge({
  level,
  label,
  className,
}: {
  level: "high" | "mid" | "low"
  label?: string
  className?: string
}) {
  const activeBars = level === "high" ? 3 : level === "mid" ? 2 : 1
  const toneClass =
    level === "high"
      ? "bg-(--color-success)/10 text-(--color-success) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-success)_26%,transparent)]"
      : level === "mid"
        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 shadow-[inset_0_0_0_1px_color-mix(in_srgb,#f59e0b_28%,transparent)]"
        : "bg-(--color-error)/10 text-(--color-error) shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-error)_26%,transparent)]"

  return (
    <span
      className={cn(
        "squircle-corners inline-flex h-6 items-center justify-center gap-1.5 rounded-[8px] px-2 text-[11px] font-medium leading-none tracking-[0.04em] uppercase select-none",
        toneClass,
        className
      )}
    >
      <span
        className="inline-flex h-2.5 shrink-0 items-end gap-[2px]"
        aria-hidden="true"
      >
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              "w-[2.5px] rounded-full bg-current transition-opacity",
              bar <= activeBars ? "opacity-100" : "opacity-25"
            )}
            style={{ height: 3 + bar * 2 }}
          />
        ))}
      </span>
      <span className="inline-flex items-center leading-none">
        {label ?? level.toUpperCase()}
      </span>
    </span>
  )
}

export function DataTable<TData>({
  data,
  columns,
  getRowId = defaultGetRowId,
  selectable = true,
  selectedIds: controlledSelectedIds,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  selectionActions,
  selectionLabel = "items",
  searchable = true,
  searchPlaceholder = "Search...",
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
  searchFilter,
  toolbarStart,
  toolbarEnd,
  renderRowActions,
  onRowClick,
  defaultSortId,
  defaultSortDirection = "desc",
  emptyMessage = "No matching records found.",
  pagination,
  renderPagination,
  className,
  ...props
}: DataTableProps<TData>) {
  const prefersReducedMotion = useReducedMotion() ?? false

  const [internalSelectedIds, setInternalSelectedIds] =
    React.useState<string[]>(defaultSelectedIds)
  const isSelectedControlled = controlledSelectedIds !== undefined
  const selectedIds = isSelectedControlled
    ? controlledSelectedIds
    : internalSelectedIds

  const [internalQuery, setInternalQuery] = React.useState("")
  const isQueryControlled = controlledSearchQuery !== undefined
  const query = isQueryControlled ? controlledSearchQuery : internalQuery

  const [sortId, setSortId] = React.useState<string | null>(
    defaultSortId ?? null
  )
  const [sortDirection, setSortDirection] =
    React.useState<SortDirection>(defaultSortDirection)

  const updateSelected = React.useCallback(
    (next: string[]) => {
      if (!isSelectedControlled) setInternalSelectedIds(next)
      onSelectedIdsChange?.(next)
    },
    [isSelectedControlled, onSelectedIdsChange]
  )

  const updateQuery = React.useCallback(
    (next: string) => {
      if (!isQueryControlled) setInternalQuery(next)
      onSearchQueryChange?.(next)
    },
    [isQueryControlled, onSearchQueryChange]
  )

  const filteredData = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data
    return data.filter((row) => {
      if (searchFilter) return searchFilter(row, q)
      if (!row || typeof row !== "object") return false
      return Object.values(row as Record<string, unknown>).some((val) =>
        String(val ?? "")
          .toLowerCase()
          .includes(q)
      )
    })
  }, [data, query, searchFilter])

  const sortedData = React.useMemo(() => {
    if (!sortId) return filteredData
    const col = columns.find((c) => c.id === sortId)
    if (!col) return filteredData
    const getter =
      col.sortValue ??
      (col.accessorKey
        ? (row: TData) => {
            const v = row[col.accessorKey!]
            return typeof v === "number" ? v : String(v ?? "")
          }
        : null)
    if (!getter) return filteredData

    return [...filteredData].sort((a, b) => {
      const av = getter(a)
      const bv = getter(b)
      let cmp = 0
      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv
      } else {
        cmp = String(av).localeCompare(String(bv), undefined, {
          numeric: true,
          sensitivity: "base",
        })
      }
      return sortDirection === "asc" ? cmp : -cmp
    })
  }, [filteredData, columns, sortId, sortDirection])

  const pageSize = Math.max(1, pagination?.size ?? sortedData.length)
  const pageCount = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const page = Math.max(0, Math.min(pagination?.page ?? 0, pageCount - 1))
  const visibleRowEntries = React.useMemo(
    () =>
      sortedData.slice(page * pageSize, (page + 1) * pageSize).map((row, idx) => ({
        row,
        id: getRowId(row, page * pageSize + idx),
        idx: page * pageSize + idx,
      })),
    [sortedData, getRowId, page, pageSize]
  )

  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds])
  const selectedVisibleCount = visibleRowEntries.filter((e) =>
    selectedSet.has(e.id)
  ).length
  const allVisibleSelected =
    visibleRowEntries.length > 0 &&
    selectedVisibleCount === visibleRowEntries.length
  const someVisibleSelected =
    selectedVisibleCount > 0 && selectedVisibleCount < visibleRowEntries.length

  const selectedRows = React.useMemo(
    () =>
      data.filter((row, idx) => selectedSet.has(getRowId(row, idx))),
    [data, selectedSet, getRowId]
  )

  const handleToggleAll = () => {
    if (allVisibleSelected || someVisibleSelected) {
      const visibleIds = new Set(visibleRowEntries.map((e) => e.id))
      updateSelected(selectedIds.filter((id) => !visibleIds.has(id)))
    } else {
      const next = new Set(selectedIds)
      for (const entry of visibleRowEntries) next.add(entry.id)
      updateSelected(Array.from(next))
    }
  }

  const handleToggleRow = (id: string) => {
    if (selectedSet.has(id)) {
      updateSelected(selectedIds.filter((item) => item !== id))
    } else {
      updateSelected([...selectedIds, id])
    }
  }

  const handleSort = (col: DataTableColumn<TData>) => {
    if (!col.sortable) return
    pagination?.onPageChange(0)
    playClickSound()
    if (sortId !== col.id) {
      setSortId(col.id)
      setSortDirection("desc")
    } else if (sortDirection === "desc") {
      setSortDirection("asc")
    } else {
      setSortId(null)
    }
  }

  const showToolbar = Boolean(toolbarStart || toolbarEnd || searchable)

  return (
    <div
      className={cn(
        "relative flex w-full min-w-0 flex-col gap-3 text-(--color-fg)",
        className
      )}
      {...props}
    >
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          {toolbarStart ? (
            <div className="flex flex-wrap items-center gap-2">
              {toolbarStart}
            </div>
          ) : (
            <div />
          )}

          <div className="flex w-full min-w-0 flex-wrap items-center gap-2.5 sm:w-auto">
            {toolbarEnd}

            {searchable && (
              <Input
                type="text"
                size="sm"
                value={query}
                onChange={(e) => {
                  pagination?.onPageChange(0)
                  updateQuery(e.target.value)
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                leadingIcon={<Search className="size-3.5" />}
                clearable
                onClear={() => {
                  pagination?.onPageChange(0)
                  updateQuery("")
                }}
                containerClassName="w-full min-w-0 sm:w-56"
              />
            )}
          </div>
        </div>
      )}

      <div className="squircle-corners relative overflow-hidden rounded-[18px] border border-(--color-border) bg-(--color-panel)">
        <div className="no-scrollbar overflow-x-auto">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-(--color-border) bg-(--color-surface)/60">
                {selectable && (
                  <th className="w-11 px-4 py-3 text-start">
                    <div className="flex items-center">
                      <Checkbox
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        onCheckedChange={handleToggleAll}
                        aria-label="Select all rows"
                      />
                    </div>
                  </th>
                )}
                {columns.map((col) => {
                  const isSorted = sortId === col.id
                  return (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={isSorted ? (sortDirection === "asc" ? "ascending" : "descending") : undefined}
                      className={cn(
                        "px-3 py-3 text-[11px] font-medium tracking-[0.06em] whitespace-nowrap text-(--color-muted) uppercase select-none",
                        col.align === "end"
                          ? "text-end"
                          : col.align === "center"
                            ? "text-center"
                            : "text-start",
                        col.headerClassName
                      )}
                    >
                      {col.sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className={cn(
                            "inline-flex cursor-pointer touch-manipulation items-center gap-1 rounded-md transition-colors hover:text-(--color-fg) focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none",
                            isSorted && "text-(--color-fg)"
                          )}
                        >
                          <span>{col.header}</span>
                          {isSorted ? (
                            sortDirection === "asc" ? (
                              <ArrowUp className="size-3 text-(--color-accent)" />
                            ) : (
                              <ArrowDown className="size-3 text-(--color-accent)" />
                            )
                          ) : (
                            <ArrowUpDown className="size-3 opacity-45" />
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  )
                })}
                {renderRowActions && (
                  <th className="w-24 px-3 py-3 text-end">
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)/70">
              {visibleRowEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      columns.length +
                      (selectable ? 1 : 0) +
                      (renderRowActions ? 1 : 0)
                    }
                    className="px-4 py-12 text-center text-sm text-(--color-muted)"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                visibleRowEntries.map(({ row, id, idx }) => {
                  const isSelected = selectedSet.has(id)
                  return (
                    <tr
                      key={id}
                      data-selected={isSelected ? "" : undefined}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      className={cn(
                        "group relative transition-colors duration-150",
                        onRowClick && "cursor-pointer",
                        isSelected
                          ? "bg-[color-mix(in_srgb,var(--color-fg)_3.5%,transparent)]"
                          : "hover:bg-[color-mix(in_srgb,var(--color-fg)_2.5%,transparent)]"
                      )}
                    >
                      {selectable && (
                        <td
                          className="w-11 px-4 py-3.5 align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handleToggleRow(id)}
                              aria-label={`Select row ${id}`}
                            />
                          </div>
                        </td>
                      )}

                      {columns.map((col) => (
                        <td
                          key={col.id}
                          className={cn(
                            "px-3 py-3.5 align-middle text-[13px]",
                            col.align === "end"
                              ? "text-end"
                              : col.align === "center"
                                ? "text-center"
                                : "text-start",
                            col.cellClassName
                          )}
                        >
                          {col.cell(row, idx)}
                        </td>
                      ))}

                      {renderRowActions && (
                        <td
                          className="px-3 py-3.5 text-end align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                            {renderRowActions(row)}
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {renderPagination?.(page, pageCount)}
      <AnimatePresence>
        {selectable && selectedIds.length > 0 && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.97 }
            }
            transition={
              prefersReducedMotion ? { duration: 0.01 } : springs.bouncy
            }
            className="pointer-events-auto mx-auto flex w-fit max-w-full flex-wrap items-center justify-center sm:divide-x sm:divide-(--color-bg)/15 overflow-hidden rounded-[14px] squircle-corners bg-(--color-fg) text-xs font-medium text-(--color-bg) shadow-[0_8px_28px_rgb(0_0_0/0.18)] dark:shadow-[0_12px_32px_rgb(0_0_0/0.55)]"
          >
            <span className="px-3.5 py-2 tabular-nums">
              {selectedIds.length} selected {selectionLabel}
            </span>

            {selectionActions?.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => {
                  playClickSound()
                  action.onClick(selectedRows)
                }}
                className={cn(
                  "cursor-pointer touch-manipulation px-3.5 py-2 transition-colors hover:bg-(--color-bg)/12 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none",
                  action.destructive && "text-red-300 dark:text-red-600"
                )}
              >
                {action.label}
              </button>
            ))}

            <button
              type="button"
              aria-label="Clear selection"
              onClick={() => {
                playClickSound()
                updateSelected([])
              }}
              className="hit-area-44 inline-flex cursor-pointer touch-manipulation items-center justify-center px-2.5 py-2 opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
