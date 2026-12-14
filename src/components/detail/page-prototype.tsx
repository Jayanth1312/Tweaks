import {
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react"
import { cn } from "@/lib/utils"

export type PagePrototypeVariant = "storefront" | "ai-chat"

export interface PagePrototypeProps {
  variant?: PagePrototypeVariant
  top?: ReactNode
  topOverlay?: ReactNode
  hideHeader?: boolean
  inline?: ReactNode
  bottom?: ReactNode
  footer?: ReactNode
  main?: ReactNode
  page?: ReactNode
  overlay?: ReactNode
  address?: string
  mobile?: boolean
  className?: string
}

const FILL = "bg-(--color-fg)/7"
const FILL_SOFT = "bg-(--color-fg)/4"

function Block({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("squircle-corners block rounded-[6px]", FILL, className)}
    />
  )
}

function Pill({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("squircle-corners block rounded-[8px]", FILL, className)}
    />
  )
}

function SearchGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/30"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function ImageGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/25"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  )
}

function HeartGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/25"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )
}

function BellGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/25"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  )
}

function BagGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/25"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  )
}

function SidebarToggleGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/35"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" />
      <path d="M9 3v18" />
    </svg>
  )
}

function ComposeGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-fg)/35"
    >
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
    </svg>
  )
}

function ChevronDownGlyph() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-(--color-muted)"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ImageTile({
  className,
  heart,
}: {
  className?: string
  heart?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "squircle-corners relative flex items-center justify-center rounded-[8px]",
        FILL,
        className
      )}
    >
      <ImageGlyph />
      {heart && (
        <span className="squircle-corners absolute end-2 top-2 flex size-7 items-center justify-center rounded-[8px] bg-(--color-bg)/80">
          <HeartGlyph />
        </span>
      )}
    </div>
  )
}

function ProductCard() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "squircle-corners flex flex-col gap-2.5 rounded-[12px] p-2",
        FILL_SOFT
      )}
    >
      <ImageTile heart className="aspect-4/3 w-full" />
      <Pill className="ms-1 h-4 w-12 bg-(--color-bg)" />
      <Block className="mx-1 h-2 w-4/5" />
      <Block className="mx-1 mb-1 h-2 w-1/2" />
    </div>
  )
}

function ListCard() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "squircle-corners flex gap-3 rounded-[12px] p-2",
        FILL_SOFT
      )}
    >
      <ImageTile heart className="aspect-4/3 w-32 shrink-0 sm:w-40" />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 py-1">
        <Pill className="h-4 w-14 bg-(--color-bg)" />
        <Block className="h-2 w-4/5" />
        <Block className="h-2 w-3/5" />
      </div>
    </div>
  )
}

function SectionHead() {
  return (
    <div aria-hidden="true" className="flex items-center justify-between">
      <Block className="h-3 w-32" />
      <Block className="h-2 w-12" />
    </div>
  )
}

function PageFooter() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex w-full max-w-4xl shrink-0 items-center gap-3 px-4 py-6 sm:px-8"
    >
      <span
        className={cn(
          "squircle-corners size-5 shrink-0 rounded-[6px]",
          FILL
        )}
      />
      <Block className="h-2 w-20" />
      <div className="ms-auto hidden items-center gap-5 sm:flex">
        <Block className="h-2 w-10" />
        <Block className="h-2 w-12" />
        <Block className="h-2 w-9" />
      </div>
    </div>
  )
}

function BrowserBar({
  address,
  mobile = false,
}: {
  address: string
  mobile?: boolean
}) {
  return (
    <div
      className={cn(
        "flex h-10 shrink-0 items-center gap-3 border-b-[0.5px] border-(--color-border) px-4",
        FILL_SOFT
      )}
    >
      {!mobile && (
        <div aria-hidden="true" className="flex gap-1.5">
          <span className={cn("size-2.5 rounded-full", FILL)} />
          <span className={cn("size-2.5 rounded-full", FILL)} />
          <span className={cn("size-2.5 rounded-full", FILL)} />
        </div>
      )}
      <div
        className={cn(
          "squircle-corners mx-auto flex h-6 w-full items-center justify-center rounded-[8px] bg-(--color-bg) px-3 text-xs text-(--color-muted)",
          mobile ? "max-w-44" : "max-w-64"
        )}
      >
        <span className="truncate">{address}</span>
      </div>
      {!mobile && <span aria-hidden="true" className="w-12" />}
    </div>
  )
}

