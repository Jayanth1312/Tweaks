import { OTPField } from "@base-ui/react/otp-field"
import { Fragment } from "react"

export interface OtpInputProps extends Omit<OTPField.Root.Props, "length" | "children"> {
  variant?: "single" | "double"
}

export function OtpInput({ variant = "single", ...props }: OtpInputProps) {
  const double = variant === "double"
  const length = double ? 6 : 4
  return (
    <OTPField.Root
      key={variant}
      className="flex max-w-full items-center text-(--color-fg)"
      {...props}
      length={length}
    >
      {Array.from({ length: double ? 2 : 1 }, (_, group) => (
        <Fragment key={group}>
          {group === 1 && (
            <OTPField.Separator className="mx-3 h-px w-3 shrink-0 bg-(--color-muted)" />
          )}
          <div className="flex min-w-0 rounded-xl bg-(--color-panel) shadow-xs">
            {Array.from({ length: double ? 3 : 4 }, (_, slot) => (
              <OTPField.Input
                key={slot}
                aria-label={`Digit ${group * 3 + slot + 1} of ${length}`}
                className="h-11 w-11 min-w-0 border-y border-l border-(--color-border-strong) text-center text-lg tabular-nums outline-none first:rounded-l-xl last:rounded-r-xl last:border-r focus:bg-(--color-fg)/8 disabled:opacity-50"
              />
            ))}
          </div>
        </Fragment>
      ))}
    </OTPField.Root>
  )
}
