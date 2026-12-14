import { useEffect, useRef, useState, type MouseEvent } from "react"
import { SkipBack, SkipForward } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react"
import { springs } from "@/lib/motion-tokens"
import { playClickSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

export interface MusicTrack {
  id?: string
  artist: string
  music: string
  albumArt: string
  /** Optional audio stream or file URL played by the cover controls. */
  audioSrc?: string
  isSong?: boolean
}

export interface MusicPlayerProps {
  /** Artist name when using single-track props. */
  artist?: string
  /** Track or album title when using single-track props. */
  music?: string
  /** Cover artwork URL when using single-track props. */
  albumArt?: string
  /** Audio file or stream URL when using single-track props. */
  audioSrc?: string
  /** Controls spin speed: song (0.75 rev/s) vs album (0.55 rev/s). */
  isSong?: boolean
  /** Optional playlist cycled by the Previous / Next icons. */
  tracks?: MusicTrack[]
  /** Initial active track index when using `tracks`. */
  defaultTrackIndex?: number
  /** Controlled play/pause state. */
  playing?: boolean
  /** Initial play state when uncontrolled (default false). */
  defaultPlaying?: boolean
  onPlayingChange?: (playing: boolean) => void
  onPrev?: () => void
  onNext?: () => void
  /** Shows skeleton placeholder while loading. */
  isLoading?: boolean
  /** Enables tactile click sound cues (default true). */
  sound?: boolean
  className?: string
}

function VinylRecord({ labelColor = "var(--color-accent)" }: { labelColor?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className="size-full drop-shadow-[0_10px_24px_rgb(0_0_0/0.35)]"
    >
      <defs>
        <radialGradient id="vinyl-body" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#202022" />
          <stop offset="68%" stopColor="#121214" />
          <stop offset="100%" stopColor="#09090b" />
        </radialGradient>
        <linearGradient id="vinyl-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.14" />
          <stop offset="38%" stopColor="white" stopOpacity="0" />
          <stop offset="62%" stopColor="white" stopOpacity="0" />
          <stop offset="100%" stopColor="white" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Outer disc */}
      <circle cx="110" cy="110" r="106" fill="url(#vinyl-body)" />
      <circle
        cx="110"
        cy="110"
        r="105.5"
        fill="none"
        stroke="white"
        strokeOpacity="0.1"
        strokeWidth="1"
      />

      {/* Specular diagonal sheen */}
      <circle cx="110" cy="110" r="104" fill="url(#vinyl-sheen)" />

      {/* Concentric micro-grooves */}
      {[96, 88, 80, 72, 64, 56, 48].map((r) => (
        <circle
          key={r}
          cx="110"
          cy="110"
          r={r}
          fill="none"
          stroke="white"
          strokeOpacity={r === 64 ? 0.1 : 0.055}
          strokeWidth={r === 64 ? 0.9 : 0.65}
        />
      ))}

      {/* Inner label */}
      <circle cx="110" cy="110" r="34" fill={labelColor} />
      <circle
        cx="110"
        cy="110"
        r="34"
        fill="none"
        stroke="black"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
      <circle
        cx="110"
        cy="110"
        r="27"
        fill="none"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="0.75"
      />

      {/* Spindle hole */}
      <circle cx="110" cy="110" r="6" fill="#09090b" />
      <circle
        cx="110"
        cy="110"
        r="6"
        fill="none"
        stroke="white"
        strokeOpacity="0.2"
        strokeWidth="0.75"
      />
    </svg>
  )
}

