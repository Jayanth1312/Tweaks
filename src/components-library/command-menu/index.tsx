import { useState } from "react"
import {
  AudioLines,
  Copy,
  FileJson,
  Layers,
  Moon,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react"
import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakString } from "@/components/detail/tweaks-config"
import {
  CommandMenu,
  CommandMenuEmpty,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuGroupLabel,
  CommandMenuInput,
  CommandMenuItem,
  CommandMenuList,
  CommandMenuShortcut,
  type CommandMenuVariant,
} from "@/components/ui/command-menu"
import type { ComponentShowcaseProps } from "@/components-library/registry"

export default function CommandMenuShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [variant] = useTweakString<CommandMenuVariant>(
    meta.slug,
    "variant",
    "floating"
  )
  const [query, setQuery] = useState("")
  const [lastRun, setLastRun] = useState<string | null>(null)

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
    <div className="detail-preview-enter flex h-full w-full flex-col items-center justify-center gap-4 p-4 pb-28 sm:p-6 sm:pb-20">
      <CommandMenu
        variant={variant}
        value={query}
        onValueChange={setQuery}
        label="Studio commands"
        className="w-full max-w-md"
      >
        <CommandMenuInput placeholder="Search commands…" />
        <CommandMenuList>
          <CommandMenuEmpty>
            Try &ldquo;tokens&rdquo;, &ldquo;theme&rdquo;, or
            &ldquo;copy&rdquo;.
          </CommandMenuEmpty>

          <CommandMenuGroup>
            <CommandMenuGroupLabel>Actions</CommandMenuGroupLabel>
            <CommandMenuItem
              value="Copy install command"
              keywords={["npm", "bun", "pnpm", "cli"]}
              onSelect={() => setLastRun("Copied install command")}
            >
              <Copy aria-hidden="true" />
              <span>Copy install command</span>
              <CommandMenuShortcut>⌘ C</CommandMenuShortcut>
            </CommandMenuItem>
            <CommandMenuItem
              value="Inspect design tokens"
              keywords={["css", "variables", "palette"]}
              onSelect={() => setLastRun("Opened token inspector")}
            >
              <SlidersHorizontal aria-hidden="true" />
              <span>Inspect design tokens</span>
              <CommandMenuShortcut>I</CommandMenuShortcut>
            </CommandMenuItem>
            <CommandMenuItem
              value="Toggle blueprint view"
              keywords={["anatomy", "wireframe", "svg"]}
              onSelect={() => setLastRun("Toggled blueprint view")}
            >
              <Layers aria-hidden="true" />
              <span>Toggle blueprint view</span>
              <CommandMenuShortcut>B</CommandMenuShortcut>
            </CommandMenuItem>
          </CommandMenuGroup>

          <CommandMenuGroup>
            <CommandMenuGroupLabel>Workspace</CommandMenuGroupLabel>
            <CommandMenuItem
              value="Toggle dark theme"
              keywords={["light", "mode", "appearance"]}
              onSelect={() => setLastRun("Toggled theme")}
            >
              <Moon aria-hidden="true" />
              <span>Toggle dark theme</span>
              <CommandMenuShortcut>Ctrl D</CommandMenuShortcut>
            </CommandMenuItem>
            <CommandMenuItem
              value="Toggle UI sounds"
              keywords={["audio", "mute", "sfx"]}
              onSelect={() => setLastRun("Toggled UI sounds")}
            >
              <AudioLines aria-hidden="true" />
              <span>Toggle UI sounds</span>
              <CommandMenuShortcut>M</CommandMenuShortcut>
            </CommandMenuItem>
            <CommandMenuItem
              value="Reset preview state"
              keywords={["reload", "clear"]}
              onSelect={() => setLastRun("Preview reset")}
            >
              <RotateCcw aria-hidden="true" />
              <span>Reset preview state</span>
            </CommandMenuItem>
            <CommandMenuItem
              value="Export registry JSON"
              keywords={["download", "schema"]}
              disabled
            >
              <FileJson aria-hidden="true" />
              <span>Export registry JSON</span>
            </CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuList>
        <CommandMenuFooter>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono text-(--color-muted)">↑↓</kbd>
            <span>Navigate</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="font-mono text-(--color-muted)">↵</kbd>
            <span>Run</span>
          </span>
          {lastRun ? (
            <span className="ml-auto truncate text-(--color-muted)">
              {lastRun}
            </span>
          ) : (
            <span className="ml-auto inline-flex items-center gap-1">
              <kbd className="font-mono text-(--color-muted)">esc</kbd>
              <span>Clear</span>
            </span>
          )}
        </CommandMenuFooter>
      </CommandMenu>
    </div>
  )
}
