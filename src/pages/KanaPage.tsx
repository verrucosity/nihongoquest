import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Zap, BookOpen, X, Check } from 'lucide-react'
import { useProgress } from '../store/useProgress'
import { StudySession } from '../components/StudySession'
import type { StudyItem } from '../components/StudySession'
import { hiragana, hiraganaGroups } from '../data/hiragana'
import { katakana } from '../data/katakana'
import type { KanaChar } from '../data/hiragana'

interface KanaPageProps {
  type: 'hiragana' | 'katakana'
}

const GROUP_DISPLAY: Record<string, { label: string; order: number }> = {
  vowel: { label: 'Vowels (あ行)', order: 0 },
  k: { label: 'K row (か行)', order: 1 },
  s: { label: 'S row (さ行)', order: 2 },
  t: { label: 'T row (た行)', order: 3 },
  n: { label: 'N row (な行)', order: 4 },
  h: { label: 'H row (は行)', order: 5 },
  m: { label: 'M row (ま行)', order: 6 },
  y: { label: 'Y row (や行)', order: 7 },
  r: { label: 'R row (ら行)', order: 8 },
  w: { label: 'W row / ん', order: 9 },
  'n-final': { label: 'ん (n)', order: 10 },
  g: { label: 'G row — Voiced (が行)', order: 11 },
  z: { label: 'Z/J row — Voiced (ざ行)', order: 12 },
  d: { label: 'D row — Voiced (だ行)', order: 13 },
  b: { label: 'B row — Voiced (ば行)', order: 14 },
  p: { label: 'P row — Semi-voiced (ぱ行)', order: 15 },
  'k-combo': { label: 'K combinations', order: 16 },
  's-combo': { label: 'S combinations', order: 17 },
  't-combo': { label: 'T combinations', order: 18 },
  'n-combo': { label: 'N combinations', order: 19 },
  'h-combo': { label: 'H combinations', order: 20 },
  'm-combo': { label: 'M combinations', order: 21 },
  'r-combo': { label: 'R combinations', order: 22 },
  'g-combo': { label: 'G combinations', order: 23 },
  'j-combo': { label: 'J combinations', order: 24 },
  'b-combo': { label: 'B combinations', order: 25 },
  'p-combo': { label: 'P combinations', order: 26 },
  'f-combo': { label: 'F combinations', order: 27 },
  'd-combo': { label: 'D combinations', order: 28 },
}

const FILTER_TABS = [
  { id: 'base', label: 'Basic (46)' },
  { id: 'voiced', label: 'Voiced' },
  { id: 'combo', label: 'Combos' },
  { id: 'all', label: 'All' },
]

function kanaToStudyItem(c: KanaChar, type: 'hiragana' | 'katakana'): StudyItem {
  return {
    id: c.id,
    type,
    front: c.char,
    back: c.romaji,
    detail: c.examples.map(e => `${e.word} — ${e.meaning}`).join(' • '),
    speakText: c.char,
  }
}

function MasteryDot({ level }: { level: number }) {
  return (
    <div
      className={`w-1.5 h-1.5 rounded-full mastery-${Math.min(level, 5)}`}
      title={`Level ${level}`}
    />
  )
}