export function MusicPlayer({
  artist = "Untitled Artist",
  music = "Midnight Signal",
  albumArt = "",
  audioSrc,
  isSong = true,
  tracks,
  defaultTrackIndex = 0,
  playing: controlledPlaying,
  defaultPlaying = false,
  onPlayingChange,
  onPrev,
  onNext,
  isLoading = false,
  sound = true,
  className,
}: MusicPlayerProps) {
  const reduceMotion = useReducedMotion() ?? false
  const [trackIndex, setTrackIndex] = useState(defaultTrackIndex)
  const [internalPlaying, setInternalPlaying] = useState(defaultPlaying)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isHovered, setIsHovered] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [isCompact, setIsCompact] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return
    }
    const mql = window.matchMedia("(max-width: 639px)")
    const sync = () => setIsCompact(mql.matches)
    sync()
    mql.addEventListener("change", sync)
    return () => mql.removeEventListener("change", sync)
  }, [])

  const activeTrack: MusicTrack =
    tracks && tracks.length > 0
      ? tracks[trackIndex % tracks.length]
      : { artist, music, albumArt, audioSrc, isSong }

  const isPlaying =
    controlledPlaying !== undefined ? controlledPlaying : internalPlaying

  const rotation = useMotionValue(0)
  const revPerSec = (activeTrack.isSong ?? isSong) ? 0.75 : 0.55
  const degPerSec = revPerSec * 360

  useAnimationFrame((_, delta) => {
    if (!isPlaying || reduceMotion) return
    const next = (rotation.get() + (delta / 1000) * degPerSec) % 360
    rotation.set(next)
  })

  useEffect(() => {
    setImageLoaded(false)
    setImageError(false)
  }, [activeTrack.albumArt])

  // Sync HTMLAudioElement playback with isPlaying & track changes
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!activeTrack.audioSrc) {
      audio.pause()
      return
    }
    if (isPlaying) {
      void audio.play().catch(() => {
        // Autoplay blocked until user interaction
      })
    } else {
      audio.pause()
    }
  }, [isPlaying, activeTrack.audioSrc])

  // Cleanup audio on unmount
  useEffect(() => {
    const audio = audioRef.current
    return () => {
      audio?.pause()
    }
  }, [])

  const setPlaying = (next: boolean) => {
    if (controlledPlaying === undefined) {
      setInternalPlaying(next)
    }
    onPlayingChange?.(next)
  }

  const handlePlayPause = () => {
    if (sound) playClickSound()
    const next = !isPlaying
    const audio = audioRef.current
    if (audio && activeTrack.audioSrc) {
      if (next) {
        void audio.play().catch(() => {})
      } else {
        audio.pause()
      }
    }
    setPlaying(next)
  }

  const handlePrev = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (sound) playClickSound(0.16, 0.92)
    if (tracks && tracks.length > 0) {
      setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length)
    }
    onPrev?.()
  }

  const handleNext = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    if (sound) playClickSound(0.16, 1.08)
    if (tracks && tracks.length > 0) {
      setTrackIndex((i) => (i + 1) % tracks.length)
    }
    onNext?.()
  }

  const handleAudioEnded = () => {
    if (tracks && tracks.length > 1) {
      setTrackIndex((i) => (i + 1) % tracks.length)
    } else {
      setPlaying(false)
    }
  }

  if (isLoading) {
    return (
      <div className={cn("inline-flex items-center justify-center", className)}>
        <div className="squircle-corners size-48 animate-pulse rounded-[22px] bg-(--color-surface-2) sm:size-60" />
      </div>
    )
  }

  const vinylOut = isHovered || isPlaying
  const vinylOffsetOut = isCompact ? -34 : -56
  const vinylOffsetRest = isCompact ? -16 : -22

  return (
    <div
      data-slot="music-player"
      className={cn("relative inline-flex items-center justify-center", className)}
    >
      {/* Audio element synced with playback */}
      <audio
        ref={audioRef}
        src={activeTrack.audioSrc || undefined}
        preload="metadata"
        onEnded={handleAudioEnded}
      />

      {/* Album cover + sliding vinyl */}
      <div
        className="group relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Sliding spinning vinyl record behind left edge */}
        <motion.div
          aria-hidden="true"
          animate={
            reduceMotion
              ? { opacity: vinylOut ? 1 : 0 }
              : {
                  opacity: vinylOut ? 1 : 0.72,
                  x: vinylOut ? vinylOffsetOut : vinylOffsetRest,
                  scale: vinylOut ? 1 : 0.94,
                }
          }
          transition={reduceMotion ? { duration: 0 } : springs.moderate}
          className="pointer-events-none absolute top-1/2 left-0 size-44 -translate-y-1/2 sm:size-56"
        >
          <motion.div style={{ rotate: rotation }} className="size-full">
            <VinylRecord />
          </motion.div>
        </motion.div>

        {/* Album artwork card */}
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.02 }}
          transition={springs.fast}
          className={cn(
            "squircle-corners relative z-10 size-48 overflow-hidden rounded-[22px] border-[0.5px] border-(--color-border) bg-(--color-showcase-card) sm:size-60",
            "shadow-[0_14px_34px_-10px_rgb(0_0_0/0.2)] dark:shadow-[0_20px_44px_-12px_rgb(0_0_0/0.7)]"
          )}
        >
          {/* Full-cover Play/Pause hit target */}
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={
              isPlaying
                ? `Pause ${activeTrack.music} by ${activeTrack.artist}`
                : `Play ${activeTrack.music} by ${activeTrack.artist}`
            }
            className="absolute inset-0 z-10 size-full cursor-pointer touch-manipulation text-left outline-none focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-inset"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {!imageError && activeTrack.albumArt ? (
                <motion.img
                  key={activeTrack.albumArt || activeTrack.music}
                  src={activeTrack.albumArt}
                  alt={`${activeTrack.music} cover`}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: imageLoaded ? 1 : 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={reduceMotion ? { duration: 0 } : springs.fast}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => {
                    setImageError(true)
                    setImageLoaded(true)
                  }}
                  className="size-full object-cover transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:scale-105"
                />
              ) : (
                <motion.div
                  key={`fallback-${activeTrack.music}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex size-full flex-col justify-end bg-gradient-to-br from-(--color-surface-2) via-(--color-surface) to-(--color-bg) p-4"
                >
                  <span className="truncate text-xs font-semibold text-(--color-fg)">
                    {activeTrack.music}
                  </span>
                  <span className="truncate text-[11px] text-(--color-muted)">
                    {activeTrack.artist}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {!imageLoaded && !imageError && (
              <div className="absolute inset-0 animate-pulse bg-(--color-surface-2)" />
            )}
          </button>

          {/* Hover gradient scrim (always visible on touch devices) */}
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100" />

          {/* Bottom bar: Track + Artist on left, Prev & Next icon buttons on right */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex items-end justify-between gap-2 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold leading-tight text-white">
                {activeTrack.music}
              </p>
              <p className="mt-0.5 truncate text-[11px] leading-tight text-white/75">
                {activeTrack.artist}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <motion.button
                type="button"
                onClick={handlePrev}
                aria-label="Previous track"
                whileTap={reduceMotion ? undefined : { scale: 0.88 }}
                transition={springs.press}
                className="hit-area-44 flex size-6 cursor-pointer touch-manipulation items-center justify-center text-white/80 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-(--color-accent)"
              >
                <SkipBack className="size-4 fill-current" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={handleNext}
                aria-label="Next track"
                whileTap={reduceMotion ? undefined : { scale: 0.88 }}
                transition={springs.press}
                className="hit-area-44 flex size-6 cursor-pointer touch-manipulation items-center justify-center text-white/80 outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-(--color-accent)"
              >
                <SkipForward className="size-4 fill-current" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