function AiChatWorkspace({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-1">
      <aside
        aria-hidden="true"
        className="hidden w-48 shrink-0 flex-col justify-between border-r-[0.5px] border-(--color-border) bg-(--color-fg)/2 p-3 md:flex"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span
              className={cn(
                "squircle-corners flex size-7 items-center justify-center rounded-[8px]",
                FILL
              )}
            >
              <SidebarToggleGlyph />
            </span>
            <span
              className={cn(
                "squircle-corners flex size-7 items-center justify-center rounded-[8px]",
                FILL
              )}
            >
              <ComposeGlyph />
            </span>
          </div>

          <div className="mt-1 flex flex-col gap-1.5">
            <div className="squircle-corners flex items-center gap-2 rounded-[8px] bg-(--color-fg)/6 px-2.5 py-2">
              <Block className="h-2 w-24" />
            </div>
            <div className="squircle-corners flex items-center gap-2 rounded-[8px] px-2.5 py-2">
              <Block className="h-2 w-28 bg-(--color-fg)/5" />
            </div>
            <div className="squircle-corners flex items-center gap-2 rounded-[8px] px-2.5 py-2">
              <Block className="h-2 w-20 bg-(--color-fg)/5" />
            </div>
            <div className="squircle-corners flex items-center gap-2 rounded-[8px] px-2.5 py-2">
              <Block className="h-2 w-24 bg-(--color-fg)/5" />
            </div>
          </div>
        </div>

        <div className="squircle-corners flex items-center gap-2.5 rounded-[10px] px-1.5 py-1.5">
          <span className={cn("size-7 shrink-0 rounded-full", FILL)} />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Block className="h-2 w-16" />
            <Block className="h-1.5 w-10 bg-(--color-fg)/5" />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="flex h-12 shrink-0 items-center justify-between px-4"
        >
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "squircle-corners flex size-7 items-center justify-center rounded-[8px] md:hidden",
                FILL
              )}
            >
              <SidebarToggleGlyph />
            </span>
            <div className="squircle-corners flex items-center gap-1.5 rounded-[8px] px-2 py-1 text-xs font-medium text-(--color-fg)">
              <span>Acme AI</span>
              <ChevronDownGlyph />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Block className="h-6 w-14 rounded-full bg-(--color-fg)/5" />
            <span className={cn("size-7 rounded-full md:hidden", FILL)} />
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-5 sm:px-8">
          {children}
        </div>
      </div>
    </div>
  )
}

function PageContent({
  className,
  mobile = false,
  children,
}: {
  className?: string
  mobile?: boolean
  children?: ReactNode
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-2 *:shrink-0",
        !mobile && "sm:px-8",
        className
      )}
    >
      <div aria-hidden="true" className="flex items-center gap-3">
        <div
          className={cn(
            "squircle-corners flex h-10 flex-1 items-center gap-2 rounded-[12px] px-4",
            FILL
          )}
        >
          <SearchGlyph />
          <Block className="h-2 w-24 bg-(--color-fg)/8" />
        </div>
        <span
          className={cn(
            "squircle-corners size-10 shrink-0 rounded-[12px]",
            FILL
          )}
        />
      </div>

      <div aria-hidden="true" className="flex gap-4 overflow-hidden">
        {[0, 1, 2, 3, 4, 5, 6].map((index) => (
          <div
            key={index}
            className="flex shrink-0 flex-col items-center gap-2"
          >
            <span
              className={cn(
                "squircle-corners size-12 rounded-[12px] sm:size-14",
                FILL
              )}
            />
            <Block className="h-1.5 w-8" />
          </div>
        ))}
      </div>

      {children}

      <SectionHead />
      <div className={cn("grid grid-cols-2 gap-3", !mobile && "md:grid-cols-4")}>
        <ProductCard />
        <ProductCard />
        {!mobile && (
          <>
            <div className="hidden md:block">
              <ProductCard />
            </div>
            <div className="hidden md:block">
              <ProductCard />
            </div>
          </>
        )}
      </div>

      <SectionHead />
      <div className="grid gap-3 md:grid-cols-2">
        <ListCard />
        <ListCard />
      </div>
    </div>
  )
}

type FitMode = "none" | "content" | "end"

const MIN_ZOOM = 0.4

function useFitToFrame(mode: FitMode) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const body = bodyRef.current
    const inner = innerRef.current
    if (!body || !inner || mode === "none") return

    let frame = 0
    const fit = () => {
      let zoom = 1
      for (let pass = 0; pass < 6; pass++) {
        inner.style.zoom = String(zoom)
        inner.style.height = `${body.clientHeight / zoom}px`
        const ratio =
          mode === "end"
            ? body.getBoundingClientRect().height /
              ((headRef.current?.getBoundingClientRect().height ?? 0) +
                (endRef.current?.getBoundingClientRect().height ?? 0))
            : inner.clientHeight / inner.scrollHeight
        if (ratio >= 0.995) break
        zoom = Math.max(MIN_ZOOM, zoom * ratio)
      }
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    }

    fit()
    const observer = new ResizeObserver(schedule)
    observer.observe(body)
    for (const child of Array.from(inner.children)) observer.observe(child)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [mode])

  return { bodyRef, innerRef, headRef, endRef }
}

