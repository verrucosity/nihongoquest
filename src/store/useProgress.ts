import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CardProgress {
  level: number       // 0–7 (SRS level)
  nextReview: number  // timestamp (ms)
  correct: number
  incorrect: number
  lastSeen: number    // timestamp
}

// SRS intervals in days for each level
const SRS_INTERVALS = [0, 1, 3, 7, 14, 30, 60, 180]

function nextInterval(level: number): number {
  const days = SRS_INTERVALS[Math.min(level, SRS_INTERVALS.length - 1)] ?? 180
  return Date.now() + days * 24 * 60 * 60 * 1000
}

interface ProgressState {
  xp: number
  streak: number
  lastStudyDate: string | null
  cards: Record<string, CardProgress>  // key: "type:id", e.g. "hiragana:a"

  // Actions
  markCorrect: (type: string, id: string) => void
  markIncorrect: (type: string, id: string) => void
  addXP: (amount: number) => void
  checkStreak: () => void
  getCardProgress: (type: string, id: string) => CardProgress
  getDueCards: (type: string) => string[]
  getMasteryCount: (type: string, ids: string[]) => { mastered: number; learned: number; total: number }
  resetProgress: () => void
}

const defaultCard: CardProgress = { level: 0, nextReview: 0, correct: 0, incorrect: 0, lastSeen: 0 }

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      xp: 0,
      streak: 0,
      lastStudyDate: null,
      cards: {},

      getCardProgress: (type, id) => {
        return get().cards[`${type}:${id}`] ?? { ...defaultCard }
      },

      markCorrect: (type, id) => {
        const key = `${type}:${id}`
        const current = get().cards[key] ?? { ...defaultCard }
        const newLevel = Math.min(current.level + 1, 7)
        set(state => ({
          cards: {
            ...state.cards,
            [key]: {
              level: newLevel,
              nextReview: nextInterval(newLevel),
              correct: current.correct + 1,
              incorrect: current.incorrect,
              lastSeen: Date.now(),
            },
          },
          xp: state.xp + (newLevel >= 5 ? 15 : newLevel >= 3 ? 10 : 5),
        }))
      },

      markIncorrect: (type, id) => {
        const key = `${type}:${id}`
        const current = get().cards[key] ?? { ...defaultCard }
        // Drop 1 SRS level but never below 1 — keeps the card in the review queue
        // and schedules it as immediately due so it reappears in the next session
        const newLevel = Math.max(1, current.level - 1)
        set(state => ({
          cards: {
            ...state.cards,
            [key]: {
              level: newLevel,
              nextReview: Date.now(), // due immediately
              correct: current.correct,
              incorrect: current.incorrect + 1,
              lastSeen: Date.now(),
            },
          },
        }))
      },

      addXP: (amount) => set(state => ({ xp: state.xp + amount })),

      checkStreak: () => {
        const today = new Date().toDateString()
        const last = get().lastStudyDate
        const yesterday = new Date(Date.now() - 86400000).toDateString()
        set(state => ({
          streak: last === yesterday ? state.streak + 1 : last === today ? state.streak : 1,
          lastStudyDate: today,
        }))
      },

      getDueCards: (type) => {
        const now = Date.now()
        const cards = get().cards
        return Object.entries(cards)
          .filter(([key, c]) => key.startsWith(`${type}:`) && c.nextReview <= now && c.level > 0)
          .map(([key]) => key.replace(`${type}:`, ''))
      },

      getMasteryCount: (type, ids) => {
        const cards = get().cards
        let mastered = 0
        let learned = 0
        ids.forEach(id => {
          const c = cards[`${type}:${id}`]
          if (c) {
            if (c.level >= 5) mastered++
            else if (c.level >= 1) learned++
          }
        })
        return { mastered, learned, total: ids.length }
      },

      resetProgress: () => set({ xp: 0, streak: 0, lastStudyDate: null, cards: {} }),
    }),
    { name: 'nihongo-quest-progress' }
  )
)

export function getLevel(xp: number): { level: number; title: string; nextXP: number } {
  const thresholds = [0, 100, 250, 500, 1000, 2000, 3500, 5500, 8000, 12000, 18000]
  const titles = ['Beginner', 'Student', 'Learner', 'Apprentice', 'Practitioner', 'Intermediate', 'Advanced', 'Expert', 'Master', 'Sage', 'Grand Master']
  let level = 0
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]) { level = i; break }
  }
  return { level: level + 1, title: titles[level], nextXP: thresholds[level + 1] ?? thresholds[thresholds.length - 1] }
}
