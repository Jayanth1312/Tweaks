import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useLocation } from "wouter"
import { RotateCcw } from "runeicons-react/icons/RotateCcw"
import type { ComponentMeta } from "@/components-library/registry"
import { Button } from "@/components/ui/button"
import { useScreenSize } from "@/hooks/use-screen-size"
import { toggleSoundMuted } from "@/lib/sound"
import { cn } from "@/lib/utils"
import { bottomBarIconButtonClass } from "./bottom-bar-button"
import { DescriptionPanel, DetailToolbar } from "./description-panel"
import { InspectOverlay } from "./inspect-overlay"
import { InstallCommandBox } from "./install-command-box"
import { PreviewControlProvider, usePreviewControl } from "./preview-controls"
import { Sidebar } from "./sidebar"
import { SidebarProvider, useSidebar } from "./sidebar-provider"
import { Tooltip } from "./tooltip"
import { TweaksPanel } from "./tweaks-panel"
import "./detail-layout.css"

function PreviewStage({
  slug,
  children,
}: {
  slug: string
  children: ReactNode
}) {
  const [resetNonce] = usePreviewControl(`${slug}-reset-nonce`, "")
  return (
    <div key={resetNonce} className="h-full w-full">
      {children}
    </div>
  )
}

function PreviewBottomBar({
  meta,
  inspecting,
  onToggleInspect,
  tweaksOpen,
  onTweaksOpenChange,
}: {
  meta: ComponentMeta
  inspecting: boolean
  onToggleInspect: () => void
  tweaksOpen: boolean
  onTweaksOpenChange: (open: boolean) => void
}) {
  const [, setResetNonce] = usePreviewControl(`${meta.slug}-reset-nonce`, "")
  const hasInstallCommand = Boolean(
    meta.slug || (meta.installPackages && meta.installPackages.length > 0)
  )

  return (
    <div
      className={cn(
        "pointer-events-auto absolute inset-x-0 bottom-0 z-40 mx-auto flex items-center justify-center gap-1.5 pb-[env(safe-area-inset-bottom)] max-[359px]:gap-1 sm:gap-2",
        hasInstallCommand
          ? "w-fit max-w-[calc(100%-0.5rem)] flex-row sm:w-full sm:max-w-lg md:max-w-xl"
          : "w-fit"
      )}
    >
      {hasInstallCommand && (
        <div className="min-w-0 flex-none sm:flex-1">
          <InstallCommandBox
            slug={meta.slug}
            packages={meta.installPackages}
          />
        </div>
      )}

      <div className="flex shrink-0 items-center justify-center gap-1.5 max-[359px]:gap-1 sm:gap-2">
        <Tooltip content="Reset preview" side="top">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            hoverSound={false}
            aria-label="Reset preview"
            onClick={() => {
              setResetNonce(String(Date.now()))
            }}
            className={bottomBarIconButtonClass}
          >
            <RotateCcw size={16} />
          </Button>
        </Tooltip>

        <Tooltip
          content={inspecting ? "Close inspector (Esc)" : "Inspect (I)"}
          side="top"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            hoverSound={false}
            aria-label={inspecting ? "Close inspector" : "Inspect"}
            aria-pressed={inspecting}
            onClick={() => {
              onToggleInspect()
            }}
            className={cn(
              bottomBarIconButtonClass,
              inspecting &&
                "border-(--color-fg)! bg-(--color-fg)! text-(--color-bg)!"
            )}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <line x1="12" y1="2" x2="12" y2="6" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="2" y1="12" x2="6" y2="12" />
              <line x1="18" y1="12" x2="22" y2="12" />
            </svg>
          </Button>
        </Tooltip>

        <TweaksPanel
          meta={meta}
          open={tweaksOpen}
          onOpenChange={onTweaksOpenChange}
          hasBottomInstall={hasInstallCommand}
          inline
        />
      </div>
    </div>
  )
}

interface DetailShellProps {
  meta: ComponentMeta
  children: ReactNode
  fullPagePreview?: boolean
}

