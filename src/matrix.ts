export function initMatrix(canvas: HTMLCanvasElement): () => void {
  const ctxOrNull = canvas.getContext('2d')
  if (!ctxOrNull) return () => {}
  const ctx = ctxOrNull

  let cancelled = false
  let raf = 0
  let cols = 0
  let drops: number[] = []

  const glyphs = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ABCDEF'

  function resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const fontSize = 13
    cols = Math.ceil(w / fontSize)
    drops = Array.from({ length: cols }, () => Math.random() * -40)
    ctx.font = `${fontSize}px ui-monospace, monospace`
  }

  resize()
  const onResize = () => resize()
  window.addEventListener('resize', onResize)

  let glitchUntil = 0

  function draw(now: number): void {
    if (cancelled) return
    const w = canvas.width / (window.devicePixelRatio || 1)
    const h = canvas.height / (window.devicePixelRatio || 1)

    ctx.fillStyle = 'rgba(220, 216, 206, 0.09)'
    ctx.fillRect(0, 0, w, h)

    const fontSize = 13
    for (let i = 0; i < cols; i++) {
      const char = glyphs[(Math.random() * glyphs.length) | 0]
      const x = i * fontSize
      const y = drops[i] * fontSize

      const moss = '#1f5c4a'
      const slime = '#6abf69'
      ctx.fillStyle = Math.random() > 0.94 ? slime : moss
      ctx.globalAlpha = 0.28 + Math.random() * 0.35
      ctx.fillText(char, x, y)
      ctx.globalAlpha = 1

      if (y > h && Math.random() > 0.975) drops[i] = 0
      drops[i] += 0.55 + Math.random() * 0.35
    }

    if (now < glitchUntil) {
      const gx = Math.random() * (w - 120)
      const gy = Math.random() * (h - 80)
      const gw = 60 + Math.random() * 140
      const gh = 20 + Math.random() * 70
      ctx.fillStyle = 'rgba(30, 90, 60, 0.22)'
      ctx.fillRect(gx, gy, gw, gh)
      ctx.strokeStyle = 'rgba(80, 200, 120, 0.35)'
      ctx.strokeRect(gx, gy, gw, gh)
      if (Math.random() > 0.85) {
        ctx.fillStyle = 'rgba(255,255,255,0.04)'
        ctx.fillRect(gx + Math.random() * gw * 0.5, gy, gw * 0.35, 2)
      }
    }

    if (Math.random() > 0.993) glitchUntil = now + 220 + Math.random() * 420

    raf = requestAnimationFrame(draw)
  }

  raf = requestAnimationFrame(draw)

  return () => {
    cancelled = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', onResize)
  }
}
