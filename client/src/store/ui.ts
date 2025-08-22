import { create } from 'zustand'

type Theme = 'light' | 'forest' | 'dark';

type UIState = {
  theme: Theme
  ready: boolean
  initTheme: () => void
  setTheme: (t: Theme) => void
  toggleTheme: () => void
}

function applyTheme(t: Theme) {
  document.documentElement.setAttribute('data-theme', t)
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: 'light',
  ready: false,

  initTheme: () => {
    const saved = (localStorage.getItem('theme') as Theme | null) ?? 'light'
    set({ theme: saved, ready: true })
    applyTheme(saved)
  },

  setTheme: (t: Theme) => {
    localStorage.setItem('theme', t)
    set({ theme: t })
    applyTheme(t)
  },

  toggleTheme: () => {
    const curr = get().theme
    const next: Theme = curr === 'light' ? 'dark' : 'light' // or 'business'
    get().setTheme(next)
  },
}))
