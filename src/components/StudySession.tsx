import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, RotateCcw, Volume2, Zap } from 'lucide-react'
import { useProgress } from '../store/useProgress'

export interface StudyItem {
  id: string
  type: string
  front: string
  back: string
  detail?: string
  speakText?: string
}

interface StudySessionProps {
  items: StudyItem[]
  allItems: StudyItem[]
  mode: 'flashcard' | 'quiz'
  title: string
  onClose: () => void
  onComplete?: (results: { correct: number; total: number }) => void
}

const QUIZ_OPTIONS = 4

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export function StudySession({ items, allItems, mode, title, onClose, onComplete }: StudySessionProps) {
  const [queue] = useState(() => shuffle(items))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [incorrect, setIncorrect] = useState(0)
  const [done, setDone] = useState(false)
  const { markCorrect, markIncorrect, checkStreak } = useProgress()

  const current = queue[index]

  const buildOptions = useCallback((item: StudyItem) => {
    const wrong = allItems.filter(i => i.id !== item.id)
    const picks = shuffle(wrong).slice(0, QUIZ_OPTIONS - 1).map(i => i.back)
    return shuffle([item.back, ...picks])
  }, [allItems])

  const [optionsMap] = useState<Record<number, string[]>>(() => {
    const map: Record<number, string[]> = {}
    queue.forEach((item, i) => { map[i] = buildOptions(item) })
    return map
  })

  function speak(text: string) {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ja-JP'
    u.rate = 0.85
    speechSynthesis.speak(u)
  }

  function handleFlashcardResult(wasCorrect: boolean) {
    if (wasCorrect) { markCorrect(current.type, current.id); setCorrect(c => c + 1) }
    else { markIncorrect(current.type, current.id); setIncorrect(c => c + 1) }
    advance()
  }

  function handleQuizSelect(option: string) {
    if (selected) return
    setSelected(option)
    const wasCorrect = option === current.back
    if (wasCorrect) { markCorrect(current.type, current.id); setCorrect(c => c + 1) }
    else { markIncorrect(current.type, current.id); setIncorrect(c => c + 1) }
    setTimeout(() => advance(), 900)
  }

  function advance() {
    setFlipped(false)
    setSelected(null)
    if (index + 1 >= queue.length) {
      checkStreak()
      setDone(true)
    } else {
      setIndex(i => i + 1)
    }
  }

  const progress = (index / queue.length) * 100

  /* ── Completion screen ── */
  if (done) {
    const total = queue.length
    const pct = Math.round((correct / total) * 100)
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-[#1B1928] rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center"
        >
          <div className="text-6xl mb-4">{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}</div>
          <h2 className="text-2xl font-bold mb-1 dark:text-zinc-100">Session complete!</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6">{title}</p>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-matcha-400/15 rounded-2xl p-4">
              <div className="text-3xl font-bold text-matcha-600">{correct}</div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400">Correct</div>
            </div>
            <div className="bg-sakura-100 dark:bg-[#3A1F2A] rounded-2xl p-4">
              <div className="text-3xl font-bold text-sakura-600 dark:text-sakura-400">{incorrect}</div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400">Incorrect</div>
            </div>
          </div>
          <div className="mb-6">
            <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400 mb-1.5">
              <span>Accuracy</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">{pct}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 btn-secondary">Done</button>
            <button
              onClick={() => { setIndex(0); setCorrect(0); setIncorrect(0); setDone(false); setFlipped(false); setSelected(null) }}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <RotateCcw size={16} />Again
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  if (!current) return null
  const currentOptions = optionsMap[index] ?? []

  /* ── Study screen ── */
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F4F2FA] dark:bg-[#0E0C1A]">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-4 bg-white dark:bg-[#1B1928] border-b border-zinc-100 dark:border-[#2D2A3E]">
        <button onClick={onClose} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-[#231F35] transition-colors">
          <X size={20} className="text-zinc-500 dark:text-zinc-400" />
        </button>
        <div className="flex-1">
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium uppercase tracking-wider">{title}</p>
          <div className="mt-1.5 progress-bar">
            <motion.div className="progress-bar-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>
        <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{index + 1} / {queue.length}</span>
      </div>

      {/* Score chips */}
      <div className="flex gap-3 px-4 pt-4 pb-2">
        <div className="flex items-center gap-1.5 bg-matcha-400/15 text-matcha-600 dark:text-matcha-400 px-3 py-1 rounded-full text-sm font-semibold">
          <Check size={14} />{correct}
        </div>
        <div className="flex items-center gap-1.5 bg-sakura-100 dark:bg-[#3A1F2A] text-sakura-600 dark:text-sakura-400 px-3 py-1 rounded-full text-sm font-semibold">
          <X size={14} />{incorrect}
        </div>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 gap-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-md"
          >
            {mode === 'flashcard' ? (
              <FlashcardMode item={current} flipped={flipped} onFlip={() => setFlipped(true)}
                onSpeak={() => current.speakText && speak(current.speakText)}
                onCorrect={() => handleFlashcardResult(true)}
                onIncorrect={() => handleFlashcardResult(false)} />
            ) : (
              <QuizMode item={current} options={currentOptions} selected={selected} onSelect={handleQuizSelect} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ── Flashcard sub-component ─────────────────────────────────────────────── */
function FlashcardMode({ item, flipped, onFlip, onSpeak, onCorrect, onIncorrect }: {
  item: StudyItem; flipped: boolean; onFlip: () => void; onSpeak: () => void
  onCorrect: () => void; onIncorrect: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="perspective w-full">
        <motion.div
          className={`preserve-3d relative w-full select-none ${!flipped ? 'cursor-pointer' : 'cursor-default'}`}
          style={{ height: 240 }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.45, type: 'spring', damping: 22, stiffness: 200 }}
          onClick={!flipped ? onFlip : undefined}
        >
          {/* Front */}
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center
                          bg-white dark:bg-[#1B1928] rounded-3xl shadow-card
                          dark:ring-1 dark:ring-[#2D2A3E] gap-2 p-6">
            <span className="text-7xl jp leading-none dark:text-[#EDE9FF]">{item.front}</span>
            {!flipped && <p className="text-zinc-400 dark:text-zinc-600 text-sm mt-2">Tap to reveal</p>}
          </div>
          {/* Back */}
          <div className="backface-hidden rotateY-180 absolute inset-0 flex flex-col items-center justify-center
                          bg-gradient-to-br from-ink-700 via-ink-700 to-ink-600 rounded-3xl shadow-card gap-1 p-6">
            <button
              className="absolute top-4 right-4 p-2 rounded-xl text-ink-300 hover:text-white hover:bg-ink-500 transition-colors"
              onClick={e => { e.stopPropagation(); onSpeak() }}
            >
              <Volume2 size={18} />
            </button>
            <p className="text-3xl font-bold text-white jp">{item.back}</p>
            {item.detail && <p className="text-ink-300 text-sm text-center mt-1">{item.detail}</p>}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {flipped && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 w-full"
          >
            <button
              onClick={onIncorrect}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl
                         bg-sakura-100 dark:bg-[#3A1F2A] text-sakura-600 dark:text-sakura-400
                         font-semibold text-base hover:bg-sakura-200 dark:hover:bg-[#4A2535]
                         active:scale-95 transition-all"
            >
              <RotateCcw size={18} />Again
            </button>
            <button
              onClick={onCorrect}
              className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl
                         bg-matcha-400/20 dark:bg-matcha-400/10 text-matcha-600 dark:text-matcha-400
                         font-semibold text-base hover:bg-matcha-400/30 active:scale-95 transition-all"
            >
              <Zap size={18} />Got it!
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── Quiz sub-component ──────────────────────────────────────────────────── */
function QuizMode({ item, options, selected, onSelect }: {
  item: StudyItem; options: string[]; selected: string | null; onSelect: (o: string) => void
}) {
  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="w-full bg-white dark:bg-[#1B1928] rounded-3xl shadow-card
                      dark:ring-1 dark:ring-[#2D2A3E] flex items-center justify-center p-8"
           style={{ minHeight: 160 }}>
        <span className="text-7xl jp leading-none dark:text-[#EDE9FF]">{item.front}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full">
        {options.map(opt => {
          const isCorrect = opt === item.back
          const isSelected = opt === selected
          let cls = 'relative flex items-center justify-center p-4 rounded-2xl border-2 font-semibold text-base transition-all duration-200 active:scale-95 text-center jp min-h-[64px] '
          if (!selected) {
            cls += 'bg-white dark:bg-[#1B1928] border-zinc-200 dark:border-[#2D2A3E] text-zinc-800 dark:text-[#EDE9FF] hover:border-ink-400 hover:bg-ink-50 dark:hover:bg-[#231F35] cursor-pointer'
          } else if (isCorrect) {
            cls += 'bg-matcha-400/20 dark:bg-matcha-400/10 border-matcha-500 text-matcha-700 dark:text-matcha-400'
          } else if (isSelected) {
            cls += 'bg-sakura-100 dark:bg-[#3A1F2A] border-sakura-500 text-sakura-700 dark:text-sakura-400'
          } else {
            cls += 'bg-zinc-50 dark:bg-[#14111F] border-zinc-200 dark:border-[#2D2A3E] text-zinc-400 dark:text-zinc-600 opacity-60'
          }
          return (
            <button key={opt} className={cls} onClick={() => onSelect(opt)}>
              {isSelected && isCorrect  && <Check size={16} className="absolute top-2 right-2 text-matcha-500" />}
              {isSelected && !isCorrect && <X size={16} className="absolute top-2 right-2 text-sakura-500" />}
              {!isSelected && isCorrect && selected && <Check size={16} className="absolute top-2 right-2 text-matcha-500" />}
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}
