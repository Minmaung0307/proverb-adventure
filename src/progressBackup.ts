export const KEYS = [
  'proverb-progress-v3-my', 'proverb-progress-v3-en', 'proverb-progress-v3-both',
  'proverb-progress-v1', 'proverb-language', 'proverb-daily-v1',
  'proverb-missed-v1', 'proverb-seen-v2', 'proverb-character', 'proverb-sound',
  'proverb-shop-theme-v1', 'proverb-shop-owned-themes-v1',
  'proverb-shop-characters-v1', 'proverb-hint-credits-v1',
  'proverb-shop-purchases-v1', 'proverb-hint-uses-v1',
] as const

type Backup = { app: 'proverb-adventure'; version: 1; exportedAt: string; data: Record<string, string> }

export function exportProgress() {
  const data: Record<string, string> = {}
  for (const key of KEYS) {
    const value = localStorage.getItem(key)
    if (value !== null) data[key] = value
  }
  const backup: Backup = { app: 'proverb-adventure', version: 1, exportedAt: new Date().toISOString(), data }
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `proverb-adventure-progress-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function parseProgressBackup(contents: string): Backup {
  const parsed: unknown = JSON.parse(contents)
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup file')
  const value = parsed as Partial<Backup>
  if (value.app !== 'proverb-adventure' || value.version !== 1 || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) {
    throw new Error('This is not a supported Proverb Adventure backup')
  }
  for (const [key, item] of Object.entries(value.data)) {
    if (!KEYS.includes(key as typeof KEYS[number]) || typeof item !== 'string' || item.length > 2_000_000) {
      throw new Error('Backup contains unsupported data')
    }
    if (key.startsWith('proverb-progress-')) {
      const progress: unknown = JSON.parse(item)
      if (!progress || typeof progress !== 'object') throw new Error('Invalid level data')
      const p = progress as Record<string, unknown>
      if (typeof p.level !== 'number' || !Number.isSafeInteger(p.level) || (p.level as number) < 1 || (p.level as number) > 10000 || typeof p.coins !== 'number' || !Number.isFinite(p.coins) || (p.coins as number) < 0) throw new Error('Invalid level or coins')
    }
    if (['proverb-daily-v1', 'proverb-missed-v1', 'proverb-seen-v2'].includes(key)) JSON.parse(item)
    if (['proverb-shop-owned-themes-v1', 'proverb-shop-characters-v1'].includes(key)) {
      const entries: unknown = JSON.parse(item)
      if (!Array.isArray(entries) || entries.length > 100 || !entries.every(v => typeof v === 'string' && v.length <= 80)) throw new Error('Invalid shop unlock data')
    }
    if (key === 'proverb-shop-purchases-v1') {
      const receipts: unknown = JSON.parse(item)
      if (!Array.isArray(receipts) || receipts.length > 5000 || !receipts.every(r =>
        r && typeof r === 'object' && typeof r.id === 'string' && r.id.length <= 100 &&
        ['proverb-progress-v3-my','proverb-progress-v3-en','proverb-progress-v3-both'].includes(r.language) &&
        Number.isSafeInteger(r.cost) && r.cost > 0 && r.cost <= 1000 &&
        typeof r.item === 'string' && r.item.length <= 100)) throw new Error('Invalid purchase history')
    }
    if (key === 'proverb-hint-uses-v1') {
      const uses: unknown = JSON.parse(item)
      if (!Array.isArray(uses) || uses.length > 5000 || !uses.every(id => typeof id === 'string' && id.length > 0 && id.length <= 100)) throw new Error('Invalid hint usage history')
    }
    if (key === 'proverb-shop-theme-v1'  && !['classic', 'forest', 'night'].includes(item)) throw new Error('Invalid shop theme')
    if (key === 'proverb-hint-credits-v1' && (!Number.isSafeInteger(Number(item)) || Number(item) < 0 || Number(item) > 100000)) throw new Error('Invalid hint credits')
  }
  return value as Backup
}

export function restoreProgress(backup: Backup) {
  for (const key of KEYS) localStorage.removeItem(key)
  for (const [key, value] of Object.entries(backup.data)) localStorage.setItem(key, value)
  window.location.reload()
}

export type ProgressSnapshot = Record<string, string>
export function captureProgress(): ProgressSnapshot {
  const snapshot: ProgressSnapshot = {}
  for (const key of KEYS) { const value = localStorage.getItem(key); if (value !== null) snapshot[key] = value }
  return snapshot
}
export function applyProgress(snapshot: ProgressSnapshot) {
  for (const key of KEYS) localStorage.removeItem(key)
  for (const key of KEYS) if (typeof snapshot[key] === 'string') localStorage.setItem(key, snapshot[key])
}
