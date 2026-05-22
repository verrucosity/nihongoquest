import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ThemeState {
  dark: boolean
  toggle: () => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      dark: window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
      toggle: () => set(s => ({ dark: !s.dark })),
    }),
    { name: 'nihongo-quest-theme' }
  )
)