export function KanaPage({ type }: KanaPageProps) {
  const data = type === 'hiragana' ? hiragana : katakana
  const { cards } = useProgress()
  const [filter, setFilter] = useState<'base' | 'voiced' | 'combo' | 'all'>('base')
  const [session, setSession] = useState<{ items: StudyItem[]; mode: 'flashcard' | 'quiz' } | null>(null)
  const [detail, setDetail] = useState<KanaChar | null>(null)

  const filtered = data.filter(c => {
    if (filter === 'all') return true
    if (filter === 'base') return c.subtype === 'base'
    if (filter === 'voiced') return c.subtype === 'dakuten' || c.subtype === 'handakuten'
    if (filter === 'combo') return c.subtype === 'combo'
    return true
  })

  const groups = [...new Set(filtered.map(c => c.group))].sort(
    (a, b) => (GROUP_DISPLAY[a]?.order ?? 99) - (GROUP_DISPLAY[b]?.order ?? 99)
  )

  const allStudyItems = data.map(c => kanaToStudyItem(c, type))
  const filteredStudyItems = filtered.map(c => kanaToStudyItem(c, type))

  const learnedCount = data.filter(c => {
    const p = cards[`${type}:${c.id}`]
    return p && p.level >= 1
  }).length

  const totalPct = Math.round((learnedCount / data.length) * 100)

  const title = type === 'hiragana' ? 'Hiragana' : 'Katakana'
  const subtitle = type === 'hiragana' ? 'ひらがな — the native Japanese script' : 'カタカナ — used for foreign words & emphasis'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-800">{title}</h1>
            <p className="text-sm text-zinc-400 mt-0.5">{subtitle}</p>
            <div className="flex items-center gap-3 mt-3">
              <div className="text-sm">
                <span className="font-semibold text-ink-700">{learnedCount}</span>
                <span className="text-zinc-400"> / {data.length} learned</span>
              </div>
            </div>
            <div className="progress-bar mt-2 w-48">
              <div className="progress-bar-fill" style={{ width: `${totalPct}%` }} />
            </div>
          </div>
          <div className="text-5xl jp font-medium text-ink-200 select-none leading-none flex-shrink-0">
            {type === 'hiragana' ? 'あ' : 'ア'}
          </div>
        </div>

        {/* Study buttons */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setSession({ items: filteredStudyItems, mode: 'flashcard' })}
            className="flex items-center gap-2 btn-primary text-sm px-4 py-2.5"
          >
            <Layers size={16} />Flashcards
          </button>
          <button
            onClick={() => setSession({ items: filteredStudyItems, mode: 'quiz' })}
            className="flex items-center gap-2 btn-secondary text-sm px-4 py-2.5"
          >
            <Zap size={16} />Quiz
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${filter === tab.id ? 'bg-ink-700 text-white shadow-sm' : 'bg-white text-zinc-500 hover:text-ink-700'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Character grid by group */}
      <div className="space-y-6">
        {groups.map(group => {
          const chars = filtered.filter(c => c.group === group)
          const groupLabel = GROUP_DISPLAY[group]?.label ?? group
          return (
            <motion.div key={group} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-3">
                <p className="section-title">{groupLabel}</p>
                <button
                  className="text-xs text-ink-600 font-semibold hover:underline"
                  onClick={() => setSession({ items: chars.map(c => kanaToStudyItem(c, type)), mode: 'flashcard' })}
                >
                  Study this row →
                </button>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                {chars.map(c => {
                  const progress = cards[`${type}:${c.id}`]
                  const lvl = progress?.level ?? 0
                  return (
                    <button
                      key={c.id}
                      onClick={() => setDetail(c)}
                      className="kana-card relative"
                    >
                      {lvl > 0 && (
                        <div className="absolute top-1.5 right-1.5">
                          <MasteryDot level={lvl} />
                        </div>
                      )}
                      <span className="kana-char">{c.char}</span>
                      <span className="kana-romaji">{c.romaji}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Mastery legend */}
      <div className="card p-4">
        <p className="section-title mb-3">Mastery levels</p>
        <div className="flex flex-wrap gap-3">
          {[
            { level: 0, label: 'Not started' },
            { level: 1, label: 'Learning' },
            { level: 3, label: 'Familiar' },
            { level: 5, label: 'Mastered' },
          ].map(({ level, label }) => (
            <div key={level} className="flex items-center gap-2">
              <MasteryDot level={level} />
              <span className="text-xs text-zinc-500">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Character detail modal */}
      <AnimatePresence>
        {detail && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
               onClick={() => setDetail(null)}>
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-7xl jp font-medium leading-none">{detail.char}</div>
                  <div className="text-2xl font-bold text-ink-700 mt-1">{detail.romaji}</div>
                </div>
                <button onClick={() => setDetail(null)} className="p-2 rounded-xl hover:bg-zinc-100">
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>

              <div className="bg-ink-50 rounded-2xl p-4">
                <p className="text-xs font-semibold text-ink-600 mb-1.5">Memory tip</p>
                <p className="text-sm text-zinc-700">{detail.mnemonic}</p>
              </div>

              <div>
                <p className="section-title mb-2">Example words</p>
                <div className="space-y-2">
                  {detail.examples.map((ex, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 last:border-0">
                      <div>
                        <span className="jp font-semibold text-zinc-800">{ex.word}</span>
                        <span className="text-zinc-400 text-xs ml-2">{ex.reading}</span>
                      </div>
                      <span className="text-sm text-zinc-500">{ex.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => { setSession({ items: [kanaToStudyItem(detail, type)], mode: 'flashcard' }); setDetail(null) }}
                  className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm py-2.5"
                >
                  <BookOpen size={15} />Practice
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Study session overlay */}
      {session && (
        <StudySession
          items={session.items}
          allItems={allStudyItems}
          mode={session.mode}
          title={`${title} — ${session.mode === 'flashcard' ? 'Flashcards' : 'Quiz'}`}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  )
}
