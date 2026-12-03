import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)

// Offer updates without interrupting a level, a reward purchase, or cloud sync.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(registration => {
      let banner: HTMLDivElement | null = null
      const offerUpdate = () => {
        if (!registration.waiting || !navigator.serviceWorker.controller || banner) return
        banner = document.createElement('div')
        banner.setAttribute('role', 'status')
        banner.style.cssText = 'position:fixed;bottom:max(16px,env(safe-area-inset-bottom));left:16px;right:16px;z-index:99999;background:#155b4c;color:white;padding:14px;border-radius:16px;box-shadow:0 8px 30px #0004;display:flex;align-items:center;justify-content:space-between;gap:12px;font:600 14px system-ui;'
        const message = document.createElement('span')
        message.textContent = '✨ Game update အသစ်ရပါပြီ။ ကစားပြီးမှ Update လုပ်နိုင်ပါတယ်။'
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = 'Update'
        button.style.cssText = 'background:#f4c85c;color:#173b30;border:0;border-radius:10px;padding:10px 15px;font:700 14px system-ui;cursor:pointer;'
        button.addEventListener('click', () => {
          // User decides when to restart; never reload in the middle of play.
          registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
          button.disabled = true
          button.textContent = 'Updating…'
        })
        banner.append(message, button)
        document.body.append(banner)
      }
      if (registration.waiting) offerUpdate()
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') offerUpdate()
        })
      })
      let activated = false
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (activated) return
        activated = true
        // This only fires after the user presses Update (or a first-time takeover).
        if (banner) window.location.reload()
      })
      const check = () => { if (document.visibilityState === 'visible' && navigator.onLine) void registration.update().catch(() => {}) }
      document.addEventListener('visibilitychange', check)
      window.addEventListener('online', check)
      window.setInterval(check, 30 * 60 * 1000)
      check()
    }).catch((error: unknown) => console.warn('Offline mode could not be enabled:', error))
  })
}
