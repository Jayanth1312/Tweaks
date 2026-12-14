import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type TokenType = "keyword" | "tag" | "string" | "attr" | "comment" | "plain"

interface Token {
  type: TokenType
  value: string
}

const KEYWORDS = new Set([
  "const",
  "let",
  "var",
  "return",
  "import",
  "from",
  "export",
  "default",
  "function",
  "true",
  "false",
  "type",
  "interface",
  "as",
  "async",
  "await",
])

const ATTRS = new Set([
  "className",
  "key",
  "style",
  "onClick",
  "onSubmit",
  "onValueChange",
  "onOpenChange",
  "placeholder",
  "type",
  "ref",
  "value",
  "onChange",
  "href",
  "target",
  "rel",
])

function tokenizeUsage(code: string): Token[] {
  const tokens: Token[] = []
  const pattern =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][A-Za-z0-9]*|\b[A-Za-z_][A-Za-z0-9_]*\b)/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "plain", value: code.slice(lastIndex, match.index) })
    }

    const text = match[0]
    let type: TokenType = "plain"

    if (text.startsWith("//") || text.startsWith("/*")) {
      type = "comment"
    } else if (
      text.startsWith('"') ||
      text.startsWith("'") ||
      text.startsWith("`")
    ) {
      type = "string"
    } else if (text.startsWith("<")) {
      type = "tag"
    } else if (KEYWORDS.has(text)) {
      type = "keyword"
    } else if (ATTRS.has(text)) {
      type = "attr"
    }

    tokens.push({ type, value: text })
    lastIndex = pattern.lastIndex
  }

  if (lastIndex < code.length) {
    tokens.push({ type: "plain", value: code.slice(lastIndex) })
  }

  return tokens
}

interface CodeBlockProps {
  children: string
  variant?: "usage" | "install"
  className?: string
}

export function CodeBlock({
  children,
  variant = "usage",
  className,
}: CodeBlockProps) {
  const tokens = tokenizeUsage(children)

  return (
    <pre
      className={cn(
        "detail-code-block overflow-x-auto font-mono font-normal leading-relaxed select-text",
        variant === "install"
          ? "detail-code-install text-xs"
          : "detail-code-usage text-[13px]",
        className
      )}
    >
      <code className="font-mono">
        {tokens.map((token, idx): ReactNode => {
          if (token.type === "plain") return token.value
          if (token.type === "keyword") {
            return (
              <span
                key={idx}
                className="font-semibold text-(--color-accent)"
              >
                {token.value}
              </span>
            )
          }
          if (token.type === "tag") {
            return (
              <span key={idx} className="font-medium text-(--color-accent)">
                {token.value}
              </span>
            )
          }
          if (token.type === "string") {
            return (
              <span key={idx} className="text-(--color-muted)">
                {token.value}
              </span>
            )
          }
          if (token.type === "attr") {
            return (
              <span key={idx} className="text-(--color-fg)">
                {token.value}
              </span>
            )
          }
          return (
            <span key={idx} className="italic text-(--color-muted)">
              {token.value}
            </span>
          )
        })}
      </code>
    </pre>
  )
}
