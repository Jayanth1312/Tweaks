import { useParams } from "wouter"
import { DetailShell } from "@/components/detail/detail-shell"
import { getComponentBySlug } from "@/components-library/registry"
import { NotFound } from "@/pages/NotFound"

export function ComponentPage() {
  const { slug } = useParams<{ slug: string }>()
  const item = slug ? getComponentBySlug(slug) : undefined

  if (!item) {
    return <NotFound />
  }

  const ShowcaseComponent = item.component

  return (
    <DetailShell meta={item}>
      <ShowcaseComponent meta={item} />
    </DetailShell>
  )
}
