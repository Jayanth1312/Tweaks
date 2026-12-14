import type { ComponentProp } from "@/components-library/registry"

interface PropsTableProps {
  props: ComponentProp[]
}

export function PropsTable({ props }: PropsTableProps) {
  return (
    <div className="flex flex-col">
      <div className="detail-props-header">
        <div className="w-28 shrink-0">Prop</div>
        <div className="w-36 shrink-0">Type</div>
        <div className="min-w-0 flex-1">Description</div>
      </div>

      {props.map((prop) => (
        <div key={prop.name} className="detail-props-row">
          <div className="w-full sm:w-28 sm:shrink-0">
            <code className="detail-code-inline font-medium sm:font-normal">
              {prop.name}
              {prop.required && (
                <span style={{ color: "var(--color-error)" }}>*</span>
              )}
            </code>
          </div>

          <div className="flex w-full flex-col gap-1 sm:w-36 sm:shrink-0 sm:pt-0.5">
            {(prop.options ?? [prop.type]).map((value) => (
              <span
                key={value}
                className="detail-props-type wrap-break-word font-mono"
              >
                {value}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <p className="detail-props-desc text-pretty">{prop.description}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
