import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"

interface RegistryFileEntry {
  path: string
  content: string
  type:
    | "registry:ui"
    | "registry:lib"
    | "registry:hook"
    | "registry:file"
    | "registry:page"
  target?: string
}

interface RegistryItem {
  $schema: string
  name: string
  type: "registry:ui" | "registry:block"
  title: string
  description: string
  dependencies?: string[]
  registryDependencies?: string[]
  files: RegistryFileEntry[]
}

const REGISTRY_ORIGIN = "https://tweaks.w1ne.workers.dev"

function getFileType(relPath: string): RegistryFileEntry["type"] {
  if (relPath.startsWith("components/ui/")) return "registry:ui"
  if (relPath.startsWith("pages-library/")) return "registry:page"
  if (relPath.startsWith("lib/")) return "registry:lib"
  if (relPath.startsWith("hooks/")) return "registry:hook"
  return "registry:file"
}

function unescapeJsString(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, "\\")
}

function extractStringField(block: string, field: string): string | undefined {
  const match = block.match(
    new RegExp(`\\b${field}:\\s*"((?:[^"\\\\]|\\\\.)*)"`)
  )
  return match ? unescapeJsString(match[1]) : undefined
}

function extractStringArrayField(block: string, field: string): string[] {
  const match = block.match(new RegExp(`\\b${field}:\\s*\\[([\\s\\S]*?)\\]`))
  if (!match) return []
  const values: string[] = []
  for (const item of match[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
    values.push(unescapeJsString(item[1]))
  }
  return values
}

function extractInstallPackages(block: string): string[] {
  return extractStringArrayField(block, "installPackages")
}

function extractLoadFilePaths(block: string): string[] {
  const loadFilesIdx = block.indexOf("loadFiles:")
  if (loadFilesIdx === -1) return []
  const tail = block.slice(loadFilesIdx)
  const paths: string[] = []
  for (const match of tail.matchAll(/\bpath:\s*"((?:[^"\\]|\\.)*)"/g)) {
    paths.push(unescapeJsString(match[1]))
  }
  return paths
}

function parseRegistrySource(
  srcDir: string,
  registryRelPath: string,
  exportName: string,
  itemType: RegistryItem["type"]
): RegistryItem[] {
  const registryPath = path.join(srcDir, registryRelPath)
  if (!fs.existsSync(registryPath)) return []
  const sourceText = fs.readFileSync(registryPath, "utf8")

  const arrayStart = sourceText.indexOf(`export const ${exportName}`)
  if (arrayStart === -1) {
    throw new Error(`Could not find ${exportName} in ${registryRelPath}`)
  }
  const registryBody = sourceText.slice(arrayStart)
  const entryStarts = [...registryBody.matchAll(/\n {2}\{\n {4}slug:\s*"/g)]

  const items: RegistryItem[] = []

  for (let i = 0; i < entryStarts.length; i++) {
    const start = entryStarts[i].index ?? 0
    const end =
      i + 1 < entryStarts.length
        ? (entryStarts[i + 1].index ?? registryBody.length)
        : registryBody.length
    const block = registryBody.slice(start, end)

    const slug = extractStringField(block, "slug")
    const title = extractStringField(block, "title")
    const blurb = extractStringField(block, "blurb")
    const dependencies = extractInstallPackages(block)
    const rawRegistryDeps = extractStringArrayField(
      block,
      "registryDependencies"
    )
    const registryDependencies = rawRegistryDeps.map(
      (dep) => `${REGISTRY_ORIGIN}/r/${dep}.json`
    )
    const filePaths = extractLoadFilePaths(block)

    if (!slug || !title || filePaths.length === 0) continue

    const files: RegistryFileEntry[] = filePaths.map((relPath) => {
      const absPath = path.join(srcDir, relPath)
      const content = fs.readFileSync(absPath, "utf8")
      const fileType = getFileType(relPath)
      return {
        path: relPath,
        content,
        type: fileType,
        ...(fileType === "registry:page"
          ? { target: `src/pages/${slug}.tsx` }
          : {}),
      }
    })

    items.push({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: slug,
      type: itemType,
      title,
      description: blurb ?? "",
      ...(dependencies.length > 0 ? { dependencies } : {}),
      ...(registryDependencies.length > 0 ? { registryDependencies } : {}),
      files,
    })
  }

  return items
}

function buildRegistryItems(rootDir: string): RegistryItem[] {
  const srcDir = path.join(rootDir, "src")
  return [
    ...parseRegistrySource(
      srcDir,
      "components-library/registry.ts",
      "COMPONENTS_REGISTRY",
      "registry:ui"
    ),
    ...parseRegistrySource(
      srcDir,
      "pages-library/registry.ts",
      "PAGES_REGISTRY",
      "registry:block"
    ),
  ]
}

function buildRegistryFilesMap(rootDir: string): Map<string, string> {
  const items = buildRegistryItems(rootDir)
  const map = new Map<string, string>()

  for (const item of items) {
    map.set(`/r/${item.name}.json`, JSON.stringify(item, null, 2))
  }

  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "tweak",
    homepage: "https://tweaks.w1ne.workers.dev",
    items: items.map(({ name, type, title, description, dependencies }) => ({
      name,
      type,
      title,
      description,
      ...(dependencies ? { dependencies } : {}),
    })),
  }
  map.set("/r/registry.json", JSON.stringify(index, null, 2))

  return map
}

export function shadcnRegistryPlugin(): Plugin {
  let rootDir = process.cwd()

  return {
    name: "shadcn-registry-plugin",
    configResolved(config) {
      rootDir = config.root
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split("?")[0]
        if (
          !pathname ||
          !pathname.startsWith("/r/") ||
          !pathname.endsWith(".json")
        ) {
          next()
          return
        }

        const files = buildRegistryFilesMap(rootDir)
        const payload = files.get(pathname)
        if (!payload) {
          next()
          return
        }

        res.statusCode = 200
        res.setHeader("Content-Type", "application/json; charset=utf-8")
        res.setHeader("Access-Control-Allow-Origin", "*")
        res.end(payload)
      })
    },
    generateBundle() {
      if (this.environment && this.environment.name !== "client") {
        return
      }
      const files = buildRegistryFilesMap(rootDir)
      for (const [pathname, source] of files) {
        this.emitFile({
          type: "asset",
          fileName: pathname.slice(1),
          source,
        })
      }
    },
  }
}
