const MUTE_KEY = 'sound-muted'
const MUTE_EVENT = 'sound-mute-change'

let muted = false
if (typeof window !== 'undefined') {
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1'
  } catch {}
}

export function isSoundMuted(): boolean {
  return muted
}

export function setSoundMuted(value: boolean) {
  muted = value
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(MUTE_KEY, value ? '1' : '0')
    } catch {}
    window.dispatchEvent(new CustomEvent(MUTE_EVENT))
  }
}

export function toggleSoundMuted(): boolean {
  setSoundMuted(!muted)
  return muted
}

export function subscribeSoundMuted(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(MUTE_EVENT, callback)
  const onStorage = (e: StorageEvent) => {
    if (e.key === MUTE_KEY) callback()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(MUTE_EVENT, callback)
    window.removeEventListener('storage', onStorage)
  }
}

let audioCtx: AudioContext | null = null

function initAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

if (typeof window !== 'undefined') {
  const unlock = () => {
    initAudio()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    window.removeEventListener('touchstart', unlock)
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock, { passive: true })
  window.addEventListener('touchstart', unlock, { passive: true })
}

export function getAudioContext(): AudioContext | null {
  return initAudio()
}

function isComponentPage(): boolean {
  if (typeof window === 'undefined') return false
  const p = window.location.pathname
  return p === '/components' || p.startsWith('/components/') || p.startsWith('/preview/')
}

export function playHoverSound(volume = 0.12, pitch = 1.2, force = false) {
  if (muted || (!force && isComponentPage())) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(1400 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(350 * pitch, now + 0.012)

    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.012)
  } catch {}
}

export function playSidebarHoverSound(volume = 0.12, pitch = 1.2) {
  playHoverSound(volume, pitch, true)
}

export function playClickSound(volume = 0.2, pitch = 1.0, force = false) {
  if (muted || (!force && isComponentPage())) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(850 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(160 * pitch, now + 0.02)

    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.02)
  } catch {}
}

export function playTickSound(volume = 0.1, pitch = 1.5) {
  if (muted || isComponentPage()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(1800 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(450 * pitch, now + 0.01)

    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.01)
  } catch {}
}

export function playTileNote(frequency = 440, volume = 0.08) {
  if (muted) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const dur = 1.1

    const osc = ctx.createOscillator()
    const shimmer = ctx.createOscillator()
    const shimmerGain = ctx.createGain()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(frequency, now)
    shimmer.type = 'sine'
    shimmer.frequency.setValueAtTime(frequency * 2, now)

    shimmerGain.gain.setValueAtTime(0.22, now)
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.5)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

    shimmer.connect(shimmerGain)
    shimmerGain.connect(gain)
    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + dur)
    shimmer.start(now)
    shimmer.stop(now + dur)
  } catch {}
}

export function playStringPluckSound(frequency = 329.63, volume = 0.16) {
  if (muted) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const dur = 0.7

    // Lowpass filter modeling string damping (bright pluck settling into warm resonance)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.setValueAtTime(1.8, now)
    filter.frequency.setValueAtTime(frequency * 7.5, now)
    filter.frequency.exponentialRampToValueAtTime(frequency * 1.4, now + 0.45)

    const masterGain = ctx.createGain()
    masterGain.gain.setValueAtTime(0.0001, now)
    masterGain.gain.linearRampToValueAtTime(volume, now + 0.004)
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

    // Fundamental + upper harmonic with subtle initial tension pitch settle
    const bodyOsc = ctx.createOscillator()
    bodyOsc.type = 'triangle'
    bodyOsc.frequency.setValueAtTime(frequency * 1.022, now)
    bodyOsc.frequency.exponentialRampToValueAtTime(frequency, now + 0.045)

    const harmonicOsc = ctx.createOscillator()
    harmonicOsc.type = 'sawtooth'
    harmonicOsc.frequency.setValueAtTime(frequency * 2 * 1.022, now)
    harmonicOsc.frequency.exponentialRampToValueAtTime(frequency * 2, now + 0.045)

    const harmonicGain = ctx.createGain()
    harmonicGain.gain.setValueAtTime(0.28, now)
    harmonicGain.gain.exponentialRampToValueAtTime(0.04, now + 0.35)

    // Brief bow/finger release transient
    const noiseLen = Math.floor(ctx.sampleRate * 0.018)
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate)
    const noiseData = noiseBuf.getChannelData(0)
    for (let i = 0; i < noiseLen; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuf

    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.setValueAtTime(frequency * 4, now)
    noiseFilter.Q.setValueAtTime(2.0, now)

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.22, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018)

    bodyOsc.connect(filter)
    harmonicOsc.connect(harmonicGain)
    harmonicGain.connect(filter)
    noise.connect(noiseFilter)
    noiseFilter.connect(noiseGain)
    noiseGain.connect(filter)

    filter.connect(masterGain)
    masterGain.connect(ctx.destination)

    bodyOsc.start(now)
    bodyOsc.stop(now + dur)
    harmonicOsc.start(now)
    harmonicOsc.stop(now + dur)
    noise.start(now)
    noise.stop(now + 0.018)
  } catch {}
}

