import { useParams } from "wouter"
import { DetailShell } from "@/components/detail/detail-shell"
import { getPageBySlug } from "@/pages-library/registry"
import { NotFound } from "@/pages/NotFound"

export function PageDetail() {
  const { slug } = useParams<{ slug: string }>()
  const item = slug ? getPageBySlug(slug) : undefined

  if (!item) {
    return <NotFound />
  }

  const ShowcaseComponent = item.component

  return (
    <DetailShell meta={item} fullPagePreview={item.slug === "billing" || item.slug === "settings" || item.slug === "inbox"}>
      <ShowcaseComponent meta={item} />
    </DetailShell>
  )
}
