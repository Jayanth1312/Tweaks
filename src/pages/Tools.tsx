import { ToolCollection } from "@/components/ToolCollection"
import { BackLink } from "@/components/layout/BackLink"
import { TOOLS_REGISTRY } from "@/tools/registry"

export function Tools() {
  // Filter UI temporarily commented out per feedback:
  // const [filter, setFilter] = useState<FilterMode>("all")

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div>
          <BackLink href="/" label="Tweak" />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-normal tracking-tight text-foreground">
              Tools
            </h1>
            <p className="text-sm text-muted-foreground">
              Hover any blueprint to preview the rendered UI, or open to tweak.
            </p>
          </div>
          <span className="font-mono text-2xl font-normal tracking-tight text-muted-foreground tabular-nums">
            {TOOLS_REGISTRY.length}
          </span>
        </div>
      </div>

      {/*
      <div
        role="tablist"
        aria-label="Filter tools"
        className="squircle-corners inline-flex self-start items-center gap-1 rounded-[14px] border-[0.5px] border-(--color-border) bg-(--color-bg) p-1"
      >
        ...
      </div>
      */}

      <ToolCollection tools={TOOLS_REGISTRY} columns={2} />
    </div>
  )
}