function DetailShellInner({ meta, children, fullPagePreview }: DetailShellProps) {
  const [pathname] = useLocation()
  const hasSidebar =
    (pathname.startsWith("/components/") && pathname !== "/components") ||
    (pathname.startsWith("/pages/") && pathname !== "/pages")
  const [infoOpen, setInfoOpen] = useState(false)
  const [codeOpen, setCodeOpen] = useState(false)
  const openedDirectlyToCodeRef = useRef(false)
  const [inspecting, setInspecting] = useState(false)
  const [tweaksOpen, setTweaksOpen] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const screenSize = useScreenSize()
  const [customWidth, setCustomWidth] = useState<number>()
  const maxWidth = Math.max(224, Math.min(440, screenSize.width - 472))
  const sidebarWidth = Math.min(customWidth ?? (screenSize.width >= 1024 ? 288 : 256), maxWidth)
  const isMobile = screenSize.lessThan("md")
  const reduceMotion = useReducedMotion() ?? false
  const { showSidebar, setShowSidebar } = useSidebar()

  const [prevSlug, setPrevSlug] = useState(meta.slug)
  if (prevSlug !== meta.slug) {
    setPrevSlug(meta.slug)
    if (inspecting) setInspecting(false)
    if (tweaksOpen) setTweaksOpen(false)
    if (infoOpen) setInfoOpen(false)
    if (codeOpen) setCodeOpen(false)
  }

  const hasCode = Boolean(meta.loadFiles)

  const handleToggleOpen = useCallback(() => {
    setInfoOpen((wasOpen) => {
      const nextOpen = !wasOpen
      openedDirectlyToCodeRef.current = false
      if (!nextOpen) {
        setCodeOpen(false)
      }
      return nextOpen
    })
  }, [])

  const handleToggleCode = useCallback(() => {
    if (!hasCode) return
    if (!infoOpen) {
      openedDirectlyToCodeRef.current = true
      setInfoOpen(true)
      setCodeOpen(true)
    } else if (codeOpen) {
      if (openedDirectlyToCodeRef.current) {
        openedDirectlyToCodeRef.current = false
        setCodeOpen(false)
        setInfoOpen(false)
      } else {
        setCodeOpen(false)
      }
    } else {
      openedDirectlyToCodeRef.current = false
      setCodeOpen(true)
    }
  }, [hasCode, infoOpen, codeOpen])

  const handleOpenCodeFromDocs = useCallback(() => {
    if (!hasCode) return
    openedDirectlyToCodeRef.current = false
    setInfoOpen(true)
    setCodeOpen(true)
  }, [hasCode])

  const handleCloseCodeDrawer = useCallback(() => {
    if (openedDirectlyToCodeRef.current) {
      openedDirectlyToCodeRef.current = false
      setCodeOpen(false)
      setInfoOpen(false)
    } else {
      setCodeOpen(false)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return

      if (e.key === "i" || e.key === "I") {
        e.preventDefault()
        setInspecting((v) => !v)
      } else if (e.key === "Escape") {
        if (e.defaultPrevented) return
        if (inspecting) {
          setInspecting(false)
        } else if (tweaksOpen) {
          setTweaksOpen(false)
        } else if (showSidebar) {
          setShowSidebar(false)
        } else if (codeOpen) {
          handleCloseCodeDrawer()
        } else if (infoOpen) {
          openedDirectlyToCodeRef.current = false
          setInfoOpen(false)
        }
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault()
        handleToggleOpen()
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault()
        handleToggleCode()
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault()
        window.open(`/preview/${meta.slug}`, "_blank", "noopener,noreferrer")
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault()
        toggleSoundMuted()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [
    inspecting,
    tweaksOpen,
    showSidebar,
    setShowSidebar,
    codeOpen,
    infoOpen,
    meta.slug,
    handleToggleOpen,
    handleToggleCode,
    handleCloseCodeDrawer,
  ])

  return (
    <PreviewControlProvider>
      <div
        data-mobile-preview-surface={fullPagePreview ? "" : undefined}
        className={cn(
          "h-dvh overflow-clip bg-(--color-panel) p-1.5 font-sans text-(--color-fg) sm:p-2",
          fullPagePreview && "max-md:bg-(--color-surface) max-md:p-0"
        )}
      >
        <div className={cn(
          "detail-page relative flex h-full gap-2 bg-transparent font-sans",
          fullPagePreview && "max-md:gap-0"
        )} style={{ "--sidebar-offset": `${sidebarWidth + 8}px` } as CSSProperties}>
          <Sidebar width={sidebarWidth} maxWidth={maxWidth} onResize={setCustomWidth} mobileHidden={isMobile && infoOpen} />

          <DescriptionPanel
            item={meta}
            open={infoOpen}
            codeOpen={codeOpen}
            onCloseCode={handleCloseCodeDrawer}
            onOpenCode={handleOpenCodeFromDocs}
          />

          {isMobile && infoOpen && (
            <DetailToolbar
              item={meta}
              open={infoOpen}
              codeOpen={codeOpen}
              onToggleOpen={handleToggleOpen}
              onToggleCode={handleToggleCode}
              className="fixed top-5 right-5 z-50"
            />
          )}

          <motion.div
            initial={false}
            animate={{
              paddingRight: infoOpen && !isMobile ? "50%" : "0%",
            }}
            transition={
              reduceMotion
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 280, damping: 32 }
            }
            className="h-full min-w-0 flex-1"
          >
            <div
              ref={frameRef}
              className={cn(
                "relative z-0 h-full p-2 pt-16 sm:p-4 sm:pt-20",
                fullPagePreview && "max-md:px-0 max-md:pb-0"
              )}
            >
              {!(isMobile && infoOpen) && (
                <DetailToolbar
                  item={meta}
                  open={infoOpen}
                  codeOpen={codeOpen}
                  onToggleOpen={handleToggleOpen}
                  onToggleCode={handleToggleCode}
                  className="absolute top-3 right-3 z-40 sm:top-4 sm:right-4"
                />
              )}

              <div
                className={cn(
                  "h-full w-full transition-[padding] duration-300 ease-out motion-reduce:transition-none",
                  !meta.fullStage &&
                    hasSidebar &&
                    !infoOpen &&
                    !isMobile &&
                    "md:pr-[clamp(0px,calc(100%-448px),var(--sidebar-offset))]",
                  meta.fullStage &&
                    hasSidebar &&
                    !infoOpen &&
                    !isMobile &&
                    "md:[--stage-center-pr:clamp(0px,calc(100%-448px),var(--sidebar-offset))]"
                )}
              >
                <div className="relative h-full w-full">
                  <div
                    ref={contentRef}
                    className={cn(
                      "h-full w-full",
                      fullPagePreview && !infoOpen && "pb-[calc(3.25rem+env(safe-area-inset-bottom))]"
                    )}
                  >
                    <PreviewStage slug={meta.slug}>
                      {fullPagePreview ? (
                        <div
                          role="region"
                          aria-label={`${meta.title} preview`}
                          tabIndex={0}
                          className="h-full overflow-y-auto overscroll-y-none bg-(--color-surface) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent) md:rounded-2xl md:overscroll-y-contain"
                        >
                          {children}
                        </div>
                      ) : children}
                    </PreviewStage>
                  </div>

                  {!infoOpen && (
                    <div
                      className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-0 z-40 transition-[padding] duration-300 ease-out motion-reduce:transition-none",
                        meta.fullStage &&
                          hasSidebar &&
                          !isMobile &&
                          "md:pr-[clamp(0px,calc(100%-448px),var(--sidebar-offset))]"
                      )}
                    >
                      <div className="relative max-[52rem]:[body:has(agentation-toolbar)_&]:mr-16">
                        <PreviewBottomBar
                          meta={meta}
                          inspecting={inspecting}
                          onToggleInspect={() => setInspecting((v) => !v)}
                          tweaksOpen={tweaksOpen}
                          onTweaksOpenChange={setTweaksOpen}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <AnimatePresence>
                {inspecting && (
                  <InspectOverlay
                    key="inspect-overlay"
                    frameRef={frameRef}
                    contentRef={contentRef}
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </PreviewControlProvider>
  )
}

export function DetailShell(props: DetailShellProps) {
  return (
    <SidebarProvider>
      <DetailShellInner {...props} />
    </SidebarProvider>
  )
}
