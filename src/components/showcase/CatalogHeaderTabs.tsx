import { useLocation } from "wouter"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function CatalogHeaderTabs({ current }: { current: "components" | "pages" }) {
  const [, navigate] = useLocation()

  function switchCatalog(next: string) {
    if (next === current) return
    navigate(`/${next}`)
    // Switching routes remounts the header. Keep arrow navigation continuous.
    requestAnimationFrame(() => {
      document.getElementById(`catalog-tab-${next}`)?.focus({ preventScroll: true })
    })
  }

  return (
    <Tabs value={current} onValueChange={switchCatalog} variant="pills" className="w-auto">
      <TabsList aria-label="Catalog">
        {(["components", "pages"] as const).map((value) => (
          <TabsTrigger
            key={value}
            id={`catalog-tab-${value}`}
            value={value}
            aria-controls={current === value ? "catalog-panel" : undefined}
            className="hit-area-44 px-2 sm:px-3.5 text-sm"
          >
            {value === "components" ? "Components" : "Pages"}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
