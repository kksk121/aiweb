import { HistoryItem } from '../types'
import { normalizeFormInput } from './formDefaults'
import { normalizeUnitProfile } from './unitProfile'

const STORAGE_KEY = 'pixel-hero-history'
const MAX_ITEMS = 20

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.map(item => ({
      ...item,
      formInput: normalizeFormInput(item.formInput),
      unitProfile: normalizeUnitProfile(item.unitProfile, item.formInput, item.hero, item.skills),
    }))
  } catch {
    return []
  }
}

export function saveHistoryItem(item: HistoryItem): HistoryItem[] {
  const list = loadHistory()
  list.unshift({ ...item, formInput: normalizeFormInput(item.formInput) })
  const trimmed = list.slice(0, MAX_ITEMS)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  return trimmed
}

export function deleteHistoryItem(id: string): HistoryItem[] {
  const list = loadHistory().filter(item => item.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  return list
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY)
}
