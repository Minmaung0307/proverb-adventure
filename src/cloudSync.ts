// The Firebase SDK is loaded in a separate chunk, after the first screen renders.
// The game remains playable as a guest if Firebase is unavailable.
import type { User } from 'firebase/auth'

export type { User }
const settings = [
  import.meta.env.VITE_FIREBASE_API_KEY,
  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  import.meta.env.VITE_FIREBASE_PROJECT_ID,
  import.meta.env.VITE_FIREBASE_APP_ID,
]
export const cloudConfigured = settings.every(Boolean)
type Runtime = typeof import('./cloudSyncRuntime')
let runtimePromise: Promise<Runtime> | undefined
function runtime(): Promise<Runtime> {
  return runtimePromise ??= import('./cloudSyncRuntime').catch(error => {
    runtimePromise = undefined // A transient network error must not poison future retries.
    throw error
  })
}

export function watchAccount(callback: (user: User | null) => void): () => void {
  if (!cloudConfigured) { callback(null); return () => {} }
  let cancelled = false
  let unsubscribe: (() => void) | undefined
  let connecting = false
  const connect = () => {
    if (cancelled || connecting || unsubscribe) return
    connecting = true
    void runtime().then(mod => {
      if (cancelled) return
      unsubscribe = mod.watchAccount(callback)
    }).catch(() => {
      // A failed SDK download is not a sign-out. Keep the active local profile.
      // Retry when connectivity returns, without switching to guest storage.
    }).finally(() => { connecting = false })
  }
  const onOnline = () => connect()
  window.addEventListener('online', onOnline)
  const retryTimer = window.setTimeout(connect, 100)
  return () => {
    cancelled = true
    window.clearTimeout(retryTimer)
    window.removeEventListener('online', onOnline)
    unsubscribe?.()
  }
}

export async function googleLogin() { return (await runtime()).googleLogin() }
export async function googleLogout() { return (await runtime()).googleLogout() }
export async function switchAccountStorage(user: User | null) { return (await runtime()).switchAccountStorage(user) }
export async function saveCloudProgress(user: User) { return (await runtime()).saveCloudProgress(user) }
export async function importGuestProgress(user: User) { return (await runtime()).importGuestProgress(user) }
