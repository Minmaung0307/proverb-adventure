/** Browser-generated game effects; no external audio downloads required. */
export type SoundKind = 'correct' | 'wrong' | 'victory' | 'retry'
let context: AudioContext | undefined
let pendingResume: Promise<void> | undefined

function getContext(): AudioContext | undefined {
  if (typeof window === 'undefined') return undefined
  const AudioCtor = window.AudioContext
  if (!AudioCtor) return undefined
  context ??= new AudioCtor()
  return context
}

/** Call from a user gesture (pointer/keyboard) to unlock mobile browser audio. */
export function unlockGameAudio(): void {
  try {
    const ctx = getContext()
    if (!ctx || ctx.state !== 'suspended' || pendingResume) return
    pendingResume = ctx.resume().then(() => {}).catch(() => {}).finally(() => { pendingResume = undefined })
  } catch {
    // Audio is optional; game remains playable when the device disallows it.
  }
}

export function playGameSound(kind: SoundKind): void {
  try {
    const ctx = getContext()
    if (!ctx) return
    // Resume is initiated during the user's click/touch, before scheduling notes.
    if (ctx.state === 'suspended') unlockGameAudio()
    const notes: Record<SoundKind, Array<[number, number, number]>> = {
      correct: [[523.25, 0, .11], [659.25, .11, .12], [783.99, .23, .2]],
      wrong: [[392, 0, .12], [349.23, .13, .2]],
      victory: [[523.25, 0, .12], [659.25, .13, .12], [783.99, .26, .12], [1046.5, .40, .35]],
      retry: [[440, 0, .13], [523.25, .16, .22]],
    }
    const now = ctx.currentTime + .025
    for (const [frequency, delay, duration] of notes[kind]) {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(.0001, now + delay)
      gain.gain.exponentialRampToValueAtTime(.09, now + delay + .018)
      gain.gain.exponentialRampToValueAtTime(.0001, now + delay + duration)
      oscillator.connect(gain).connect(ctx.destination)
      oscillator.start(now + delay)
      oscillator.stop(now + delay + duration + .02)
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
    }
  } catch {
    // Never let an audio error interrupt gameplay.
  }
}