export function playBounceSound(volume = 0.3, pitch = 1.0) {
  if (muted || isComponentPage()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(260 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(650 * pitch, now + 0.04)
    osc.frequency.exponentialRampToValueAtTime(190 * pitch, now + 0.14)

    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.14)

    const subOsc = ctx.createOscillator()
    const subGain = ctx.createGain()

    subOsc.type = 'triangle'
    subOsc.frequency.setValueAtTime(420 * pitch, now)
    subOsc.frequency.exponentialRampToValueAtTime(120 * pitch, now + 0.05)

    subGain.gain.setValueAtTime(volume * 0.7, now)
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)

    subOsc.connect(subGain)
    subGain.connect(ctx.destination)

    subOsc.start(now)
    subOsc.stop(now + 0.05)
  } catch {}
}

export type ToastSoundVariant =
  | 'default'
  | 'normal'
  | 'action'
  | 'success'
  | 'info'
  | 'warning'
  | 'error'
  | 'loading'
  | 'dismiss'

function scheduleTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startTime: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freqStart, startTime)
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration)
  }

  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(startTime)
  osc.stop(startTime + duration)
}

export function playToastSound(
  variant: ToastSoundVariant = 'default',
  volume = 0.14
) {
  if (muted || isComponentPage()) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    switch (variant) {
      case 'success': {
        // Ascending two-note harmonic chime (C5 -> G5 + soft octave shimmer)
        scheduleTone(ctx, 523.25, 523.25, now, 0.14, volume * 0.85, 'sine')
        scheduleTone(ctx, 783.99, 783.99, now + 0.055, 0.22, volume, 'sine')
        scheduleTone(ctx, 1567.98, 1567.98, now + 0.055, 0.14, volume * 0.22, 'sine')
        break
      }
      case 'info': {
        // Crisp glassy single-step chime
        scheduleTone(ctx, 659.25, 783.99, now, 0.09, volume * 0.75, 'sine')
        scheduleTone(ctx, 987.77, 987.77, now + 0.04, 0.15, volume * 0.65, 'sine')
        break
      }
      case 'warning': {
        // Warm double amber pulse
        scheduleTone(ctx, 440, 415.3, now, 0.08, volume * 0.8, 'triangle')
        scheduleTone(ctx, 440, 392, now + 0.095, 0.12, volume * 0.7, 'triangle')
        break
      }
      case 'error': {
        // Soft low descending double thump
        scheduleTone(ctx, 250, 195, now, 0.085, volume * 0.9, 'triangle')
        scheduleTone(ctx, 195, 145, now + 0.085, 0.13, volume * 0.85, 'triangle')
        break
      }
      case 'loading': {
        // Subtle crisp tick
        scheduleTone(ctx, 920, 460, now, 0.025, volume * 0.55, 'sine')
        break
      }
      case 'dismiss': {
        // Soft airy downward brush
        scheduleTone(ctx, 540, 260, now, 0.032, volume * 0.5, 'sine')
        break
      }
      default: {
        // Gentle neutral pop chime
        scheduleTone(ctx, 587.33, 740, now, 0.075, volume * 0.75, 'sine')
        scheduleTone(ctx, 880, 880, now + 0.035, 0.12, volume * 0.45, 'sine')
        break
      }
    }
  } catch {}
}
