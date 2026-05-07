import './style.css'
import { bindSoundUnlock, getMuted, setMuted, uiBeep } from './audio'
import { activateAnalyticsIfConsented, mountConsentBanner } from './consent'
import { runBootSequence } from './boot'
import { initMatrix } from './matrix'
import { mountPopupWindows } from './windows'
import { initWaitlistForm } from './form'

const root = document.querySelector<HTMLDivElement>('#app')
if (!root) throw new Error('#app missing')

root.innerHTML = `
  <div class="matrix-layer" aria-hidden="true">
    <canvas id="matrix-canvas"></canvas>
    <div class="crt-overlay"></div>
  </div>

  <div class="boot-overlay" id="boot-overlay">
    <div class="boot-window">
      <div class="boot-window__title">Clip Pool Desktop — Setup</div>
      <div class="boot-window__body">
        <p class="boot-lines">Please wait while your retro computer pretends to work.</p>
        <div class="progress-shell" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <div class="progress-fill" id="boot-progress"></div>
        </div>
        <p class="boot-status" id="boot-status"></p>
      </div>
    </div>
  </div>

  <a class="skip-link" href="#waitlist-form">Skip to waitlist form</a>

  <div class="desktop" id="desktop">
    <header class="hero-panel">
      <p class="hero-badge">Private Discord · Trailer lab · HD refs</p>
      <h1 class="hero-title">Briefly Obsessed — Clip Pool Access</h1>
      <p class="hero-lede">
        Free waitlist for editors who want early drops and organized pulls around bigger theatrical campaigns.
        Manual approval — no storefront on this page.
      </p>
      <div class="hero-actions">
        <button type="button" class="win-btn win-btn--primary" id="btn-more-windows">
          More floating lore
        </button>
        <button type="button" class="win-btn" id="btn-toggle-sound" aria-pressed="false">
          Sound: ON
        </button>
      </div>
    </header>

    <section class="main-window" aria-labelledby="waitlist-heading">
      <div class="main-window__titlebar">
        <span class="main-window__title">WAITLIST.EXE</span>
        <span class="main-window__dots">● ● ●</span>
      </div>
      <div class="main-window__body">
        <h2 id="waitlist-heading">Submit for manual review</h2>
        <p class="panel-copy">
          Standard path: join the waitlist with email.
          Fast-track (optional): paste your edit account handles so we can skim your work sooner.
        </p>

        <form id="waitlist-form" class="waitlist-form" novalidate>
          <div class="hp-field" aria-hidden="true">
            <label for="companyWebsite">Company website</label>
            <input id="companyWebsite" name="companyWebsite" type="text" tabindex="-1" autocomplete="off" />
          </div>

          <div class="field-grid">
            <label class="field">
              <span class="field__label">Email</span>
              <input name="email" type="email" autocomplete="email" required />
            </label>
            <label class="field">
              <span class="field__label">Confirm email</span>
              <input name="emailConfirm" type="email" autocomplete="email" required />
            </label>
          </div>

          <label class="field">
            <span class="field__label">Portfolio handles (optional)</span>
            <textarea
              name="handles"
              rows="3"
              placeholder="@handles or profile URLs, one per line"
            ></textarea>
          </label>

          <div class="field-grid">
            <label class="field">
              <span class="field__label">How did you find us?</span>
              <input name="referralSource" type="text" autocomplete="off" />
            </label>
            <label class="field">
              <span class="field__label">Notes (optional)</span>
              <input name="notes" type="text" autocomplete="off" />
            </label>
          </div>

          <div class="form-actions">
            <button type="submit" class="win-btn win-btn--primary">Send to inbox</button>
          </div>
          <div data-form-status class="form-status-host"></div>
        </form>
      </div>
    </section>

    <footer class="legal-footer">
      <p>
        <strong>Disclaimer:</strong> This site and Discord are independent fan/editor communities.
        Not affiliated with studios, distributors, or rights holders. You are responsible for how you use references,
        footage, and third‑party IP. Participation does not grant any commercial license.
      </p>
      <p class="legal-meta">
        © ${new Date().getFullYear()} Briefly Obsessed · Hosted statically · Endpoint configurable via env.
      </p>
    </footer>
  </div>

  <div id="consent-root"></div>
`

const desktop = document.getElementById('desktop')!
const canvas = document.getElementById('matrix-canvas') as HTMLCanvasElement | null
const bootOverlay = document.getElementById('boot-overlay')!
const bootProgress = document.getElementById('boot-progress') as HTMLElement
const bootStatus = document.getElementById('boot-status') as HTMLElement

let stopMatrix = () => {}
if (canvas) stopMatrix = initMatrix(canvas)

bindSoundUnlock(root)

function refreshSoundButton(btn: HTMLButtonElement): void {
  const muted = getMuted()
  btn.textContent = muted ? 'Sound: OFF' : 'Sound: ON'
  btn.setAttribute('aria-pressed', muted ? 'true' : 'false')
}

const soundBtn = document.getElementById('btn-toggle-sound') as HTMLButtonElement
refreshSoundButton(soundBtn)
soundBtn.addEventListener('click', () => {
  setMuted(!getMuted())
  refreshSoundButton(soundBtn)
  uiBeep('click')
})

function spawnDecorativeWindows(): void {
  mountPopupWindows(
    desktop,
    [
      {
        title: 'readme.txt',
        body: '<p>Think beige towers, CD-ROM optimism, and a gecko who knows too much.</p>',
        x: 40,
        y: 110,
        z: 41,
      },
      {
        title: 'tip_of_the_day',
        body: '<p>If your timeline looks haunted, add markers until it behaves.</p>',
        x: 260,
        y: 72,
        z: 42,
      },
    ],
    () => uiBeep('tick'),
  )
}

document.getElementById('btn-more-windows')!.addEventListener('click', () => {
  uiBeep('open')
  mountPopupWindows(
    desktop,
    [
      {
        title: `memo_${(Math.random() * 999) | 0}.log`,
        body: '<p>Premium trailers arrive out of order — that’s a feature.</p>',
        x: 120 + Math.random() * 80,
        y: 160 + Math.random() * 60,
        z: 50,
      },
    ],
    () => uiBeep('tick'),
  )
})

spawnDecorativeWindows()

initWaitlistForm(document.getElementById('waitlist-form') as HTMLFormElement)

mountConsentBanner(document.getElementById('consent-root') as HTMLElement)
activateAnalyticsIfConsented()

runBootSequence(bootOverlay, bootProgress, bootStatus).catch(() => {
  bootOverlay.style.display = 'none'
})

window.addEventListener('pagehide', stopMatrix, { once: true })
