import { useSyncExternalStore } from 'react'

type ContrastMode = 'standard' | 'high'

const storageKey = 'poisave_contrast'
const listeners = new Set<() => void>()
let preference: ContrastMode | null = null
let mode: ContrastMode = 'standard'
let media: MediaQueryList | undefined

function readPreference(): ContrastMode | null {
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (stored === 'high' || stored === 'standard') return stored
  } catch {
    // The preference remains available for the current page if storage is blocked.
  }
  return null
}

function applyContrast() {
  const next = preference ?? (media?.matches ? 'high' : 'standard')
  document.documentElement.dataset.contrast = next
  if (next === mode) return
  mode = next
  listeners.forEach(listener => listener())
}

export function initializeContrast() {
  preference = readPreference()
  media = window.matchMedia('(prefers-contrast: more), (forced-colors: active)')
  media.addEventListener('change', applyContrast)
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return
    preference = readPreference()
    applyContrast()
  })
  applyContrast()
}

export function toggleContrast() {
  preference = mode === 'high' ? 'standard' : 'high'
  try {
    window.localStorage.setItem(storageKey, preference)
  } catch {
    // Applying the mode does not require persistent storage.
  }
  applyContrast()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useContrastMode() {
  return useSyncExternalStore<ContrastMode | null>(subscribe, () => mode, () => null)
}
