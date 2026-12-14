import { ArrowLeft } from "runeicons-react/icons/ArrowLeft"
import { Link } from "wouter"
import { buttonVariants } from "@/components/ui/button"
import { playClickSound, playHoverSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export function NotFound() {
  return (
    <section className="flex flex-col gap-6 py-12">
      <div className="flex flex-col gap-2">
        <span className="font-mono text-xs text-muted-foreground">404</span>
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="text-sm text-muted-foreground">
          The page you are looking for doesn&apos;t exist.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          onClick={() => playClickSound()}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") playHoverSound()
          }}
          className={cn(
            buttonVariants({ variant: "outline", size: "md" }),
            "touch-manipulation"
          )}
        >
          <ArrowLeft size={16} />
          <span>Back home</span>
        </Link>

        <Link
          href="/components"
          className="hit-area-44 touch-manipulation text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Browse components
        </Link>
      </div>
    </section>
  )
}
