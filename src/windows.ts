import { uiBeep } from './audio'

type WindowSpec = { title: string; body: string; x: number; y: number; z: number }

export function mountPopupWindows(
  container: HTMLElement,
  specs: WindowSpec[],
  onInteract?: () => void,
): void {
  let topZ = 40

  for (const spec of specs) {
    const win = document.createElement('div')
    win.className = 'fake-window'
    win.style.left = `${spec.x}px`
    win.style.top = `${spec.y}px`
    win.style.zIndex = String(spec.z)

    win.innerHTML = `
      <div class="fake-window__titlebar" tabindex="-1">
        <span class="fake-window__title">${escapeHtml(spec.title)}</span>
        <button type="button" class="fake-window__close" aria-label="Close window">×</button>
      </div>
      <div class="fake-window__body">${spec.body}</div>
    `

    const titlebar = win.querySelector<HTMLElement>('.fake-window__titlebar')!
    const closeBtn = win.querySelector<HTMLButtonElement>('.fake-window__close')!

    closeBtn.addEventListener('click', () => {
      uiBeep('click')
      onInteract?.()
      win.remove()
    })

    let dragging = false
    let dx = 0
    let dy = 0

    titlebar.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button')) return
      dragging = true
      topZ += 1
      win.style.zIndex = String(topZ)
      uiBeep('tick')
      onInteract?.()
      const rect = win.getBoundingClientRect()
      dx = e.clientX - rect.left
      dy = e.clientY - rect.top
      titlebar.setPointerCapture(e.pointerId)
    })

    titlebar.addEventListener('pointermove', (e) => {
      if (!dragging) return
      const parentRect = container.getBoundingClientRect()
      let nx = e.clientX - parentRect.left - dx
      let ny = e.clientY - parentRect.top - dy
      nx = Math.max(8, Math.min(nx, parentRect.width - win.offsetWidth - 8))
      ny = Math.max(8, Math.min(ny, parentRect.height - win.offsetHeight - 8))
      win.style.left = `${nx}px`
      win.style.top = `${ny}px`
    })

    const endDrag = () => {
      dragging = false
    }
    titlebar.addEventListener('pointerup', endDrag)
    titlebar.addEventListener('pointercancel', endDrag)

    container.appendChild(win)
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return map[ch] ?? ch
  })
}
