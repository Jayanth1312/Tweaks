import * as React from "react"
import { Check, Copy, Download, FileCode2, FileText } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export interface CodeblockFile {
  /** Filename shown in the tab (e.g. "theme.ts"). */
  filename: string
  /** Optional language identifier ("ts" | "tsx" | "css" | "json" | "bash"). */
  language?: string
  /** Source code string. */
  code: string
  /** Optional custom icon for the tab trigger. */
  icon?: React.ReactNode
}

export interface CodeblockProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Array of files rendered as tabs. */
  files?: CodeblockFile[]
  /** Shorthand single-file code string when `files` is not provided. */
  code?: string
  /** Filename for single-file mode (default "snippet.ts"). */
  filename?: string
  /** Language for single-file mode. */
  language?: string
  /** Controlled active filename. */
  activeFile?: string
  /** Initial active filename for uncontrolled usage. */
  defaultFile?: string
  /** Fired when the user switches file tabs. */
  onActiveFileChange?: (filename: string) => void
  /** Displays tabular-nums line numbers on the left (default true). */
  showLineNumbers?: boolean
  /** Optional 1-indexed line numbers to softly highlight. */
  highlightLines?: number[]
  /** Shows the copy-to-clipboard button in the header (default true). */
  copyable?: boolean
  /** Shows a download button next to copy (default false). */
  downloadable?: boolean
  /** Optional max height for the scrollable code viewport. */
  maxHeight?: number | string
}

type TokenType =
  | "comment"
  | "string"
  | "keyword"
  | "tag"
  | "function"
  | "number"
  | "punctuation"
  | "attr"
  | "plain"

interface Token {
  type: TokenType
  value: string
}

