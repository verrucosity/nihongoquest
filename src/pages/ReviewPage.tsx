import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RotateCcw, Check, ChevronRight, BookOpen } from 'lucide-react'
import { useProgress } from '../store/useProgress'
import { StudySession } from '../components/StudySession'
import type { StudyItem } from '../components/StudySession'
import { hiragana } from '../data/hiragana'
import { katakana } from '../data/katakana'
import { kanji } from '../data/kanji'
import { vocabulary } from '../data/vocabulary'
import { useState } from 'react'

type ReviewType = 'hiragana' | 'katakana' | 'kanji' | 'vocab'

function buildStudyItem(type: ReviewType, id: string): StudyItem | null {
  if (type === 'hiragana') {
    const c = hiragana.find(x => x.id === id)
    if (!c) return null
    return { id: c.id, type: 'hiragana', front: c.char, back: c.romaji, speakText: c.char }
  }
  if (type === 'katakana') {
    const c = katakana.find(x => x.id === id)
    if (!c) return null
    return { id: c.id, type: 'katakana', front: c.char, back: c.romaji, speakText: c.char }
  }
  if (type === 'kanji') {
    const k = kanji.find(x => x.id === id)
    if (!k) return null
    return { id: k.id, type: 'kanji', front: k.kanji, back: k.meanings.join(', '), speakText: k.kanji }
  }
  if (type === 'vocab') {
    const v = vocabulary.find(x => x.id === id)
    if (!v) return null
    return { id: v.id, type: 'vocab', front: v.japanese, back: v.english.join(', '), speakText: v.japanese }
  }
  return null
}

function buildAllItems(type: ReviewType): StudyItem[] {
  if (type === 'hiragana') return hiragana.map(c => ({ id: c.id, type: 'hiragana', front: c.char, back: c.romaji }))
  if (type === 'katakana') return katakana.map(c => ({ id: c.id, type: 'katakana', front: c.char, back: c.romaji }))
  if (type === 'kanji') return kanji.map(k => ({ id: k.id, type: 'kanji', front: k.kanji, back: k.meanings.join(', ') }))
  if (type === 'vocab') return vocabulary.map(v => ({ id: v.id, type: 'vocab', front: v.japanese, back: v.english.join(', ') }))
  return []
}

const REVIEW_SECTIONS: Array<{ type: ReviewType; label: string; emoji: string; color: string }> = [
  { type: 'hiragana', label: 'Hiragana', emoji: 'あ', color: 'bg-violet-50 border-violet-200' },
  { type: 'katakana', label: 'Katakana', emoji: 'ア', color: 'bg-blue-50 border-blue-200' },
  { type: 'kanji', label: 'Kanji', emoji: '漢', color: 'bg-rose-50 border-rose-200' },
  { type: 'vocab', label: 'Vocabulary', emoji: '語', color: 'bg-amber-50 border-amber-200' },
]

