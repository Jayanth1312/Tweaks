import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react"
import { Minus, Plus, Search } from "lucide-react"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import { SidebarToggleIcon } from "@/components/ui/sidebar-toggle-icon"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip"
import { springs } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

export type SidebarMode = "expanded" | "compact" | "closed"
export type SidebarVariant = "classic" | "split"

interface SidebarLink {
  label: string
  icon?: ReactNode
  count?: number
}

export interface SidebarItem extends SidebarLink {
  icon: ReactNode
  children?: (string | SidebarLink)[]
}

export interface SidebarProps {
  brand: ReactNode
  items: SidebarItem[]
  utilities?: SidebarItem[]
  active: string
  onSelect: (label: string) => void
  mode: SidebarMode
  onModeChange: (mode: SidebarMode) => void
  variant?: SidebarVariant
  collapseTo?: "compact" | "closed"
  defaultSection?: string
  searchable?: boolean
  footer?: ReactNode
  children?: ReactNode
}

function links(item: SidebarItem): SidebarLink[] {
  return (
    item.children?.map((child) => (typeof child === "string" ? { label: child } : child)) ?? []
  )
}

function NavRow({
  item,
  selected,
  compact,
  highlightIcon = compact,
  expanded,
  onClick,
}: {
  item: SidebarLink
  selected: boolean
  compact?: boolean
  highlightIcon?: boolean
  expanded?: boolean
  onClick: () => void
}) {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const row = (
    <motion.button
      type="button"
      aria-label={item.label}
      aria-current={selected ? "page" : undefined}
      aria-expanded={expanded}
      onClick={onClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className={cn(
        "relative isolate flex h-9 cursor-pointer items-center pointer-coarse:h-11 rounded-[9px] text-left text-sm font-medium whitespace-nowrap text-(--color-fg)/70 outline-none transition-colors hover:text-(--color-fg) focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--color-fg)/30",
        compact
          ? "mx-auto size-9 justify-center p-0 pointer-coarse:size-11"
          : "w-full gap-1 pr-2",
        selected && "text-(--color-fg)",
        selected && !(highlightIcon && item.icon) && "bg-(--color-fg)/[0.065] dark:bg-(--color-fg)/10",
      )}
    >
      {hovered && !selected && (
        <motion.span
          layoutId={reduced ? undefined : "hover"}
          transition={springs.fast}
          className="absolute inset-0 -z-10 rounded-[inherit] bg-(--color-fg)/5"
        />
      )}
      {item.icon && (
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-[9px] pointer-coarse:size-11 [&>svg]:size-[17px] [&>svg]:stroke-[1.65]",
            selected && highlightIcon && "bg-(--color-fg)/[0.065] dark:bg-(--color-fg)/10",
            !selected && "opacity-80",
          )}
        >
          {item.icon}
        </span>
      )}
      {!compact && (
        <>
          <span className="truncate">{item.label}</span>
          {item.count != null && (
            <span className="ml-auto min-w-5 rounded-md border border-(--color-border) bg-(--color-panel) px-1 text-center text-[11px] leading-[18px] tabular-nums">
              {item.count}
            </span>
          )}
          {expanded !== undefined && (
            <motion.span
              className="ml-auto text-(--color-muted)"
              initial={false}
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={reduced ? { duration: 0 } : springs.bouncy}
            >
              {expanded ? <Minus size={15} /> : <Plus size={15} />}
            </motion.span>
          )}
        </>
      )}
    </motion.button>
  )
  return compact ? (
    <Tooltip content={item.label} side="right" delayDuration={180}>
      {row}
    </Tooltip>
  ) : (
    row
  )
}

