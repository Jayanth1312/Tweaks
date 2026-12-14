import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { cva } from "class-variance-authority"
import { Search } from "lucide-react"
import { matchesSearch } from "@/lib/search-match"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export const COMMAND_MENU_VARIANTS = ["panel", "floating", "compact"] as const
export type CommandMenuVariant = (typeof COMMAND_MENU_VARIANTS)[number]

export type CommandMenuProps = Omit<ComponentProps<"div">, "defaultValue"> & {
  variant?: CommandMenuVariant
  /** The search query. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called when Escape is pressed with an empty query, for closing a surrounding dialog. */
  onDismiss?: () => void
  /** Label for the result listbox. */
  label?: string
  /** Enables subtle click and hover sounds (default true). */
  sound?: boolean
}

type MenuContext = {
  id: string
  query: string
  /** Consumes option rects captured just before the query changed, for the filter FLIP. */
  consumeFlip: () => Map<string, number> | null
  /** True once the first paint is done; rows that appear later fade in. */
  ready: boolean
  setQuery: (value: string) => void
  activeId: string | null
  setActiveId: (id: string | null) => void
  empty: boolean
  label: string
  variant: CommandMenuVariant
  sound: boolean
  listRef: RefObject<HTMLDivElement | null>
  onDismiss?: () => void
}

const Context = createContext<MenuContext | null>(null)

function useMenu(part: string) {
  const context = useContext(Context)
  if (!context) throw new Error(`${part} must be used within CommandMenu`)
  return context
}

const GroupContext = createContext<string | null>(null)
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

const EASE_POP = "cubic-bezier(0.16, 1, 0.3, 1)"
const EASE_QUINT = "cubic-bezier(0.23, 1, 0.32, 1)"
const HIGHLIGHT_NAME = "tweak-command-match"

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Set after the page's first paint: a menu mounted later was opened by something. */
let pageSettled = false

/** Ranges of every query term inside the list's option text, for the CSS Custom Highlight API. */
function matchRanges(list: HTMLElement, query: string) {
  const rawTerms = query.toLowerCase().split(/\s+/).filter(Boolean)
  const terms = Array.from(
    new Set(
      rawTerms.flatMap((term) =>
        /[-_]/.test(term)
          ? [term, ...term.split(/[-_]+/).filter(Boolean)]
          : [term]
      )
    )
  )
  const ranges: Range[] = []
  if (!terms.length) return ranges

  for (const option of list.querySelectorAll<HTMLElement>('[role="option"]')) {
    const walker = document.createTreeWalker(option, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement?.closest('kbd, [aria-hidden="true"]')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    })
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.toLowerCase() ?? ""
      for (const term of terms) {
        for (
          let at = text.indexOf(term);
          at !== -1;
          at = text.indexOf(term, at + term.length)
        ) {
          const range = document.createRange()
          range.setStart(node, at)
          range.setEnd(node, at + term.length)
          ranges.push(range)
        }
      }
    }
  }
  return ranges
}

function getEnabledOptions(list: HTMLElement | null) {
  return Array.from(
    list?.querySelectorAll<HTMLElement>(
      '[role="option"]:not([aria-disabled="true"])'
    ) ?? []
  )
}

const commandMenuVariants = cva(
  "squircle-corners flex min-w-0 origin-top flex-col overflow-hidden text-[13px]/[18px] text-(--color-fg)",
  {
    variants: {
      variant: {
        panel:
          "rounded-[16px] border-[0.5px] border-(--color-border) bg-(--color-panel) p-0",
        floating:
          "rounded-[18px] border-[0.5px] border-(--color-border-strong)/80 bg-(--color-panel-float) p-0 shadow-[0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-8px_rgb(0_0_0/0.16)] dark:shadow-[0_0_0_0.5px_oklch(1_0_0/14%),0_18px_44px_-6px_rgb(0_0_0/0.65)]",
        compact:
          "rounded-[14px] border-[0.5px] border-(--color-border) bg-(--color-panel) p-0",
      },
    },
    defaultVariants: {
      variant: "panel",
    },
  }
)

