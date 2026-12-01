/** Tiny synthesized effects: no MP3 downloads or external services. */
export type SoundKind = 'correct' | 'wrong' | 'victory' | 'retry'
let context: AudioContext | undefined

export function playGameSound(kind: SoundKind): void {
  try {
    const AudioCtor = window.AudioContext
    if (!AudioCtor) return
    context ??= new AudioCtor()
    if (context.state === 'suspended') void context.resume()
    const notes: Record<SoundKind, Array<[number, number, number]>> = {
      correct: [[523.25, 0, .11], [659.25, .11, .12], [783.99, .23, .2]],
      wrong: [[392, 0, .12], [349.23, .13, .2]],
      victory: [[523.25, 0, .12], [659.25, .13, .12], [783.99, .26, .12], [1046.5, .40, .35]],
      retry: [[440, 0, .13], [523.25, .16, .22]],
    }
    const now = context.currentTime
    for (const [frequency, delay, duration] of notes[kind]) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(.0001, now + delay)
      gain.gain.exponentialRampToValueAtTime(.065, now + delay + .018)
      gain.gain.exponentialRampToValueAtTime(.0001, now + delay + duration)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(now + delay)
      oscillator.stop(now + delay + duration + .02)
    }
  } catch {
    // Browsers may block audio; the game remains playable.
  }
}
