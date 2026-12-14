import { useMemo, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  const onStorage = (e: StorageEvent) => {
    if (e.key === "tweak-theme") callback()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    observer.disconnect()
    window.removeEventListener("storage", onStorage)
  }
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light"
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "light"
}

type PrismTokenType =
  | "comment"
  | "string"
  | "keyword"
  | "tag"
  | "function"
  | "number"
  | "punctuation"
  | "attr"
  | "plain"

interface LineToken {
  type: PrismTokenType
  value: string
}

const TS_KEYWORDS = new Set([
  "import",
  "from",
  "export",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "continue",
  "type",
  "interface",
  "extends",
  "implements",
  "as",
  "typeof",
  "keyof",
  "async",
  "await",
  "try",
  "catch",
  "finally",
  "throw",
  "new",
  "true",
  "false",
  "null",
  "undefined",
  "void",
])

const LIGHT_COLORS: Record<PrismTokenType, string> = {
  comment: "#6b7280",
  string: "#0284c7",
  keyword: "#059669",
  tag: "#dc2626",
  function: "#0d9488",
  number: "#dc2626",
  punctuation: "#4b5563",
  attr: "#047857",
  plain: "#1f2937",
}

const DARK_COLORS: Record<PrismTokenType, string> = {
  comment: "#757575",
  string: "#38bdf8",
  keyword: "#34d399",
  tag: "#f87171",
  function: "#6ee7b7",
  number: "#fb923c",
  punctuation: "#a3a3a3",
  attr: "#10b981",
  plain: "#e5e7eb",
}

function tokenizeLine(line: string, inBlockComment: boolean): {
  tokens: LineToken[]
  inBlockComment: boolean
} {
  const tokens: LineToken[] = []
  let i = 0
  let blockComment = inBlockComment

  while (i < line.length) {
    if (blockComment) {
      const end = line.indexOf("*/", i)
      if (end === -1) {
        tokens.push({ type: "comment", value: line.slice(i) })
        i = line.length
      } else {
        tokens.push({ type: "comment", value: line.slice(i, end + 2) })
        i = end + 2
        blockComment = false
      }
      continue
    }

    if (line[i] === "/" && line[i + 1] === "/") {
      tokens.push({ type: "comment", value: line.slice(i) })
      break
    }

    if (line[i] === "/" && line[i + 1] === "*") {
      const end = line.indexOf("*/", i + 2)
      if (end === -1) {
        tokens.push({ type: "comment", value: line.slice(i) })
        blockComment = true
        break
      }
      tokens.push({ type: "comment", value: line.slice(i, end + 2) })
      i = end + 2
      continue
    }

    const ch = line[i]
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2
          continue
        }
        if (line[j] === ch) {
          j++
          break
        }
        j++
      }
      tokens.push({ type: "string", value: line.slice(i, j) })
      i = j
      continue
    }

    if (ch === "<") {
      const tagMatch = line.slice(i).match(/^<\/?[A-Za-z][A-Za-z0-9.]*/)
      if (tagMatch) {
        tokens.push({ type: "tag", value: tagMatch[0] })
        i += tagMatch[0].length
        continue
      }
    }

    if (/[0-9]/.test(ch)) {
      const numMatch = line.slice(i).match(/^\d+(?:\.\d+)?/)
      if (numMatch) {
        tokens.push({ type: "number", value: numMatch[0] })
        i += numMatch[0].length
        continue
      }
    }

    if (/[A-Za-z_$]/.test(ch)) {
      const wordMatch = line.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/)
      if (wordMatch) {
        const word = wordMatch[0]
        const nextChar = line[i + word.length]
        let type: PrismTokenType = "plain"
        if (TS_KEYWORDS.has(word)) {
          type = "keyword"
        } else if (nextChar === "(") {
          type = "function"
        } else if (nextChar === "=" && !line.slice(i + word.length).startsWith("==")) {
          type = "attr"
        } else if (/^[A-Z]/.test(word)) {
          type = "function"
        }
        tokens.push({ type, value: word })
        i += word.length
        continue
      }
    }

    if (/[{}()[\].,:;?+-/*=<>!&|]/.test(ch)) {
      tokens.push({ type: "punctuation", value: ch })
      i++
      continue
    }

    const plainMatch = line.slice(i).match(/^[^\s/"'`<0-9A-Za-z_${}()[\].,:;?+-/*=<>!&|]+|\s+/)
    const plainValue = plainMatch ? plainMatch[0] : ch
    tokens.push({ type: "plain", value: plainValue })
    i += plainValue.length
  }

  return { tokens, inBlockComment: blockComment }
}

function tokenizeCode(code: string): LineToken[][] {
  const lines = code.trimEnd().split("\n")
  const result: LineToken[][] = []
  let inBlockComment = false

  for (const line of lines) {
    const parsed = tokenizeLine(line, inBlockComment)
    result.push(parsed.tokens)
    inBlockComment = parsed.inBlockComment
  }

  return result
}

interface CodeSnippetProps {
  code: string
  className?: string
}

export function CodeSnippet({ code, className }: CodeSnippetProps) {
  const themeName = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  )
  const colors = themeName === "dark" ? DARK_COLORS : LIGHT_COLORS
  const lines = useMemo(() => tokenizeCode(code), [code])

  if (!code) return null

  return (
    <div className={cn("relative py-2", className)}>
      <pre
        className="no-scrollbar overflow-x-auto whitespace-pre font-mono text-[13px] font-normal"
        style={{
          backgroundColor: "transparent",
          fontVariantLigatures: "none",
          fontFeatureSettings: '"liga" 0, "calt" 0',
        }}
      >
        {lines.map((tokens, i) => (
          <div
            key={i}
            className="flex w-max min-w-full items-baseline px-4 py-px hover:bg-(--color-surface-2)/50"
          >
            <span className="mr-4 w-7 shrink-0 select-none text-right text-[12px] text-(--color-muted) tabular-nums">
              {i + 1}
            </span>
            <span className="whitespace-pre">
              {tokens.map((token, idx) => (
                <span
                  key={idx}
                  style={{
                    color: colors[token.type],
                    fontStyle: token.type === "comment" ? "italic" : undefined,
                    fontWeight: token.type === "keyword" ? 600 : undefined,
                  }}
                >
                  {token.value}
                </span>
              ))}
            </span>
          </div>
        ))}
      </pre>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 bottom-0 w-8"
        style={{
          background:
            "linear-gradient(to left, var(--detail-code-bg) 25%, transparent)",
        }}
      />
    </div>
  )
}