function PageHeader({
  headRef,
}: {
  headRef: RefObject<HTMLDivElement | null>
}) {
  return (
    <div
      ref={headRef}
      aria-hidden="true"
      className="flex shrink-0 items-center gap-3 px-4 py-4 sm:px-8"
    >
      <span
        className={cn(
          "squircle-corners size-7 shrink-0 rounded-[8px]",
          FILL
        )}
      />
      <Block className="h-3 w-16" />
      <div className="ms-6 hidden items-center gap-5 md:flex">
        <Block className="h-2 w-10" />
        <Block className="h-2 w-12" />
        <Block className="h-2 w-9" />
      </div>
      <div className="ms-auto flex items-center gap-2">
        <span
          className={cn(
            "squircle-corners flex size-8 items-center justify-center rounded-[10px]",
            FILL
          )}
        >
          <BellGlyph />
        </span>
        <span
          className={cn(
            "squircle-corners flex size-8 items-center justify-center rounded-[10px]",
            FILL
          )}
        >
          <BagGlyph />
        </span>
        <span className={cn("squircle-corners size-8 rounded-[10px]", FILL)} />
      </div>
    </div>
  )
}

export function PagePrototype({
  variant = "storefront",
  top,
  topOverlay,
  hideHeader = false,
  inline,
  bottom,
  footer,
  main,
  page,
  overlay,
  address,
  mobile = false,
  className,
}: PagePrototypeProps) {
  const resolvedAddress =
    address ?? (variant === "ai-chat" ? "chat.acme.app" : "acme.app")
  const endOfPage =
    variant === "storefront" && Boolean(bottom || footer) && !main && !page
  const mode: FitMode =
    variant === "ai-chat"
      ? "none"
      : page || main
        ? "content"
        : endOfPage
          ? "end"
          : "none"
  const { bodyRef, innerRef, headRef, endRef } = useFitToFrame(mode)

  return (
    <div className="flex h-full w-full justify-center px-1 pb-16 sm:px-4">
      <div
        className={cn(
          "squircle-corners flex h-full w-full flex-col overflow-hidden border-[0.5px] border-(--color-border) bg-(--color-bg) transition-[max-width,border-radius] duration-300 ease-out",
          mobile ? "max-w-[390px] rounded-[28px]" : "max-w-5xl rounded-[20px]",
          className
        )}
      >
        <BrowserBar address={resolvedAddress} mobile={mobile} />
        <div ref={bodyRef} className="relative min-h-0 flex-1 overflow-hidden">
          {topOverlay && (
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex justify-center sm:inset-x-6 sm:top-4 [&>*]:pointer-events-auto">
              {topOverlay}
            </div>
          )}
          {variant === "ai-chat" ? (
            <AiChatWorkspace>{page ?? main ?? overlay}</AiChatWorkspace>
          ) : (
            <>
              <div
                ref={innerRef}
                className={cn(
                  "flex h-full flex-col overflow-hidden *:shrink-0",
                  topOverlay && "pt-14 sm:pt-16"
                )}
              >
                {page ? (
                  page
                ) : (
                  <>
                    {top}
                    {!hideHeader && <PageHeader headRef={headRef} />}
                    {main ? (
                      <>
                        {main}
                        {footer ?? <PageFooter />}
                      </>
                    ) : endOfPage ? (
                      <>
                        <div className="relative min-h-0 flex-1 shrink overflow-hidden">
                          <div className="absolute inset-x-0 bottom-0">
                            <PageContent className="pb-8" />
                          </div>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-(--color-bg) to-transparent"
                          />
                        </div>
                        <div ref={endRef}>
                          {bottom && (
                            <div className="mx-auto w-full max-w-4xl px-4 sm:px-8">
                              {bottom}
                            </div>
                          )}
                          {footer ?? <PageFooter />}
                        </div>
                      </>
                    ) : (
                      <div className="relative min-h-0 flex-1 shrink overflow-hidden">
                        <PageContent className="pb-8" mobile={mobile}>
                          {inline}
                        </PageContent>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-(--color-bg) to-transparent"
                        />
                      </div>
                    )}
                  </>
                )}
              </div>

              {overlay && (
                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center">
                  <div className="w-full max-w-lg">{overlay}</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
