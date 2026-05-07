const STORAGE_KEY = 'retro_clip_pool_muted'

let ctx: AudioContext | null = null

export function getMuted(): boolean {
  return localStorage.getItem(STORAGE_KEY) === '1'
}

export function setMuted(muted: boolean): void {
  localStorage.setItem(STORAGE_KEY, muted ? '1' : '0')
}

export async function unlockAudio(): Promise<void> {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') await ctx.resume()
}

export function uiBeep(kind: 'click' | 'open' | 'error' | 'tick'): void {
  if (getMuted() || !ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const now = ctx.currentTime
  osc.type = 'square'
  const freq =
    kind === 'click' ? 740 : kind === 'open' ? 520 : kind === 'error' ? 180 : 440
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.06, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.07)
}

export function bindSoundUnlock(root: HTMLElement): void {
  const once = async () => {
    root.removeEventListener('pointerdown', once)
    await unlockAudio()
    uiBeep('open')
  }
  root.addEventListener('pointerdown', once, { passive: true })
}