export function ReviewPage() {
  const { getDueCards, cards } = useProgress()
  const [session, setSession] = useState<{ items: StudyItem[]; allItems: StudyItem[]; type: ReviewType } | null>(null)

  const dueCounts = useMemo(() => {
    const result: Record<ReviewType, number> = { hiragana: 0, katakana: 0, kanji: 0, vocab: 0 }
    for (const t of ['hiragana', 'katakana', 'kanji', 'vocab'] as ReviewType[]) {
      result[t] = getDueCards(t).length
    }
    return result
  }, [getDueCards])

  const totalDue = Object.values(dueCounts).reduce((a, b) => a + b, 0)

  function startReview(type: ReviewType) {
    const ids = getDueCards(type)
    const items = ids.map(id => buildStudyItem(type, id)).filter((x): x is StudyItem => x !== null)
    const allItems = buildAllItems(type)
    if (items.length > 0) setSession({ items, allItems, type })
  }

  function startAllReview() {
    const allItems: StudyItem[] = []
    const allPool: StudyItem[] = []
    for (const t of ['hiragana', 'katakana', 'kanji', 'vocab'] as ReviewType[]) {
      const ids = getDueCards(t)
      ids.forEach(id => {
        const item = buildStudyItem(t, id)
        if (item) allItems.push(item)
      })
      allPool.push(...buildAllItems(t))
    }
    if (allItems.length > 0) setSession({ items: allItems, allItems: allPool, type: 'vocab' })
  }

  // Mastery stats
  const masteryStats = useMemo(() => {
    const allCards = Object.values(cards)
    return {
      mastered: allCards.filter(c => c.level >= 5).length,
      inProgress: allCards.filter(c => c.level >= 1 && c.level < 5).length,
      total: Object.keys(cards).length,
    }
  }, [cards])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-800">Review</h1>
        <p className="text-sm text-zinc-400 mt-1">Spaced repetition keeps your memory sharp</p>
      </div>

      {/* Total due banner */}
      {totalDue > 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-gradient-to-br from-ink-700 to-sakura-600 p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Ready to review</p>
              <p className="text-4xl font-extrabold mt-1">{totalDue}</p>
              <p className="text-white/80 text-sm mt-0.5">cards due</p>
            </div>
            <RotateCcw size={40} className="text-white/30" />
          </div>
          <button
            onClick={startAllReview}
            className="mt-4 w-full bg-white text-ink-700 font-bold py-3 rounded-xl hover:bg-ink-50 active:scale-95 transition-all"
          >
            Review all {totalDue} cards
          </button>
        </motion.div>
      ) : (
        <div className="card p-6 text-center">
          <Check size={32} className="mx-auto text-matcha-500 mb-2" />
          <p className="font-semibold text-zinc-800">All caught up!</p>
          <p className="text-sm text-zinc-400 mt-1">No cards due for review right now. Keep learning new material!</p>
        </div>
      )}

      {/* Per-section review */}
      <div>
        <p className="section-title mb-3">Review by category</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {REVIEW_SECTIONS.map(({ type, label, emoji, color }) => {
            const due = dueCounts[type]
            return (
              <motion.div
                key={type}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-3 p-4 rounded-2xl border ${color} ${due > 0 ? 'cursor-pointer hover:shadow-card-hover transition-all active:scale-95' : 'opacity-75'}`}
                onClick={() => due > 0 && startReview(type)}
              >
                <div className="text-3xl jp font-medium w-10 text-center flex-shrink-0">{emoji}</div>
                <div className="flex-1">
                  <div className="font-semibold text-zinc-800">{label}</div>
                  <div className="text-sm text-zinc-500">
                    {due > 0 ? (
                      <span className="text-ink-600 font-semibold">{due} due</span>
                    ) : (
                      <span className="text-matcha-600">✓ Up to date</span>
                    )}
                  </div>
                </div>
                {due > 0 && <ChevronRight size={16} className="text-zinc-400 flex-shrink-0" />}
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Mastery stats */}
      <div>
        <p className="section-title mb-3">Your progress</p>
        <div className="card p-4 space-y-3">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-2xl font-bold text-zinc-800">{masteryStats.total}</div>
              <div className="text-xs text-zinc-400">Cards seen</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-ink-600">{masteryStats.inProgress}</div>
              <div className="text-xs text-zinc-400">In progress</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-matcha-600">{masteryStats.mastered}</div>
              <div className="text-xs text-zinc-400">Mastered</div>
            </div>
          </div>

          {masteryStats.total > 0 && (
            <div>
              <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
                <span>Overall mastery</span>
                <span>{Math.round((masteryStats.mastered / masteryStats.total) * 100)}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${(masteryStats.mastered / masteryStats.total) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SRS explanation */}
      <div className="card p-4">
        <p className="font-semibold text-zinc-800 mb-2">How SRS works</p>
        <p className="text-sm text-zinc-500 leading-relaxed">
          Spaced Repetition System (SRS) shows cards at optimal intervals. Get a card right → wait longer before seeing it again. Get it wrong → review it sooner. This maximizes long-term memory retention.
        </p>
        <div className="flex gap-2 mt-3 flex-wrap">
          {[
            { label: 'New', days: 'Today', color: 'mastery-0' },
            { label: 'Learning', days: '1 day', color: 'mastery-1' },
            { label: 'Familiar', days: '3 days', color: 'mastery-2' },
            { label: 'Known', days: '1 week', color: 'mastery-3' },
            { label: 'Good', days: '2 weeks', color: 'mastery-4' },
            { label: 'Mastered', days: '1 month+', color: 'mastery-5' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-1.5 text-xs text-zinc-500">
              <div className={`w-2 h-2 rounded-full ${s.color}`} />
              <span>{s.label} ({s.days})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Start learning CTA if nothing learned yet */}
      {masteryStats.total === 0 && (
        <div className="card p-5 text-center">
          <BookOpen size={28} className="mx-auto text-ink-400 mb-2" />
          <p className="font-semibold text-zinc-800">Nothing to review yet</p>
          <p className="text-sm text-zinc-400 mt-1 mb-4">Start learning to build your review queue</p>
          <Link to="/hiragana" className="btn-primary inline-flex items-center gap-2">
            Start with Hiragana <ChevronRight size={16} />
          </Link>
        </div>
      )}

      {session && (
        <StudySession
          items={session.items}
          allItems={session.allItems}
          mode="flashcard"
          title="SRS Review"
          onClose={() => setSession(null)}
        />
      )}
    </div>
  )
}
