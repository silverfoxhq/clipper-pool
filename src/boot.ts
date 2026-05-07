export function runBootSequence(
  overlay: HTMLElement,
  fill: HTMLElement,
  label: HTMLElement,
): Promise<void> {
  return new Promise((resolve) => {
    const steps = [
      'Initializing desktop manager…',
      'Loading clip vault modules…',
      'Negotiating with digital rodents…',
      'Applying cinematic grain…',
      'Almost faux-loading…',
    ]

    let i = 0
    let progress = 0

    const tick = () => {
      progress += 6 + Math.random() * 12
      if (progress > 100) progress = 100
      fill.style.width = `${progress}%`
      label.textContent = steps[Math.min(i, steps.length - 1)] ?? ''

      if (progress >= 100) {
        window.setTimeout(() => {
          overlay.classList.add('boot-overlay--hide')
          window.setTimeout(() => {
            overlay.style.display = 'none'
            resolve()
          }, 520)
        }, 320)
        return
      }

      i += 1
      window.setTimeout(tick, 220 + Math.random() * 280)
    }

    window.requestAnimationFrame(() => tick())
  })
}