export function Sidebar({
  brand,
  items,
  utilities = [],
  active,
  onSelect,
  mode,
  onModeChange,
  variant = "classic",
  collapseTo = "compact",
  defaultSection,
  searchable = true,
  footer,
  children,
}: SidebarProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [mobile, setMobile] = useState(false)
  const id = useId()
  const reduced = useReducedMotion()
  const [query, setQuery] = useState("")
  const restoreToggleFocus = useRef(false)
  const search = useRef<HTMLInputElement>(null)
  const entries = [...items, ...utilities]
  const [section, setSection] = useState(
    () =>
      defaultSection ??
      entries.find((item) => links(item).some((child) => child.label === active))?.label,
  )
  const split = variant === "split"
  const compact = mode === "compact"
  const framed = children != null
  const closed = mode === "closed"
  const overlay = framed && mobile && mode === "expanded"

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setMobile(entry.contentRect.width < 512))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const dismiss = useEffectEvent(() => onModeChange(collapseTo))

  useEffect(() => {
    if (!overlay) return
    const element = frame.current
    const panel = element?.querySelector("aside")
    const focusable = () => Array.from(panel?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [href], [tabindex="0"]',
    ) ?? []).filter((node) => node.getClientRects().length > 0 && !node.closest("[inert]"))
    const previous = document.activeElement as HTMLElement | null
    focusable()[0]?.focus({ preventScroll: true })
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        dismiss()
      }
      if (event.key === "Tab") {
        const nodes = focusable()
        const target = event.shiftKey ? nodes.at(-1) : nodes[0]
        if (document.activeElement === (event.shiftKey ? nodes[0] : nodes.at(-1))) {
          event.preventDefault()
          target?.focus()
        }
      }
    }
    element?.addEventListener("keydown", handleKey)
    return () => {
      element?.removeEventListener("keydown", handleKey)
      requestAnimationFrame(() => {
        const target = previous?.isConnected
          ? previous
          : element?.querySelector<HTMLElement>("button[aria-controls]")
        target?.focus({ preventScroll: true })
      })
    }
  }, [overlay])
  const icons = split || compact
  const current =
    entries.find((item) => item.label === section) ??
    entries.find((item) => item.children?.length) ??
    entries[0]
  const filter = compact ? "" : query.trim().toLowerCase()
  const matches = (item: SidebarLink) => item.label.toLowerCase().includes(filter)
  const transition = {
    type: "tween" as const,
    duration: reduced ? 0 : 0.24,
    ease: [0.22, 1, 0.36, 1] as const,
  }
  const toggleLabel =
    compact || closed
      ? "Open sidebar"
      : collapseTo === "closed"
        ? "Close sidebar"
        : "Collapse sidebar"

  function select(label: string) {
    setQuery("")
    onSelect(label)
    if (overlay) onModeChange(collapseTo)
  }

  function renderItem(item: SidebarItem) {
    const children = links(item)
    const visible = matches(item) ? children : children.filter(matches)
    if (!split && !matches(item) && !visible.length) return null
    const group = children.length > 0
    const expanded = !icons && (section === item.label || !!filter)
    const selected = split
      ? current === item
      : active === item.label || (!expanded && children.some((child) => child.label === active))
    return (
      <div key={item.label}>
        <NavRow
          item={item}
          compact={icons}
          highlightIcon={icons}
          selected={selected}
          expanded={group ? (split ? selected && !compact : expanded) : undefined}
          onClick={() => {
            if (!group) {
              if (split) {
                setSection(item.label)
                if (compact) onModeChange("expanded")
              }
              return select(item.label)
            }
            setQuery("")
            if (compact) onModeChange("expanded")
            setSection(expanded ? undefined : item.label)
            if (split && !children.some((child) => child.label === active))
              onSelect(children[0].label)
          }}
        />
        <AnimatePresence initial={false}>
          {group && expanded && (
            <motion.div
              key="links"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={transition}
              className="overflow-hidden pl-[27px]"
            >
              {visible.map((child) => (
                <NavRow
                  key={child.label}
                  item={child}
                  selected={active === child.label}
                  onClick={() => {
                    setSection(item.label)
                    select(child.label)
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  const toggle = (
    <Tooltip content={toggleLabel} side="right" delayDuration={180}>
      <Button
        size="icon"
        variant="ghost"
        aria-label={toggleLabel}
        ref={(element) => {
          if (element && restoreToggleFocus.current) {
            element.focus({ preventScroll: true })
            restoreToggleFocus.current = false
          }
        }}
        aria-controls={closed && !framed ? undefined : id}
        aria-expanded={mode === "expanded"}
        className={cn(
          "shrink-0 rounded-[9px] text-(--color-muted) hover:text-(--color-fg) pointer-coarse:size-11",
          compact && "absolute inset-0 size-full opacity-0 hover:opacity-100 focus-visible:opacity-100",
          closed && "text-(--color-fg)",
        )}
        onClick={(event) => {
          restoreToggleFocus.current = event.detail === 0
          onModeChange(mode === "expanded" ? collapseTo : "expanded")
        }}
      >
        <SidebarToggleIcon showSidebar={mode === "expanded"} animateOnMount className="size-5" />
      </Button>
    </Tooltip>
  )

  const field = searchable && !compact && (
    <div className="mb-2">
      <Input
        ref={search}
        aria-label="Search navigation"
        placeholder="Search"
        size="sm"
        leadingIcon={<Search size={16} />}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </div>
  )
  const panelLinks = current
    ? (current.children?.length ? links(current) : [current]).filter(matches)
    : []
  const noResults = <p className="p-2 text-sm text-(--color-muted)">No matches</p>

  const navigation = (
    <AnimatePresence initial={false} mode="wait">
      {closed && !framed ? (
        <motion.div
          key="closed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={transition}
          className="w-fit"
        >
          {toggle}
        </motion.div>
      ) : (
        <motion.aside
          key="open"
          id={id}
          inert={closed}
          data-state={mode}
          data-variant={variant}
          role={overlay ? "dialog" : undefined}
          aria-modal={overlay || undefined}
          aria-label="Workspace navigation"
          initial={framed ? false : { width: 36, opacity: 0 }}
          animate={framed ? undefined : { width: compact ? 52 : split ? 316 : 276, opacity: 1 }}
          exit={{ width: 36, opacity: 0 }}
          transition={transition}
          className={cn(
            "relative flex h-full shrink-0 flex-col overflow-hidden text-(--color-fg)",
            framed
              ? "w-[min(276px,100cqw)] bg-(--color-surface) transition-[width] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)] data-[variant=split]:data-[state=expanded]:w-[min(280px,100cqw)] data-[state=compact]:w-[52px] data-[state=closed]:w-0 dark:data-[variant=split]:bg-(--color-surface-2) motion-reduce:transition-none"
              : "max-w-full rounded-[19px] border border-(--color-border) bg-(--color-panel) shadow-[0_2px_4px_rgb(0_0_0/0.035),0_12px_36px_-12px_rgb(0_0_0/0.13)] dark:bg-(--color-surface-2)",
            framed && mobile && "absolute inset-y-0 left-0 z-20",
          )}
        >
          <div className="flex min-h-0 flex-1">
            <div
              className={cn(
                "flex min-h-0 shrink-0 flex-col pt-2 pointer-coarse:pt-1",
                split
                  ? "w-[52px] items-center"
                  : cn("w-[276px] max-w-[100cqw] px-2 pointer-coarse:px-1", compact && "[&>nav]:w-9 pointer-coarse:[&>nav]:w-11"),
              )}
            >
              {split && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-1 left-1 w-[44px] rounded-[13px] border border-(--color-border) bg-(--color-panel) dark:bg-(--color-panel-float)"
                />
              )}
              <div
                className={cn(
                  "relative mb-2 flex h-9 shrink-0 items-center gap-1 pointer-coarse:h-11",
                  compact && "group/logo w-9 pointer-coarse:w-11",
                  icons ? "justify-center" : "justify-between",
                )}
              >
                {compact ? (
                  <>
                    <span inert aria-hidden className="pointer-events-none grid place-items-center group-hover/logo:opacity-0 group-focus-within/logo:opacity-0">
                      {brand}
                    </span>
                    {toggle}
                  </>
                ) : brand}
                {!icons && !closed && toggle}
              </div>
              {!split && field}
              <LayoutGroup id={id}>
                <nav
                  aria-label="Workspace"
                  className="no-scrollbar relative flex min-h-0 w-full flex-1 flex-col overflow-y-auto [&>*]:shrink-0"
                >
                  {compact && searchable && (
                    <NavRow
                      compact
                      item={{ label: "Search navigation", icon: <Search /> }}
                      selected={false}
                      onClick={() => {
                        onModeChange("expanded")
                        requestAnimationFrame(() => search.current?.focus())
                      }}
                    />
                  )}
                  {items.map(renderItem)}
                  {!split &&
                    filter &&
                    !entries.some((item) => matches(item) || links(item).some(matches)) &&
                    noResults}
                  {utilities.length > 0 && (
                    <div className="mt-auto w-full pt-3">{utilities.map(renderItem)}</div>
                  )}
                </nav>
              </LayoutGroup>
            </div>
            {split && (
              <motion.div
                key={current?.label}
                inert={compact || closed}
                initial={{ opacity: 0 }}
                animate={{ opacity: compact || closed ? 0 : 1 }}
                transition={transition}
                className={cn(
                  "flex shrink-0 flex-col px-2 pt-2 pointer-coarse:px-1 pointer-coarse:pt-1",
                  framed
                    ? "w-[min(228px,max(0px,calc(100cqw-52px)))]"
                    : "w-[264px]",
                )}
              >
                <div className="mb-2 flex h-9 shrink-0 items-center justify-between gap-1 pl-1 pointer-coarse:h-11 font-serif text-base font-semibold">
                  <span className="truncate">{current?.label}</span>
                  {mode === "expanded" && toggle}
                </div>
                {field}
                <LayoutGroup id={id + "-panel"}>
                  <nav
                    aria-label={current?.label}
                    className="no-scrollbar min-h-0 overflow-y-auto"
                  >
                    {panelLinks.map((link) => (
                      <NavRow
                        key={link.label}
                        item={link}
                        selected={active === link.label}
                        onClick={() => select(link.label)}
                      />
                    ))}
                    {!panelLinks.length && noResults}
                  </nav>
                </LayoutGroup>
              </motion.div>
            )}
          </div>
          {footer && (
            <div
              className={cn("relative shrink-0 px-2 pt-3 pb-2", !split && "w-[276px] max-w-[100cqw]", compact && "w-[52px]")}
            >
              {footer}
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )

  return (
    <TooltipProvider>
      {framed ? (
        <div ref={frame} className={cn("@container relative flex h-full w-full overflow-hidden rounded-[18px] border border-(--color-border) text-(--color-fg)", split ? "bg-(--color-surface) dark:bg-(--color-surface-2)" : "bg-(--color-panel) dark:bg-(--color-panel-float)")}>
          {navigation}
          {mobile && <div aria-hidden className={cn("shrink-0", compact || (overlay && collapseTo === "compact") ? "w-[52px]" : "w-0")} />}
          {overlay && (
            <button
              type="button"
              aria-label="Close navigation"
              tabIndex={-1}
              className="absolute inset-0 z-10 cursor-pointer bg-black/25"
              onClick={() => onModeChange(collapseTo)}
            />
          )}
          <div inert={overlay} className={cn("relative flex min-w-0 flex-1 flex-col", split && "m-1 overflow-hidden rounded-[13px] border border-(--color-border) bg-(--color-panel) dark:bg-(--color-panel-float)")}>
            {closed && <div className="shrink-0 px-2 pt-2 pointer-coarse:px-1 pointer-coarse:pt-1">{toggle}</div>}
            <div className="min-h-0 flex-1 overflow-auto">{children}</div>
          </div>
        </div>
      ) : navigation}
    </TooltipProvider>
  )
}
