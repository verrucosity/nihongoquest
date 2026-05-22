import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Zap, X, PenLine } from 'lucide-react'
import { useProgress } from '../store/useProgress'
import { StudySession } from '../components/StudySession'
import type { StudyItem } from '../components/StudySession'
import { kanji, kanjiCategories } from '../data/kanji'
import type { KanjiEntry } from '../data/kanji'

function kanjiToStudyItem(k: KanjiEntry): StudyItem {
  return { id: k.id, type: 'kanji', front: k.kanji, back: k.meanings.join(', '),
    detail: [k.onReadings.length > 0 ? `音: ${k.onReadings.join('、')}` : '', k.kunReadings.filter(Boolean).length > 0 ? `訓: ${k.kunReadings.join('、')}` : ''].filter(Boolean).join(' • '),
    speakText: k.kanji }
}

const filterTabCls = (active: boolean) =>
  `flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all
   ${active
     ? 'bg-ink-700 text-white'
     : 'bg-white dark:bg-[#1B1928] text-zinc-500 dark:text-zinc-400 hover:text-ink-700 dark:hover:text-violet-300 dark:hover:bg-[#231F35]'}`

export function KanjiPage() {
  const { cards } = useProgress()
  const [category, setCategory] = useState<string>('all')
  const [session, setSession] = useState<{ items: StudyItem[]; mode: 'flashcard' | 'quiz' } | null>(null)
  const [detail, setDetail] = useState<KanjiEntry | null>(null)

  const filtered = category === 'all' ? kanji : kanji.filter(k => k.category === category)
  const allStudyItems = kanji.map(kanjiToStudyItem)
  const filteredStudyItems = filtered.map(kanjiToStudyItem)
  const learnedCount = kanji.filter(k => { const p = cards[`kanji:${k.id}`]; return p && p.level >= 1 }).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-800 dark:text-zinc-100">N5 Kanji</h1>
            <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-0.5">漢字 — Chinese-derived characters</p>
            <div className="mt-3">
              <span className="font-semibold text-ink-700 dark:text-violet-400">{learnedCount}</span>
              <span className="text-zinc-400 dark:text-zinc-500 text-sm"> / {kanji.length} learned</span>
            </div>
            <div className="progress-bar mt-2 w-48">
              <div className="progress-bar-fill" style={{ width: `${Math.round((learnedCount / kanji.length) * 100)}%` }} />
            </div>
          </div>
          <div className="text-5xl jp font-medium text-rose-200 dark:text-rose-900/50 select-none leading-none">漢</div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={() => setSession({ items: filteredStudyItems, mode: 'flashcard' })}
            className="flex items-center gap-2 btn-primary text-sm px-4 py-2.5">
            <Layers size={16} />Flashcards
          </button>
          <button onClick={() => setSession({ items: filteredStudyItems, mode: 'quiz' })}
            className="flex items-center gap-2 btn-secondary text-sm px-4 py-2.5">
            <Zap size={16} />Quiz
          </button>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        <button onClick={() => setCategory('all')} className={filterTabCls(category === 'all')}>
          All ({kanji.length})
        </button>
        {kanjiCategories.map(cat => {
          const count = kanji.filter(k => k.category === cat.id).length
          return (
            <button key={cat.id} onClick={() => setCategory(cat.id)} className={filterTabCls(category === cat.id)}>
              <span>{cat.emoji}</span>{cat.label}
              <span className="opacity-60 text-xs">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Kanji grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
        {filtered.map((k, i) => {
          const progress = cards[`kanji:${k.id}`]
          const lvl = progress?.level ?? 0
          return (
            <motion.button key={k.id}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02, duration: 0.2 }}
              onClick={() => setDetail(k)}
              className="kana-card relative group"
            >
              {lvl > 0 && <div className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full mastery-${Math.min(lvl, 5)}`} />}
              <span className="text-3xl jp font-medium leading-none dark:text-[#EDE9FF]">{k.kanji}</span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 text-center leading-tight line-clamp-1">{k.meanings[0]}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Kanji detail modal */}
      <AnimatePresence>
        {detail && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
               onClick={() => setDetail(null)}>
            <motion.div
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="bg-white dark:bg-[#1B1928] rounded-3xl w-full max-w-sm p-6 space-y-4 dark:ring-1 dark:ring-[#2D2A3E]"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-end gap-4">
                  <div className="text-8xl jp font-medium leading-none dark:text-[#EDE9FF]">{detail.kanji}</div>
                  <div>
                    <div className="text-base font-bold text-zinc-800 dark:text-zinc-100">{detail.meanings.join(', ')}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <PenLine size={12} className="text-zinc-400" />
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">{detail.strokes} strokes</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setDetail(null)} className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-[#231F35] transition-colors">
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-ink-50 dark:bg-[#231F35] rounded-2xl p-3">
                  <p className="text-xs font-semibold text-ink-500 dark:text-violet-400 mb-1">音読み (On)</p>
                  <p className="jp text-lg font-semibold text-ink-700 dark:text-violet-300">
                    {detail.onReadings.length > 0 ? detail.onReadings.join('、') : '—'}
                  </p>
                </div>
                <div className="bg-sakura-50 dark:bg-[#3A1F2A] rounded-2xl p-3">
                  <p className="text-xs font-semibold text-sakura-500 dark:text-sakura-400 mb-1">訓読み (Kun)</p>
                  <p className="jp text-lg font-semibold text-sakura-700 dark:text-sakura-300">
                    {detail.kunReadings.filter(Boolean).length > 0 ? detail.kunReadings.filter(Boolean).join('、') : '—'}
                  </p>
                </div>
              </div>

              <div>
                <p className="section-title mb-2">Example words</p>
                <div className="space-y-2">
                  {detail.examples.map((ex, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-[#2D2A3E] last:border-0">
                      <div>
                        <span className="jp font-semibold text-zinc-800 dark:text-zinc-200">{ex.word}</span>
                        <span className="text-zinc-400 dark:text-zinc-500 text-xs ml-2">({ex.reading})</span>
                      </div>
                      <span className="text-sm text-zinc-500 dark:text-zinc-400">{ex.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => { setSession({ items: [kanjiToStudyItem(detail)], mode: 'flashcard' }); setDetail(null) }}
                className="w-full btn-primary flex items-center justify-center gap-2 text-sm py-2.5"
              >
                <Layers size={15} />Practice this kanji
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {session && (
        <StudySession items={session.items} allItems={allStudyItems} mode={session.mode}
          title={`Kanji — ${session.mode === 'flashcard' ? 'Flashcards' : 'Quiz'}`}
          onClose={() => setSession(null)} />
      )}
    </div>
  )
}
