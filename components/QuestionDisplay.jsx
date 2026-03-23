'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { TOTAL_QUESTIONS } from '@/lib/constants'

export default function QuestionDisplay({ questionNumber, questionText, phase }) {
  const phaseLabels = {
    'ai-speaking': 'Examiner is speaking...',
    'user-recording': 'Your turn — speak now',
    'processing': 'Processing...',
  }

  return (
    <div className="text-center mb-8">
      {/* Savol raqami */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <span className="text-text-muted text-sm uppercase tracking-wider">
          Question
        </span>
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_QUESTIONS }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i + 1 < questionNumber
                  ? 'bg-accent'
                  : i + 1 === questionNumber
                  ? 'bg-accent-glow shadow-sm shadow-accent/50'
                  : 'bg-dark-border'
              }`}
            />
          ))}
        </div>
        <span className="text-text-muted text-sm">
          {questionNumber}/{TOTAL_QUESTIONS}
        </span>
      </div>

      {/* Faza holati */}
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className={`text-sm mb-6 ${
            phase === 'user-recording' ? 'text-accent-glow' : 'text-text-secondary'
          }`}
        >
          {phaseLabels[phase] || ''}
        </motion.p>
      </AnimatePresence>

      {/* Savol matni */}
      <AnimatePresence mode="wait">
        {questionText && (
          <motion.p
            key={questionText}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="text-text-primary text-lg md:text-xl leading-relaxed max-w-xl mx-auto"
          >
            {questionText}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
