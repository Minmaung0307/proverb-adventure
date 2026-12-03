import { initializeApp, getApps } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, type User } from 'firebase/auth'
import { getFirestore, doc, getDoc, runTransaction } from 'firebase/firestore'
import { captureProgress, applyProgress, type ProgressSnapshot } from './progressBackup'
import { mergeProgress } from './progressMerge'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
export const cloudConfigured = Object.values(config).every(Boolean)
const app = cloudConfigured ? (getApps()[0] ?? initializeApp(config)) : null
const auth = app ? getAuth(app) : null
const db = app ? getFirestore(app) : null
const provider = new GoogleAuthProvider()
const ACTIVE_KEY = 'proverb-cloud-active-uid'
const GUEST_KEY = 'proverb-cloud-guest-snapshot'
const USER_CACHE_PREFIX = 'proverb-cloud-user-'
let saveQueue: Promise<void> = Promise.resolve()

export function watchAccount(callback: (user: User | null) => void) {
  if (!auth) { callback(null); return () => {} }
  return onAuthStateChanged(auth, callback)
}
export async function googleLogin() {
  if (!auth) throw new Error('Firebase settings are missing. Check .env.local.')
  try { await signInWithPopup(auth, provider) }
  catch (error) {
    const code = (error as {code?: string}).code
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') await signInWithRedirect(auth, provider)
    else throw error
  }
}
export async function googleLogout() {
  if (!auth) return
  await saveQueue
  await signOut(auth)
}
export async function switchAccountStorage(user: User | null): Promise<boolean> {
  const previous = localStorage.getItem(ACTIVE_KEY)
  const next = user?.uid ?? null
  if (previous === next) {
    if (!next || !db) return false
    // On a new visit, automatically pick up progress earned on another device.
    // An offline return visit must never block a child from opening the game.
    let remote
    try { remote = await getDoc(doc(db, 'players', next)) }
    catch { return false } // Keep the last locally saved progress until online again.
    if (!remote.exists()) return false
    const current = captureProgress()
    const merged = mergeProgress(remote.data().progress as ProgressSnapshot, current)
    if (JSON.stringify(current) !== JSON.stringify(merged)) {
      applyProgress(merged)
      localStorage.setItem(USER_CACHE_PREFIX + next, JSON.stringify(merged))
      return true
    }
    return false
  }
  if (previous) localStorage.setItem(USER_CACHE_PREFIX + previous, JSON.stringify(captureProgress()))
  else localStorage.setItem(GUEST_KEY, JSON.stringify(captureProgress()))
  if (next) {
    if (!db) throw new Error('Firestore is not configured')
    // Prefer cloud data, but allow previously signed-in users to play offline.
    let remote
    try { remote = await getDoc(doc(db, 'players', next)) }
    catch {
      const cachedOffline = localStorage.getItem(USER_CACHE_PREFIX + next)
      if (!cachedOffline) throw new Error('Connect to the internet once to load this Google account.')
      applyProgress(JSON.parse(cachedOffline) as ProgressSnapshot)
      localStorage.setItem(ACTIVE_KEY, next)
      return true
    }
    const cached = localStorage.getItem(USER_CACHE_PREFIX + next)
    // Include current browser progress so a newer guest/offline level cannot be lost.
    const local = mergeProgress(cached ? JSON.parse(cached) as ProgressSnapshot : {}, captureProgress())
    const cloud = remote.exists() ? remote.data().progress as ProgressSnapshot : {}
    const guest = !remote.exists() && !cached ? JSON.parse(localStorage.getItem(GUEST_KEY) || '{}') as ProgressSnapshot : {}
    const snapshot = mergeProgress(mergeProgress(cloud, local), guest)
    applyProgress(snapshot)
    localStorage.setItem(USER_CACHE_PREFIX + next, JSON.stringify(snapshot))
    localStorage.setItem(ACTIVE_KEY, next)
  } else {
    const guest = localStorage.getItem(GUEST_KEY)
    applyProgress(mergeProgress(guest ? JSON.parse(guest) as ProgressSnapshot : {}, captureProgress()))
    localStorage.removeItem(ACTIVE_KEY)
  }
  return true
}

// Merge on the server in a transaction. Progress never requires a child to resolve conflicts.
export function saveCloudProgress(user: User): Promise<void> {
  if (!db || localStorage.getItem(ACTIVE_KEY) !== user.uid) return Promise.resolve()
  const uid = user.uid
  const progress = captureProgress()
  const operation = async () => {
    const ref = doc(db!, 'players', uid)
    let merged = progress
    await runTransaction(db!, async transaction => {
      const remote = await transaction.get(ref)
      const remoteData = remote.exists() ? remote.data() : null
      merged = mergeProgress(remoteData?.progress as ProgressSnapshot | undefined ?? {}, progress)
      // No write is needed if cloud already includes all local achievements.
      if (remoteData && JSON.stringify(remoteData.progress) === JSON.stringify(merged)) return
      transaction.set(ref, {
        progress: merged,
        revision: Number(remoteData?.revision ?? 0) + 1,
        updatedAt: new Date().toISOString(),
      })
    })
    localStorage.setItem(USER_CACHE_PREFIX + uid, JSON.stringify(merged))
    // Do not overwrite live local state with a snapshot taken before the player answered.
    // Merge the latest local state with the result, then update the UI on next navigation.
    const current = captureProgress()
    const latest = mergeProgress(merged, current)
    // The running React state remains authoritative until the next navigation/reload.
    // Avoid replacing localStorage underneath active gameplay.
    localStorage.setItem(USER_CACHE_PREFIX + uid, JSON.stringify(latest))
  }
  const result = saveQueue.then(operation)
  saveQueue = result.catch(() => {})
  return result
}

// Optional migration for someone who previously played as a guest on this device.
export async function importGuestProgress(user: User) {
  if (!db || localStorage.getItem(ACTIVE_KEY) !== user.uid) throw new Error('Sign in first')
  const raw = localStorage.getItem(GUEST_KEY)
  if (!raw) throw new Error('No guest progress found on this browser')
  applyProgress(mergeProgress(captureProgress(), JSON.parse(raw) as ProgressSnapshot))
  await saveCloudProgress(user)
  window.dispatchEvent(new Event('proverb-cloud-hydrated'))
}
export type { User }
