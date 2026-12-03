import type { ProgressSnapshot } from './progressBackup'

export const PURCHASE_KEY = 'proverb-shop-purchases-v1'
export const HINT_USE_KEY = 'proverb-hint-uses-v1'
export function hintUses(snapshot: ProgressSnapshot): string[] {
  try {
    const value: unknown = JSON.parse(snapshot[HINT_USE_KEY] ?? '[]')
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 100))].slice(0, 5000) : []
  } catch { return [] }
}

export type PurchaseReceipt = { id: string; language: string; cost: number; item: string }
export function purchaseReceipts(snapshot: ProgressSnapshot): PurchaseReceipt[] {
  try {
    const value: unknown = JSON.parse(snapshot[PURCHASE_KEY] ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((r): r is PurchaseReceipt => !!r && typeof r === 'object' &&
      typeof r.id === 'string' && r.id.length > 0 && r.id.length <= 100 &&
      ['proverb-progress-v3-my','proverb-progress-v3-en','proverb-progress-v3-both'].includes(r.language) &&
      typeof r.cost === 'number' && Number.isSafeInteger(r.cost) && r.cost > 0 && r.cost <= 1000 &&
      typeof r.item === 'string' && r.item.length <= 100).slice(0, 5000)
  } catch { return [] }
}


// Progress is monotonic: keep the furthest level and highest earned coin balance.
// This deliberately does not add balances, which would duplicate rewards on two devices.
const progressKeys = ['proverb-progress-v3-my', 'proverb-progress-v3-en', 'proverb-progress-v3-both', 'proverb-progress-v1']
function object(value: string | undefined): Record<string, unknown> {
  try { const data: unknown = JSON.parse(value ?? '{}'); return data && typeof data === 'object' && !Array.isArray(data) ? data as Record<string, unknown> : {} } catch { return {} }
}
function number(value: unknown, fallback: number) { return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback }
function stringArray(value: string | undefined): string[] {
  try { const data: unknown = JSON.parse(value ?? '[]'); return Array.isArray(data) ? data.filter((v): v is string => typeof v === 'string') : [] } catch { return [] }
}
export function mergeProgress(cloud: ProgressSnapshot = {}, local: ProgressSnapshot = {}): ProgressSnapshot {
  const merged: ProgressSnapshot = { ...cloud, ...local }
  // Purchase receipts are immutable IDs. Merge them by union so a purchase
  // made on one device cannot be erased by an older, larger coin balance.
  const receipts = [...new Map([...purchaseReceipts(cloud), ...purchaseReceipts(local)].map(r => [r.id, r])).values()]
  const totalSpent = (key: string, items: PurchaseReceipt[]) => items.filter(r => r.language === key).reduce((sum, r) => sum + r.cost, 0)
  if (receipts.length) merged[PURCHASE_KEY] = JSON.stringify(receipts)
  for (const key of progressKeys) {
    if (!(key in cloud) && !(key in local)) continue
    const a = object(cloud[key]), b = object(local[key])
    // Each snapshot stores a net balance. Reconstruct the pre-purchase
    // balance using receipts present in THAT snapshot, not the union.
    const gross = Math.max(
      number(a.coins, 0) + totalSpent(key, purchaseReceipts(cloud)),
      number(b.coins, 0) + totalSpent(key, purchaseReceipts(local)),
    )
    merged[key] = JSON.stringify({
      level: Math.max(1, number(a.level, 1), number(b.level, 1)),
      coins: Math.max(0, gross - totalSpent(key, receipts)),
    })
  }
  const dailyA = object(cloud['proverb-daily-v1']), dailyB = object(local['proverb-daily-v1'])
  const daily: Record<string, number> = {}
  for (const key of new Set([...Object.keys(dailyA), ...Object.keys(dailyB)])) daily[key] = Math.max(number(dailyA[key], 0), number(dailyB[key], 0))
  if (cloud['proverb-daily-v1'] || local['proverb-daily-v1']) merged['proverb-daily-v1'] = JSON.stringify(daily)
  const seen = new Set([...stringArray(cloud['proverb-seen-v2']), ...stringArray(local['proverb-seen-v2'])])
  if (cloud['proverb-seen-v2'] || local['proverb-seen-v2']) merged['proverb-seen-v2'] = JSON.stringify([...seen])
  const missed = new Set([...stringArray(cloud['proverb-missed-v1']), ...stringArray(local['proverb-missed-v1'])])
  if (cloud['proverb-missed-v1'] || local['proverb-missed-v1']) merged['proverb-missed-v1'] = JSON.stringify([...missed])
  // Unlocks are permanent entitlements. Merge sets instead of overwriting a device's purchases.
  for (const key of ['proverb-shop-owned-themes-v1', 'proverb-shop-characters-v1']) {
    if (cloud[key] || local[key]) merged[key] = JSON.stringify([...new Set([...stringArray(cloud[key]), ...stringArray(local[key])])])
  }
  // Hint uses are immutable events, just like purchase receipts. Reconcile the
  // unspent balance using the consumption events present in each snapshot.
  const usesA = hintUses(cloud), usesB = hintUses(local)
  const uses = [...new Set([...usesA, ...usesB])]
  if (uses.length) merged[HINT_USE_KEY] = JSON.stringify(uses)
  if (cloud['proverb-hint-credits-v1'] !== undefined || local['proverb-hint-credits-v1'] !== undefined) {
    const credit = (snapshot: ProgressSnapshot) => {
      const n = Number(snapshot['proverb-hint-credits-v1'] ?? 0)
      return Number.isSafeInteger(n) && n >= 0 ? n : 0
    }
    const available = Math.max(credit(cloud) + usesA.length, credit(local) + usesB.length)
    merged['proverb-hint-credits-v1'] = String(Math.max(0, available - uses.length))
  }
  return merged
}
