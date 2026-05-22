import { useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2 } from 'lucide-react'

interface FlashCardProps {
  front: React.ReactNode
  back: React.ReactNode
  frontLabel?: string
  backLabel?: string
  speakText?: string
  onFlip?: () => void
}

export function FlashCard({ front, back, frontLabel, backLabel, speakText, onFlip }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false)

  function handleFlip() {
    setFlipped(f => !f)
    onFlip?.()
  }

  function speak() {
    if (!speakText) return
    const utterance = new SpeechSynthesisUtterance(speakText)
    utterance.lang = 'ja-JP'
    utterance.rate = 0.85
    speechSynthesis.speak(utterance)
  }

  return (
    <div className="perspective w-full" style={{ maxWidth: 440 }}>
      <motion.div
        className="preserve-3d relative w-full cursor-pointer select-none"
        style={{ height: 280 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, type: 'spring', damping: 22, stiffness: 200 }}
        onClick={handleFlip}
      >
        {/* Front */}
        <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center
                        bg-white rounded-3xl shadow-card border border-zinc-100 gap-3 p-8">
          {frontLabel && (
            <span className="section-title absolute top-5 left-6">{frontLabel}</span>
          )}
          <div className="flex-1 flex items-center justify-center w-full">
            {front}
          </div>
          <p className="text-zinc-400 text-sm font-medium">Tap to reveal</p>
        </div>

        {/* Back */}
        <div className="backface-hidden rotateY-180 absolute inset-0 flex flex-col items-center justify-center
                        bg-gradient-to-br from-ink-700 to-ink-600 rounded-3xl shadow-card gap-3 p-8">
          {backLabel && (
            <span className="section-title absolute top-5 left-6 text-ink-300">{backLabel}</span>
          )}
          {speakText && (
            <button
              className="absolute top-4 right-5 p-2 rounded-xl text-ink-200 hover:text-white hover:bg-ink-500 transition-colors"
              onClick={e => { e.stopPropagation(); speak() }}
            >
              <Volume2 size={18} />
            </button>
          )}
          <div className="flex-1 flex items-center justify-center w-full">
            {back}
          </div>
          <p className="text-ink-300 text-sm font-medium">Tap to flip back</p>
        </div>
      </motion.div>
    </div>
  )
}
