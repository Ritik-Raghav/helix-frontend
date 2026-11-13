import { env } from '@/config/env'

export type ConnectionQuality = 'good' | 'slow' | 'offline'

/** Round trip to the HELIXA server: a rough guide to whether video will be smooth. */
export async function checkConnection(): Promise<{ quality: ConnectionQuality; ms: number | null }> {
  if (!navigator.onLine) return { quality: 'offline', ms: null }
  const url = `${new URL(env.apiBaseUrl).origin}/health`
  try {
    const timings: number[] = []
    for (let i = 0; i < 3; i += 1) {
      const started = performance.now()
      await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      timings.push(performance.now() - started)
    }
    const ms = Math.round(Math.min(...timings))
    return { quality: ms < 400 ? 'good' : 'slow', ms }
  } catch {
    return { quality: 'offline', ms: null }
  }
}

/** A soft two-note chime so the guest can confirm their speakers or headphones work. */
export async function playTestChime() {
  const context = new AudioContext()
  const notes = [659.25, 880]
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const start = context.currentTime + index * 0.35
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.18, start + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.95)
  })
  await new Promise((resolve) => window.setTimeout(resolve, 1400))
  await context.close()
}

/** Calls `onLevel` (0–1) about 20 times a second with the microphone's loudness. Returns a stop function. */
export function watchMicrophoneLevel(stream: MediaStream, onLevel: (level: number) => void) {
  const context = new AudioContext()
  const analyser = context.createAnalyser()
  analyser.fftSize = 512
  context.createMediaStreamSource(stream).connect(analyser)
  const samples = new Uint8Array(analyser.fftSize)
  const timer = window.setInterval(() => {
    analyser.getByteTimeDomainData(samples)
    let sum = 0
    for (const sample of samples) sum += ((sample - 128) / 128) ** 2
    onLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4))
  }, 50)
  return () => {
    window.clearInterval(timer)
    void context.close()
  }
}
