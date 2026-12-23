import { ShowcaseStage } from "../showcase-stage"
import type { ComponentShowcaseProps } from "../registry"
import { Avatar, AvatarGroup, type AvatarProps } from "@/components/ui/avatar"
import { useTweakString, useTweakNumber } from "@/components/detail/tweaks-config"
import { people } from "../people"

export default function AvatarShowcase({ meta }: ComponentShowcaseProps) {
  const [variant] = useTweakString<string>(meta.slug, "variant", "single")
  const [status] = useTweakString<NonNullable<AvatarProps["status"]> | "none">(
    meta.slug,
    "status",
    "online",
  )
  const [size] = useTweakNumber(meta.slug, "size", 64)
  return (
    <ShowcaseStage slug={meta.slug}>
      {variant === "group" ? (
        <AvatarGroup people={people} size={size} />
      ) : (
        <Avatar {...people[0]} size={size} status={status === "none" ? undefined : status} />
      )}
    </ShowcaseStage>
  )
}
