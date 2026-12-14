import { Check } from "runeicons-react/icons/Check"
import { Copy } from "runeicons-react/icons/Copy"
import { ActionButton } from "@/components/ui/action-button"

interface CopyButtonProps {
  value: string
  label?: string
  className?: string
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return
  } catch {
    const textarea = document.createElement("textarea")
    textarea.value = value
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand("copy")
    document.body.removeChild(textarea)
    if (!ok) {
      throw new Error("Copy failed")
    }
  }
}

export function CopyButton({
  value,
  label = "Copy",
  className,
}: CopyButtonProps) {
  return (
    <ActionButton
      variant="outline"
      size="sm"
      onAction={() => copyText(value)}
      idleLabel={label}
      pendingLabel={label}
      successLabel="Copied"
      errorLabel="Retry"
      idleIcon={<Copy size={16} />}
      successIcon={<Check size={16} />}
      resetDelayMs={1500}
      announcements={{
        success: "Copied to clipboard",
        error: "Failed to copy",
      }}
      className={className}
    />
  )
}