export function CommandMenu({
  variant = "panel",
  value,
  defaultValue = "",
  onValueChange,
  onDismiss,
  label = "Commands",
  sound = true,
  children,
  className,
  ...props
}: CommandMenuProps) {
  const id = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [internal, setInternal] = useState(defaultValue)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [empty, setEmpty] = useState(false)
  const [ready, setReady] = useState(false)
  const flip = useRef<Map<string, number> | null>(null)
  const query = value ?? internal

  // Keep the active option valid after filtering and when the result set changes.
  useIsomorphicLayoutEffect(() => {
    const visible = getEnabledOptions(listRef.current)
    const nextEmpty = !listRef.current?.querySelector('[role="option"]')
    if (nextEmpty !== empty) setEmpty(nextEmpty)
    if (!visible.some((option) => option.id === activeId)) {
      setActiveId(visible[0]?.id ?? null)
    }
  })

  const lastQuery = useRef(query)
  useIsomorphicLayoutEffect(() => {
    if (lastQuery.current === query) return
    lastQuery.current = query
    setActiveId(getEnabledOptions(listRef.current)[0]?.id ?? null)
  }, [query])

  const floating = variant === "floating"

  // Open: pop in from the input. A panel that is part of the page's first paint stays put;
  // one mounted later (by a trigger) or a floating palette always pops.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setReady(true)
      if (!pageSettled) pageSettled = true
    })
    const root = rootRef.current
    const opened = floating || pageSettled
    if (opened && root?.animate) {
      const reduced = prefersReducedMotion()
      root.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, scale: "0.96" },
              { opacity: 1, scale: "1" },
            ],
        {
          duration: reduced ? 120 : 180,
          easing: reduced ? "ease-out" : EASE_POP,
        }
      )
    }
    return () => cancelAnimationFrame(frame)
  }, [floating])

  // Matched characters turn foreground through the CSS Custom Highlight API, so item
  // children stay untouched and widths never change while typing.
  useEffect(() => {
    const list = listRef.current
    const registry = typeof CSS !== "undefined" ? CSS.highlights : undefined
    if (!list || !registry || typeof Highlight === "undefined") return
    registry.set(HIGHLIGHT_NAME, new Highlight(...matchRanges(list, query)))
    return () => {
      registry.delete(HIGHLIGHT_NAME)
    }
  })

  return (
    <Context.Provider
      value={{
        id,
        query,
        consumeFlip: () => {
          const snapshot = flip.current
          flip.current = null
          return snapshot
        },
        ready,
        setQuery: (next) => {
          const positions = new Map<string, number>()
          for (const option of listRef.current?.querySelectorAll<HTMLElement>(
            '[role="option"]'
          ) ?? []) {
            positions.set(option.id, option.offsetTop)
          }
          flip.current = positions
          if (value === undefined) setInternal(next)
          onValueChange?.(next)
        },
        activeId,
        setActiveId,
        empty,
        label,
        variant,
        sound,
        listRef,
        onDismiss,
      }}
    >
      <div
        data-slot="command-menu"
        data-variant={variant}
        className={cn(commandMenuVariants({ variant }), className)}
        {...props}
        ref={rootRef}
      >
        {children}
      </div>
    </Context.Provider>
  )
}

export type CommandMenuInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue"
> & {
  /** Shows the trailing `esc` shortcut pill (default true). */
  showEsc?: boolean
  /** Label shown inside the trailing shortcut pill (default "esc"). */
  escLabel?: string
}