const KEYWORDS = new Set([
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

const LIGHT_COLORS: Record<TokenType, string> = {
  comment: "#6b7280",
  string: "#0f766e",
  keyword: "#9333ea",
  tag: "#dc2626",
  function: "#0369a1",
  number: "#c2410c",
  punctuation: "#64748b",
  attr: "#1e293b",
  plain: "#18181b",
}

const DARK_COLORS: Record<TokenType, string> = {
  comment: "#737373",
  string: "#34d399",
  keyword: "#c084fc",
  tag: "#f87171",
  function: "#38bdf8",
  number: "#fb923c",
  punctuation: "#a3a3a3",
  attr: "#e5e7eb",
  plain: "#f4f4f5",
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {}
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

function getThemeSnapshot(): "dark" | "light" {
  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light"
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "light"
}

function tokenizeLine(
  line: string,
  inBlockComment: boolean,
  lang?: string
): { tokens: Token[]; inBlockComment: boolean } {
  const tokens: Token[] = []
  let i = 0
  let blockComment = inBlockComment
  const isCss = lang === "css" || lang === "scss"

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

    if ((lang === "bash" || lang === "sh") && line[i] === "#") {
      tokens.push({ type: "comment", value: line.slice(i) })
      break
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

    if (isCss && ch === "@") {
      const atMatch = line.slice(i).match(/^@[A-Za-z-]+/)
      if (atMatch) {
        tokens.push({ type: "keyword", value: atMatch[0] })
        i += atMatch[0].length
        continue
      }
    }

    if (isCss && ch === "#") {
      const hexMatch = line.slice(i).match(/^#[0-9a-fA-F]{3,8}/)
      if (hexMatch) {
        tokens.push({ type: "number", value: hexMatch[0] })
        i += hexMatch[0].length
        continue
      }
    }

    if (!isCss && ch === "<") {
      const tagMatch = line.slice(i).match(/^<\/?[A-Za-z][A-Za-z0-9.]*/)
      if (tagMatch) {
        tokens.push({ type: "tag", value: tagMatch[0] })
        i += tagMatch[0].length
        continue
      }
    }

    if (/[0-9]/.test(ch)) {
      const numMatch = line.slice(i).match(/^\d+(?:\.\d+)?(?:px|rem|em|%|ms|s)?/)
      if (numMatch) {
        tokens.push({ type: "number", value: numMatch[0] })
        i += numMatch[0].length
        continue
      }
    }

    if (/[A-Za-z_$]/.test(ch)) {
      const wordMatch = line.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/)
      if (wordMatch) {
        const word = wordMatch[0]
        const nextChar = line[i + word.length]
        let type: TokenType = "plain"
        if (KEYWORDS.has(word)) {
          type = "keyword"
        } else if (nextChar === "(") {
          type = "function"
        } else if (
          (nextChar === ":" || (nextChar === "=" && !line.slice(i + word.length).startsWith("==")))
        ) {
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

    const plainMatch = line
      .slice(i)
      .match(/^[^\s/"'`<0-9A-Za-z_${}()[\].,:;?+-/*=<>!&|]+|\s+/)
    const plainValue = plainMatch ? plainMatch[0] : ch
    tokens.push({ type: "plain", value: plainValue })
    i += plainValue.length
  }

  return { tokens, inBlockComment: blockComment }
}

function tokenizeCode(code: string, lang?: string): Token[][] {
  const lines = code.trimEnd().split("\n")
  const result: Token[][] = []
  let inBlockComment = false
  for (const line of lines) {
    const parsed = tokenizeLine(line, inBlockComment, lang)
    result.push(parsed.tokens)
    inBlockComment = parsed.inBlockComment
  }
  return result
}

function getDefaultFileIcon(filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase()
  if (ext === "css" || ext === "scss" || ext === "md" || ext === "txt") {
    return <FileText className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
  }
  return <FileCode2 className="size-3.5 shrink-0 opacity-75" aria-hidden="true" />
}

export const Codeblock = React.forwardRef<HTMLDivElement, CodeblockProps>(
  function Codeblock(
    {
      files: filesProp,
      code: singleCode,
      filename: singleFilename = "snippet.ts",
      language: singleLanguage,
      activeFile: controlledActiveFile,
      defaultFile,
      onActiveFileChange,
      showLineNumbers = false,
      highlightLines,
      copyable = true,
      downloadable = false,
      maxHeight,
      className,
      ...props
    },
    ref
  ) {
    const resolvedFiles = React.useMemo<CodeblockFile[]>(() => {
      if (filesProp && filesProp.length > 0) return filesProp
      if (singleCode !== undefined) {
        return [
          {
            filename: singleFilename,
            language:
              singleLanguage ?? singleFilename.split(".").pop()?.toLowerCase(),
            code: singleCode,
          },
        ]
      }
      return []
    }, [filesProp, singleCode, singleFilename, singleLanguage])

    const [internalFile, setInternalFile] = React.useState(
      () => defaultFile ?? resolvedFiles[0]?.filename ?? ""
    )
    const isControlled = controlledActiveFile !== undefined
    const activeFilename = isControlled ? controlledActiveFile : internalFile

    const currentFile =
      resolvedFiles.find((f) => f.filename === activeFilename) ??
      resolvedFiles[0]

    const [copied, setCopied] = React.useState(false)
    const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
      null
    )
    const prefersReducedMotion = useReducedMotion() ?? false

    React.useEffect(() => {
      return () => {
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
      }
    }, [])

    const themeName = React.useSyncExternalStore(
      subscribeTheme,
      getThemeSnapshot,
      getServerThemeSnapshot
    )
    const colors = themeName === "dark" ? DARK_COLORS : LIGHT_COLORS

    const lang =
      currentFile?.language ??
      currentFile?.filename.split(".").pop()?.toLowerCase()
    const tokenizedLines = React.useMemo(
      () => (currentFile ? tokenizeCode(currentFile.code, lang) : []),
      [currentFile, lang]
    )

    const highlightSet = React.useMemo(
      () => new Set(highlightLines ?? []),
      [highlightLines]
    )

    const handleFileChange = (nextFilename: string) => {
      if (!isControlled) setInternalFile(nextFilename)
      onActiveFileChange?.(nextFilename)
    }

    const handleCopy = async () => {
      if (!currentFile?.code) return
      try {
        await navigator.clipboard.writeText(currentFile.code)
        playClickSound()
        setCopied(true)
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
        resetTimerRef.current = setTimeout(() => setCopied(false), 1600)
      } catch {
        // Ignore clipboard permission errors
      }
    }

    const handleDownload = () => {
      if (!currentFile?.code) return
      playClickSound()
      const blob = new Blob([currentFile.code], { type: "text/plain" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = currentFile.filename
      a.click()
      URL.revokeObjectURL(url)
    }

    if (resolvedFiles.length === 0) return null

    return (
      <div
        ref={ref}
        className={cn(
          "squircle-corners flex w-full flex-col overflow-hidden rounded-[18px]",
          "border border-(--color-border) bg-(--color-panel) text-(--color-fg)",
          "shadow-[0_1px_2px_rgb(0_0_0/0.03)] dark:shadow-none",
          className
        )}
        {...props}
      >
        <div className="flex items-center justify-between gap-3 border-b border-(--color-border) bg-(--color-surface)/60 px-3 py-2">
          <div className="min-w-0 flex-1 overflow-x-auto no-scrollbar">
            <Tabs
              value={currentFile?.filename}
              onValueChange={handleFileChange}
              variant="pills"
              size="sm"
              className="w-fit gap-0"
            >
              <TabsList className="gap-1">
                {resolvedFiles.map((file) => (
                  <TabsTrigger
                    key={file.filename}
                    value={file.filename}
                    className="min-h-7.5 gap-1.5 rounded-[8px] px-2.5 font-mono text-xs"
                  >
                    {file.icon ?? getDefaultFileIcon(file.filename)}
                    <span>{file.filename}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {downloadable && (
              <button
                type="button"
                onClick={handleDownload}
                aria-label={`Download ${currentFile?.filename}`}
                title="Download file"
                className={cn(
                  "hit-area-44 squircle-corners inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-(--color-muted) transition-[background-color,color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out)",
                  "hover:bg-(--color-surface-2) hover:text-(--color-fg) active:scale-[0.92]",
                  "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
                )}
              >
                <Download className="size-3.5" />
              </button>
            )}

            {copyable && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? "Copied code" : "Copy code"}
                title={copied ? "Copied" : "Copy code"}
                className={cn(
                  "hit-area-44 squircle-corners inline-flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-(--color-muted) transition-[background-color,color,transform] duration-(--motion-dur-fast) ease-(--motion-ease-out)",
                  "hover:bg-(--color-surface-2) hover:text-(--color-fg) active:scale-[0.92]",
                  "focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:outline-none"
                )}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {copied ? (
                    <motion.span
                      key="check"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.7 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: "blur(3px)", scale: 0.7 }
                      }
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="flex items-center justify-center text-(--color-success)"
                    >
                      <Check className="size-3.5" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.7 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, filter: "blur(3px)", scale: 0.7 }
                      }
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="flex items-center justify-center"
                    >
                      <Copy className="size-3.5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            )}
          </div>
        </div>

        <div
          className="no-scrollbar overflow-auto py-3.5 select-text"
          style={maxHeight ? { maxHeight } : undefined}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.pre
              key={currentFile?.filename}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="m-0 bg-transparent font-mono text-[13px] leading-[1.65] font-normal whitespace-pre"
              style={{
                fontVariantLigatures: "none",
                fontFeatureSettings: '"liga" 0, "calt" 0',
              }}
            >
              <code>
                {tokenizedLines.map((tokens, lineIdx) => {
                  const lineNum = lineIdx + 1
                  const isHighlighted = highlightSet.has(lineNum)
                  return (
                    <div
                      key={lineIdx}
                      className={cn(
                        "flex w-max min-w-full items-baseline px-4 py-px transition-colors duration-100",
                        isHighlighted
                          ? "bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
                          : "hover:bg-(--color-surface)/70"
                      )}
                    >
                      {showLineNumbers && (
                        <span className="me-4 w-6 shrink-0 text-end text-[12px] text-(--color-subtle) tabular-nums select-none">
                          {lineNum}
                        </span>
                      )}
                      <span className="whitespace-pre">
                        {tokens.length === 0 ? " " : null}
                        {tokens.map((token, tokenIdx) => (
                          <span
                            key={tokenIdx}
                            style={{
                              color: colors[token.type],
                              fontStyle:
                                token.type === "comment" ? "italic" : undefined,
                              fontWeight:
                                token.type === "keyword" ? 500 : undefined,
                            }}
                          >
                            {token.value}
                          </span>
                        ))}
                      </span>
                    </div>
                  )
                })}
              </code>
            </motion.pre>
          </AnimatePresence>
        </div>
      </div>
    )
  }
)
Codeblock.displayName = "Codeblock"
