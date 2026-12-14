import { ComponentBlueprint } from "@/components/blueprint/ComponentBlueprints"
import { usePreviewControl } from "@/components/detail/preview-controls"
import { useTweakBoolean } from "@/components/detail/tweaks-config"
import { Codeblock, type CodeblockFile } from "@/components/ui/codeblock"
import type { ComponentShowcaseProps } from "@/components-library/registry"

const SAMPLE_FILES: CodeblockFile[] = [
  {
    filename: "theme.ts",
    language: "ts",
    code: `export const theme = {
  colors: {
    primary: '#3b82f6',
    secondary: '#10b981',
    background: '#0f172a',
  },
  fonts: {
    body: 'Inter, sans-serif',
    code: 'Fira Code, monospace',
  },
}`,
  },
  {
    filename: "styles.css",
    language: "css",
    code: `:root {
  --radius: 12px;
  --accent: #dc2626;
}

.squircle {
  border-radius: var(--radius);
  corner-shape: squircle;
}`,
  },
]

export default function CodeblockShowcase({ meta }: ComponentShowcaseProps) {
  const [view] = usePreviewControl(`${meta.slug}-view`, "preview")
  const [showLineNumbers] = useTweakBoolean(meta.slug, "showLineNumbers", true)
  const [copyable] = useTweakBoolean(meta.slug, "copyable", true)
  const [downloadable] = useTweakBoolean(meta.slug, "downloadable", false)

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
    <div className="detail-preview-enter flex h-full w-full items-center justify-center p-4 pb-28 sm:p-6 sm:pb-20">
      <div className="w-full max-w-lg">
        <Codeblock
          files={SAMPLE_FILES}
          showLineNumbers={showLineNumbers}
          copyable={copyable}
          downloadable={downloadable}
        />
      </div>
    </div>
  )
}