export function CommandMenuInput({
  className,
  onChange,
  onKeyDown,
  onKeyUp,
  placeholder = "Search commands…",
  showEsc = true,
  escLabel = "esc",
  ...props
}: CommandMenuInputProps) {
  const context = useMenu("CommandMenuInput")
  const compact = context.variant === "compact"

  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    const list = getEnabledOptions(context.listRef.current)
    const index = list.findIndex((option) => option.id === context.activeId)
    let target: HTMLElement | undefined

    if (event.key === "ArrowDown") {
      target =
        list.length > 0
          ? list[index === -1 || index === list.length - 1 ? 0 : index + 1]
          : undefined
    } else if (event.key === "ArrowUp") {
      target =
        list.length > 0
          ? list[index <= 0 ? list.length - 1 : index - 1]
          : undefined
    } else if (event.key === "Home") {
      target = list[0]
    } else if (event.key === "End") {
      target = list[list.length - 1]
    } else if (event.key === "Enter") {
      if (event.nativeEvent.isComposing) return
      event.preventDefault()
      if (index >= 0) list[index]?.click()
      return
    } else if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      if (context.query) {
        if (context.sound) playClickSound()
        context.setQuery("")
      } else {
        context.onDismiss?.()
      }
      return
    } else {
      return
    }

    event.preventDefault()
    if (!target) return
    // Key repeat moves the highlight faster so it never trails the key.
    context.listRef.current?.toggleAttribute("data-repeat", event.repeat)
    context.setActiveId(target.id)
    target.scrollIntoView?.({ block: "nearest" })
  }

  return (
    <div
      data-slot="command-menu-input-row"
      className={cn(
        "flex flex-none items-center border-b border-(--color-border) text-(--color-muted)",
        compact ? "h-10 gap-2 px-3" : "h-12 gap-2.5 px-4"
      )}
    >
      <Search
        size={16}
        strokeWidth={1.75}
        aria-hidden="true"
        className="flex-none text-(--color-subtle)"
      />
      <input
        type="text"
        role="combobox"
        aria-label={context.label}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
        data-slot="command-menu-input"
        className={cn(
          "min-w-0 flex-1 border-0 bg-transparent text-(--color-fg) outline-none placeholder:text-(--color-subtle)",
          compact
            ? "h-6 text-base/[20px] sm:text-[12.5px]/[18px]"
            : "h-7 text-base/[20px] sm:text-[13.5px]/[18px]",
          className
        )}
        {...props}
        value={context.query}
        aria-expanded={!context.empty}
        aria-controls={`${context.id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={context.activeId ?? undefined}
        onChange={(event) => {
          onChange?.(event)
          if (!event.defaultPrevented) context.setQuery(event.target.value)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented) move(event)
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          context.listRef.current?.removeAttribute("data-repeat")
        }}
      />
      {showEsc && (
        <span
          aria-hidden="true"
          className="squircle-corners flex-none rounded-md border border-(--color-border) bg-(--color-surface) px-1.5 font-mono text-[11px]/[18px] font-medium text-(--color-muted) select-none"
        >
          {escLabel}
        </span>
      )}
    </div>
  )
}

export function CommandMenuList({
  className,
  children,
  style,
  ...props
}: ComponentProps<"div">) {
  const context = useMenu("CommandMenuList")
  const contentRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLSpanElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  const [measured, setMeasured] = useState(false)

  // The panel follows its results: measure the content and transition the list height.
  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current
    if (!content || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => setHeight(content.offsetHeight))
    observer.observe(content)
    setHeight(content.offsetHeight)
    const frame = requestAnimationFrame(() => setMeasured(true))
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  // One shared highlight slides to the active row.
  useIsomorphicLayoutEffect(() => {
    const highlight = highlightRef.current
    const row = context.activeId
      ? document.getElementById(context.activeId)
      : null
    if (!highlight) return
    if (!row || !context.listRef.current?.contains(row)) {
      highlight.style.opacity = "0"
      return
    }
    const wasHidden = highlight.style.opacity !== "1"
    if (wasHidden) highlight.style.transitionProperty = "none"
    highlight.style.translate = `0 ${row.offsetTop}px`
    highlight.style.height = `${row.offsetHeight}px`
    highlight.style.opacity = "1"
    if (wasHidden) {
      void highlight.offsetHeight
      highlight.style.transitionProperty = ""
    }
  })

  // Filter: surviving rows slide from where they were; new rows fade in without moving.
  useIsomorphicLayoutEffect(() => {
    const before = context.consumeFlip()
    const list = context.listRef.current
    if (!before || !list || prefersReducedMotion()) return
    for (const option of list.querySelectorAll<HTMLElement>('[role="option"]')) {
      if (typeof option.animate !== "function") continue
      const from = before.get(option.id)
      if (from === undefined) {
        option.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 120,
          easing: "ease-out",
        })
        continue
      }
      const dy = from - option.offsetTop
      if (Math.abs(dy) > 0.5) {
        option.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], {
          duration: 200,
          easing: EASE_QUINT,
        })
      }
    }
  }, [context.query])

  const compact = context.variant === "compact"

  return (
    <div
      role="listbox"
      aria-label={context.label}
      data-slot="command-menu-list"
      data-measured={measured || undefined}
      className={cn(
        "no-scrollbar relative max-h-80 overflow-y-auto overscroll-contain scroll-py-1",
        "data-measured:transition-[height] data-measured:duration-160 data-measured:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
        "[&_*::highlight(tweak-command-match)]:bg-transparent [&_*::highlight(tweak-command-match)]:text-(--color-fg)",
        className
      )}
      style={
        height === null ? style : { height: Math.min(height, 320), ...style }
      }
      {...props}
      ref={context.listRef}
      id={`${context.id}-list`}
    >
      <div
        ref={contentRef}
        data-slot="command-menu-list-content"
        className="relative p-1"
      >
        <span
          ref={highlightRef}
          aria-hidden="true"
          data-slot="command-menu-highlight"
          className={cn(
            "squircle-corners pointer-events-none absolute inset-x-1 top-0 bg-(--color-surface-2)/90 opacity-0",
            compact ? "rounded-[8px]" : "rounded-[10px]",
            "transition-[translate,opacity,background-color,scale] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] in-data-repeat:duration-100 motion-reduce:transition-[opacity,background-color]",
            "data-running:scale-[0.99] data-running:bg-(--color-fg)/12"
          )}
        />
        {children}
      </div>
    </div>
  )
}

export function CommandMenuGroup({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  useMenu("CommandMenuGroup")
  const labelId = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)

  useIsomorphicLayoutEffect(() => {
    const next = !ref.current?.querySelector('[role="option"]')
    if (next !== hidden) setHidden(next)
  })

  return (
    <GroupContext.Provider value={labelId}>
      <div
        role="group"
        aria-labelledby={labelId}
        data-slot="command-menu-group"
        className={cn(hidden ? "hidden" : "grid", "gap-0 pb-1", className)}
        {...props}
        ref={ref}
        hidden={hidden}
      >
        {children}
      </div>
    </GroupContext.Provider>
  )
}

export function CommandMenuGroupLabel({
  className,
  ...props
}: ComponentProps<"div">) {
  const labelId = useContext(GroupContext)
  if (!labelId) {
    throw new Error(
      "CommandMenuGroupLabel must be used within CommandMenuGroup"
    )
  }
  const context = useMenu("CommandMenuGroupLabel")
  const compact = context.variant === "compact"

  return (
    <div
      data-slot="command-menu-group-label"
      className={cn(
        "pt-2 pb-1.5 text-[11.5px]/4 font-normal text-(--color-subtle)",
        compact ? "px-2.5" : "px-3",
        className
      )}
      {...props}
      id={labelId}
    />
  )
}

export type CommandMenuItemProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Text matched against the query. */
  value: string
  /** Extra search terms, such as synonyms. */
  keywords?: readonly string[]
  disabled?: boolean
  onSelect?: () => void
}

export function CommandMenuItem({
  value,
  keywords = [],
  disabled = false,
  onSelect,
  onClick,
  onPointerDown,
  onPointerMove,
  className,
  ...props
}: CommandMenuItemProps) {
  const context = useMenu("CommandMenuItem")
  const id = useId()
  if (!matchesSearch([value, ...keywords].join(" "), context.query)) return null

  const active = context.activeId === id
  const compact = context.variant === "compact"

  // Run: flash the shared highlight for 120ms (scale .99 and a deeper tint).
  const flash = () => {
    const highlight = context.listRef.current?.querySelector<HTMLElement>(
      '[data-slot="command-menu-highlight"]'
    )
    if (!highlight) return
    highlight.setAttribute("data-running", "")
    window.setTimeout(() => highlight.removeAttribute("data-running"), 120)
  }

  return (
    <div
      role="option"
      data-slot="command-menu-item"
      className={cn(
        "squircle-corners relative flex touch-manipulation items-center font-medium select-none [&>svg]:size-4 [&>svg]:shrink-0",
        "transition-colors duration-(--motion-dur-fast) ease-out motion-reduce:transition-none [&>svg]:transition-colors [&>svg]:duration-100 [&>svg]:ease-out",
        compact
          ? "min-h-8 gap-2 rounded-[8px] px-2.5 text-[12.5px]/[18px]"
          : "min-h-9 gap-2.5 rounded-[10px] px-3 text-[13px]/[18px]",
        disabled
          ? "cursor-not-allowed text-(--color-subtle) [&>svg]:text-(--color-subtle) [&>svg]:opacity-60"
          : "cursor-pointer text-(--color-muted) data-active:text-(--color-fg) [&>svg]:text-(--color-subtle) data-active:[&>svg]:text-(--color-fg)",
        className
      )}
      {...props}
      id={id}
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-active={active || undefined}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (!disabled) event.preventDefault()
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.pointerType === "touch") return
        if (!disabled && !active) {
          if (context.sound) playHoverSound()
          context.setActiveId(id)
        }
      }}
      onClick={(event) => {
        onClick?.(event)
        if (disabled || event.defaultPrevented) return
        if (!active) context.setActiveId(id)
        if (context.sound) playClickSound()
        if (!prefersReducedMotion()) flash()
        onSelect?.()
      }}
    />
  )
}

export function CommandMenuShortcut({
  className,
  ...props
}: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-menu-shortcut"
      className={cn(
        "squircle-corners ml-auto min-w-5 rounded-md border border-(--color-border) bg-(--color-surface) px-1.5 text-center font-mono text-[11px]/[18px] font-medium text-(--color-muted)",
        className
      )}
      {...props}
    />
  )
}

export function CommandMenuEmpty({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  const context = useMenu("CommandMenuEmpty")
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!context.empty || !context.ready || prefersReducedMotion()) return
    ref.current?.animate?.(
      [
        { opacity: 0, translate: "0 4px" },
        { opacity: 1, translate: "0 0" },
      ],
      { duration: 200, easing: EASE_QUINT }
    )
  }, [context.empty, context.ready])

  return (
    <div
      ref={ref}
      role="status"
      data-slot="command-menu-empty"
      className={cn(
        context.empty ? "grid" : "hidden",
        "justify-items-center gap-1 px-4 pt-6 pb-8 text-center",
        className
      )}
      {...props}
    >
      {context.empty ? (
        <>
          <span
            aria-hidden="true"
            className="mb-2 grid size-8 place-items-center rounded-full bg-(--color-surface) text-(--color-muted)"
          >
            <Search size={16} strokeWidth={1.75} />
          </span>
          <span className="text-[13px]/[18px] font-medium text-(--color-fg)">
            {context.query
              ? `No results for “${context.query}”`
              : "No results"}
          </span>
          {children ? (
            <span className="text-[12.5px]/[18px] text-(--color-muted)">
              {children}
            </span>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

/** Optional key legend under the list. Put a context action in it with `ml-auto`. */
export function CommandMenuFooter({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  const context = useMenu("CommandMenuFooter")
  return (
    <div
      data-slot="command-menu-footer"
      className={cn(
        "flex flex-none items-center gap-3 border-t border-(--color-border) text-[11.5px]/4 text-(--color-subtle) pointer-coarse:hidden",
        context.variant === "compact" ? "h-8 px-3" : "h-10 px-4",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono text-(--color-muted)">↑↓</kbd>
            <span>Navigate</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono text-(--color-muted)">↵</kbd>
            <span>Open</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono text-(--color-muted)">esc</kbd>
            <span>Close</span>
          </span>
        </>
      )}
    </div>
  )
}

export default CommandMenu
