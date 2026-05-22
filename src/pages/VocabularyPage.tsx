import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Layers, Zap, X, Search } from 'lucide-react'
import { useProgress } from '../store/useProgress'
import { StudySession } from '../components/StudySession'
import type { StudyItem } from '../components/StudySession'
import { vocabulary, vocabTags } from '../data/vocabulary'
import type { VocabItem } from '../data/vocabulary'

const POS_LABELS: Record<string, { label: string; color: string }> = {
  'noun': { label: 'Noun', color: 'bg-blue-100 text-blue-700' },
  'verb-u': { label: 'Verb (U)', color: 'bg-violet-100 text-violet-700' },
  'verb-ru': { label: 'Verb (RU)', color: 'bg-purple-100 text-purple-700' },
  'verb-irr': { label: 'Irregular', color: 'bg-rose-100 text-rose-700' },
  'i-adj': { label: 'い-adj', color: 'bg-amber-100 text-amber-700' },
  'na-adj': { label: 'な-adj', color: 'bg-orange-100 text-orange-700' },
  'adverb': { label: 'Adverb', color: 'bg-teal-100 text-teal-700' },
  'expression': { label: 'Expression', color: 'bg-pink-100 text-pink-700' },
  'pronoun': { label: 'Pronoun', color: 'bg-green-100 text-green-700' },
  'counter': { label: 'Counter', color: 'bg-indigo-100 text-indigo-700' },
}

function vocabToStudyItem(v: VocabItem): StudyItem {
  return {
    id: v.id,
    type: 'vocab',
    front: v.japanese,
    back: v.english.join(', '),
    detail: `${v.reading} (${v.romaji}) — ${POS_LABELS[v.partOfSpeech]?.label ?? v.partOfSpeech}`,
    speakText: v.japanese,
  }
}

export function VocabularyPage() {
  const { cards } = useProgress()
  const [tag, setTag] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [session, setSession] = useState<{ items: StudyItem[]; mode: 'flashcard' | 'quiz' } | null>(null)
  const [detail, setDetail] = useState<VocabItem | null>(null)

  const filtered = vocabulary.filter(v => {
    const matchTag = tag === 'all' || v.tags.includes(tag)
    const q = search.toLowerCase()
    const matchSearch = !q || v.japanese.includes(q) || v.reading.includes(q) ||
      v.romaji.toLowerCase().includes(q) || v.english.some(e => e.toLowerCase().includes(q))
    return matchTag && matchSearch
  })

  const allStudyItems = vocabulary.map(vocabToStudyItem)
  const filteredStudyItems = filtered.map(vocabToStudyItem)

  const learnedCount = vocabulary.filter(v => {
    const p = cards[`vocab:${v.id}`]
    return p && p.level >= 1
  }).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-800">N5 Vocabulary</h1>
            <p className="text-sm text-zinc-400 mt-0.5">語彙 — {vocabulary.length} essential words</p>
            <div className="mt-3">
              <span className="text-sm font-semibold text-ink-700">{learnedCount}</span>
              <span className="text-zinc-400 text-sm"> / {vocabulary.length} learned</span>
            </div>
            <div className="progress-bar mt-2 w-48">
              <div className="progress-bar-fill" style={{ width: `${Math.round((learnedCount / vocabulary.length) * 100)}%` }} />
            </div>
          </div>
          <div className="text-5xl jp font-medium text-amber-200 select-none leading-none">語</div>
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

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search Japanese, romaji, or English…"
          className="w-full bg-white rounded-xl pl-9 pr-4 py-3 text-sm border border-zinc-200 focus:outline-none focus:border-ink-400 focus:ring-2 focus:ring-ink-100 transition-all"
        />
      </div>

      {/* Tags filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          onClick={() => setTag('all')}
          className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all
            ${tag === 'all' ? 'bg-ink-700 text-white' : 'bg-white text-zinc-500 hover:text-ink-700'}`}
        >
          All ({vocabulary.length})
        </button>
        {vocabTags.map(t => {
          const count = vocabulary.filter(v => v.tags.includes(t.id)).length
          return (
            <button key={t.id} onClick={() => setTag(t.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all
                ${tag === t.id ? 'bg-ink-700 text-white' : 'bg-white text-zinc-500 hover:text-ink-700'}`}
            >
              {t.label} <span className="opacity-60">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Word list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-zinc-400">
            <div className="text-4xl mb-2">🔍</div>
            <p>No results found</p>
          </div>
        ) : (
          filtered.map((v, i) => {
            const progress = cards[`vocab:${v.id}`]
            const lvl = progress?.level ?? 0
            const pos = POS_LABELS[v.partOfSpeech]
            return (
              <motion.button
                key={v.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.015, duration: 0.2 }}
                onClick={() => setDetail(v)}
                className="card-hover w-full flex items-center gap-4 p-4 text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="jp text-xl font-semibold text-zinc-800">{v.japanese}</span>
                    <span className="text-zinc-400 text-sm">{v.reading}</span>
                    {pos && <span className={`badge ${pos.color} text-[10px]`}>{pos.label}</span>}
                    {v.tags.includes('essential') && (
                      <span className="badge bg-amber-100 text-amber-700 text-[10px]">⭐ Essential</span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-500 mt-0.5 truncate">{v.english.join(', ')}</p>
                </div>
                {lvl > 0 && (
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 mastery-${Math.min(lvl, 5)}`} />
                )}
              </motion.button>
            )
          })
        )}
      </div>

      {/* Word detail modal */}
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
                  <div className="jp text-4xl font-semibold text-zinc-800 leading-tight">{detail.japanese}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="jp text-lg text-zinc-500">{detail.reading}</span>
                    <span className="text-zinc-400 text-sm">· {detail.romaji}</span>
                  </div>
                </div>
                <button onClick={() => setDetail(null)} className="p-2 rounded-xl hover:bg-zinc-100">
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {POS_LABELS[detail.partOfSpeech] && (
                  <span className={`badge ${POS_LABELS[detail.partOfSpeech].color}`}>
                    {POS_LABELS[detail.partOfSpeech].label}
                  </span>
                )}
                {detail.tags.includes('essential') && (
                  <span className="badge bg-amber-100 text-amber-700">⭐ Essential</span>
                )}
              </div>

              <div>
                <p className="section-title mb-1.5">Meaning</p>
                <p className="text-zinc-700">{detail.english.join('; ')}</p>
              </div>

              {detail.example && (
                <div className="bg-ink-50 rounded-2xl p-4 space-y-1">
                  <p className="section-title text-ink-500 mb-1.5">Example</p>
                  <p className="jp text-base font-medium text-zinc-800">{detail.example.ja}</p>
                  <p className="text-sm text-zinc-500">{detail.example.reading}</p>
                  <p className="text-sm text-zinc-600 italic">{detail.example.en}</p>
                </div>
              )}

              <button
                onClick={() => {
                  setSession({ items: [vocabToStudyItem(detail)], mode: 'flashcard' })
                  setDetail(null)
                }}
                className="w-full btn-primary flex items-center justify-center gap-2 text-sm py-2.5"
              >
                <Layers size={15} />Practice this word
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {session && (
        <StudySession
          items={session.items}
          allItems={allStudyItems}
          mode={session.mode}
          title={`Vocabulary — ${session.mode === 'flashcard' ? 'Flashcards' : 'Quiz'}`}
          onClose={() => setSession(null)}
        />
      )}
    </div>
  )
}
