import { Avatar as Base } from "@base-ui/react/avatar"

const presence = {
  online: "bg-emerald-500",
  offline: "bg-zinc-400",
  away: "bg-amber-500",
  busy: "bg-rose-500",
}

export interface AvatarProps {
  name: string
  src?: string
  status?: keyof typeof presence
  size?: number
  square?: boolean
}

export function Avatar({ name, src, status, size = 48, square }: AvatarProps) {
  const label = status ? `${name}, ${status}` : name
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
  return (
    <Base.Root
      role="img"
      aria-label={label}
      title={label}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        borderRadius: square ? "24%" : "50%",
      }}
      className="relative inline-grid shrink-0 place-items-center bg-(--color-surface-2) font-medium text-(--color-fg)"
    >
      {src && (
        <Base.Image src={src} alt="" className="size-full rounded-[inherit] object-cover" />
      )}
      <Base.Fallback>{initials}</Base.Fallback>
      {status && (
        <span
          className={`absolute right-[3%] bottom-[3%] size-[22%] rounded-full ring-[0.09em] ring-(--color-bg) ${presence[status]}`}
        />
      )}
    </Base.Root>
  )
}

export function AvatarGroup({
  people,
  limit = 4,
  size = 48,
}: {
  people: readonly Pick<AvatarProps, "name" | "src">[]
  limit?: number
  size?: number
}) {
  const visible = people.slice(0, Math.max(0, limit))
  const extra = people.length - visible.length
  return (
    <div
      className="flex items-center [&>*]:ring-3 [&>*]:ring-(--color-bg) [&>*+*]:-ml-[0.28em]"
      style={{ fontSize: size }}
    >
      {visible.map((person) => (
        <span
          className="flex rounded-full transition-transform hover:z-10 motion-safe:hover:-translate-y-1"
          key={person.name}
        >
          <Avatar {...person} size={size} />
        </span>
      ))}
      {extra > 0 && (
        <span
          title={people
            .slice(visible.length)
            .map((person) => person.name)
            .join(", ")}
          className="relative grid size-[1em] place-items-center rounded-full bg-(--color-surface-2)"
        >
          <span className="text-[0.32em] font-medium">+{extra}</span>
        </span>
      )}
    </div>
  )
}
