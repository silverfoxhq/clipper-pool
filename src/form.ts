import { uiBeep } from './audio'

export type WaitlistPayload = {
  email: string
  emailConfirm: string
  handles: string
  referralSource: string
  notes: string
  companyWebsite: string
}

function normalizeEndpoint(raw: string | undefined): string | null {
  const t = raw?.trim()
  if (!t || t === 'undefined') return null
  return t
}

export function initWaitlistForm(form: HTMLFormElement): void {
  const statusEl = form.querySelector<HTMLElement>('[data-form-status]')
  const endpoint = normalizeEndpoint(import.meta.env.VITE_SUBMIT_ENDPOINT)

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault()
    statusEl?.replaceChildren()

    const fd = new FormData(form)
    const payload: WaitlistPayload = {
      email: String(fd.get('email') ?? '').trim(),
      emailConfirm: String(fd.get('emailConfirm') ?? '').trim(),
      handles: String(fd.get('handles') ?? '').trim(),
      referralSource: String(fd.get('referralSource') ?? '').trim(),
      notes: String(fd.get('notes') ?? '').trim(),
      companyWebsite: String(fd.get('companyWebsite') ?? '').trim(),
    }

    if (payload.companyWebsite) {
      uiBeep('tick')
      showStatus(statusEl, 'Received.', false)
      form.reset()
      return
    }

    if (!payload.email || !payload.emailConfirm) {
      uiBeep('error')
      showStatus(statusEl, 'Email fields are required.', true)
      return
    }

    if (payload.email !== payload.emailConfirm) {
      uiBeep('error')
      showStatus(statusEl, 'Emails must match.', true)
      return
    }

    if (!endpoint) {
      uiBeep('error')
      showStatus(
        statusEl,
        'Submission endpoint is not configured yet (set VITE_SUBMIT_ENDPOINT). Your answers were not sent.',
        true,
      )
      return
    }

    uiBeep('click')

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...payload,
          submittedAt: new Date().toISOString(),
          source: 'clip-pool-landing',
        }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || `HTTP ${res.status}`)
      }

      uiBeep('open')
      showStatus(
        statusEl,
        "Transmission received. You're on the list — we'll email you when there's movement.",
        false,
      )
      form.reset()
    } catch (err) {
      uiBeep('error')
      const msg =
        err instanceof Error ? err.message : 'Unknown error'
      showStatus(
        statusEl,
        `Could not reach the inbox server. (${msg}) Try again later or email us directly.`,
        true,
      )
    }
  })

  form.querySelectorAll('input, textarea, button').forEach((el) => {
    el.addEventListener(
      'pointerdown',
      () => {
        uiBeep('tick')
      },
      { passive: true },
    )
  })
}

function showStatus(
  host: HTMLElement | null | undefined,
  message: string,
  isError: boolean,
): void {
  if (!host) return
  host.replaceChildren()
  const p = document.createElement('p')
  p.className = `form-status${isError ? ' form-status--error' : ''}`
  p.textContent = message
  host.appendChild(p)
}
