import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"

interface PreviewControlContextType {
  values: Record<string, string>
  getValue: (key: string, fallback: string) => string
  setValue: (key: string, value: string) => void
  clearPrefix: (prefix: string) => void
}

const PreviewControlContext = createContext<PreviewControlContextType>({
  values: {},
  getValue: (_key, fallback) => fallback,
  setValue: () => {},
  clearPrefix: () => {},
})

export function PreviewControlProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<Record<string, string>>({})

  const getValue = useCallback(
    (key: string, fallback: string) => values[key] ?? fallback,
    [values]
  )

  const setValue = useCallback((key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }))
  }, [])

  const clearPrefix = useCallback((prefix: string) => {
    setValues((prev) => {
      let changed = false
      const next: Record<string, string> = {}
      for (const [k, v] of Object.entries(prev)) {
        if (k.startsWith(prefix)) {
          changed = true
        } else {
          next[k] = v
        }
      }
      return changed ? next : prev
    })
  }, [])

  return (
    <PreviewControlContext.Provider
      value={{ values, getValue, setValue, clearPrefix }}
    >
      {children}
    </PreviewControlContext.Provider>
  )
}

export function usePreviewControl(
  key: string,
  defaultValue: string
): [string, (value: string) => void] {
  const { getValue, setValue } = useContext(PreviewControlContext)
  return [getValue(key, defaultValue), (v) => setValue(key, v)]
}

export function usePreviewControlContext() {
  return useContext(PreviewControlContext)
}
