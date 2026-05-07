const STORAGE_KEY = 'retro_clip_pool_consent_analytics'

declare global {
  interface Window {
    dataLayer?: unknown[]
    fbq?: (...args: unknown[]) => void
  }
}

export type ConsentValue = 'accepted' | 'declined' | null

export function getConsent(): ConsentValue {
  const v = localStorage.getItem(STORAGE_KEY)
  if (v === 'accepted' || v === 'declined') return v
  return null
}

export function setConsent(value: 'accepted' | 'declined'): void {
  localStorage.setItem(STORAGE_KEY, value)
}

function injectGoogle(measurementId: string): void {
  const gtagSrc = document.createElement('script')
  gtagSrc.async = true
  gtagSrc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(gtagSrc)

  const inline = document.createElement('script')
  inline.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', ${JSON.stringify(measurementId)});
  `
  document.head.appendChild(inline)
}

function injectMetaPixel(pixelId: string): void {
  const base = document.createElement('script')
  base.textContent = `
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
    (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', ${JSON.stringify(pixelId)});
    fbq('track','PageView');
  `
  document.head.appendChild(base)

  const noscript = document.createElement('noscript')
  noscript.innerHTML = `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${encodeURIComponent(
    pixelId,
  )}&ev=PageView&noscript=1" alt="" />`
  document.body.appendChild(noscript)
}

export function activateAnalyticsIfConsented(): void {
  if (getConsent() !== 'accepted') return
  const ga = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim()
  const meta = import.meta.env.VITE_META_PIXEL_ID?.trim()
  if (ga) injectGoogle(ga)
  if (meta) injectMetaPixel(meta)
}

export function mountConsentBanner(container: HTMLElement): void {
  if (getConsent() !== null) {
    activateAnalyticsIfConsented()
    return
  }

  const bar = document.createElement('div')
  bar.className = 'consent-banner'
  bar.setAttribute('role', 'dialog')
  bar.setAttribute('aria-label', 'Analytics consent')
  bar.innerHTML = `
    <div class="consent-banner__inner">
      <p class="consent-banner__text">
        We use optional analytics (Google / Meta) to understand traffic from ads.
        No ads scripts load until you choose.
      </p>
      <div class="consent-banner__actions">
        <button type="button" class="win-btn" data-consent="decline">Decline</button>
        <button type="button" class="win-btn win-btn--primary" data-consent="accept">Accept analytics</button>
      </div>
    </div>
  `

  bar.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('[data-consent]')
    if (!t) return
    const v = t.getAttribute('data-consent')
    if (v === 'accept') {
      setConsent('accepted')
      activateAnalyticsIfConsented()
    } else if (v === 'decline') {
      setConsent('declined')
    }
    bar.remove()
  })

  container.appendChild(bar)
}
