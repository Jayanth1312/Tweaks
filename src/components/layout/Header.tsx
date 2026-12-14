import { useEffect, useState } from "react"
import { Volume2 } from "runeicons-react/icons/Volume2"
import { VolumeOff } from "runeicons-react/icons/VolumeOff"
import { Link } from "wouter"
import { ThemeToggleButton } from "@/components/ThemeToggleButton"
import {
  isSoundMuted,
  playClickSound,
  subscribeSoundMuted,
  toggleSoundMuted,
} from "@/lib/sound"
import { cn } from "@/lib/utils"

export function HeaderControls() {
  const [muted, setMuted] = useState(isSoundMuted)

  useEffect(() => {
    return subscribeSoundMuted(() => {
      setMuted(isSoundMuted())
    })
  }, [])

  function handleSoundToggle() {
    const nextMuted = toggleSoundMuted()
    setMuted(nextMuted)
    if (!nextMuted) {
      playClickSound()
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleSoundToggle}
        aria-pressed={!muted}
        aria-label={muted ? "Unmute UI sounds" : "Mute UI sounds"}
        title={muted ? "Unmute UI sounds" : "Mute UI sounds"}
        className="hit-area-44 flex size-8 cursor-pointer touch-manipulation items-center justify-center rounded-md text-muted-foreground"
      >
        {muted ? <VolumeOff size={20} /> : <Volume2 size={20} />}
      </button>

      <ThemeToggleButton />
    </div>
  )
}

export function Header({ showcase = false }: { showcase?: boolean }) {
  return (
    <header
      className={cn(
        "mx-auto flex w-full items-center justify-between pt-4 pb-4",
        showcase ? "max-w-325 px-4 sm:px-6 md:px-12" : "max-w-6xl px-4 sm:px-6"
      )}
    >
      <Link
        href="/"
        aria-label="Tweak home"
        title="Tweak"
        onClick={() => playClickSound()}
        className="hit-area-44 group relative inline-flex size-8 touch-manipulation items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />

      <HeaderControls />
    </header>
  )
}
