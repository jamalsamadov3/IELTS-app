'use client'

import { motion } from 'framer-motion'
import ScoreCard from './ScoreCard'

export default function ResultsScreen({ evaluation, onRestart }) {
  if (!evaluation) return null

  const {
    overall_band_score,
    fluency_score,
    lexical_resource_score,
    grammatical_range_score,
    pronunciation_score,
    personalized_tips,
  } = evaluation

  // Overall baho rangi
  const getOverallColor = () => {
    if (overall_band_score >= 7) return 'text-green-400'
    if (overall_band_score >= 5.5) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getOverallGlow = () => {
    if (overall_band_score >= 7) return 'shadow-green-500/20'
    if (overall_band_score >= 5.5) return 'shadow-yellow-500/20'
    return 'shadow-red-500/20'
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl font-bold text-text-primary mb-2">
            Your IELTS Speaking Score
          </h1>
          <p className="text-text-secondary">
            Based on official IELTS band descriptors
          </p>
        </motion.div>

        {/* Overall Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className={`mx-auto w-40 h-40 rounded-full border-2 border-dark-border bg-dark-surface
                     flex flex-col items-center justify-center mb-10 shadow-xl ${getOverallGlow()}`}
        >
          <span className="text-text-muted text-xs uppercase tracking-wider mb-1">
            Overall Band
          </span>
          <span className={`text-5xl font-bold ${getOverallColor()}`}>
            {overall_band_score.toFixed(1)}
          </span>
        </motion.div>

        {/* Sub-scores */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <ScoreCard label="Fluency & Coherence" score={fluency_score} delay={0.3} />
          <ScoreCard label="Lexical Resource" score={lexical_resource_score} delay={0.4} />
          <ScoreCard label="Grammar Range" score={grammatical_range_score} delay={0.5} />
          <ScoreCard label="Pronunciation" score={pronunciation_score} delay={0.6} />
        </div>

        {/* Tips */}
        {personalized_tips && personalized_tips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="p-6 rounded-xl border border-dark-border bg-dark-surface mb-8"
          >
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              Personalized Tips
            </h3>
            <ul className="space-y-3">
              {personalized_tips.map((tip, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  className="flex gap-3 text-text-secondary text-sm"
                >
                  <span className="text-accent-glow mt-0.5 flex-shrink-0">•</span>
                  <span>{tip}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Restart button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center"
        >
          <button
            onClick={onRestart}
            className="px-8 py-3 rounded-xl border border-dark-border bg-dark-surface
                     hover:bg-dark-hover text-text-primary font-medium transition-colors duration-200"
          >
            Start Again
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
