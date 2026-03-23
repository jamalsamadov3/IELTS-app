'use client'

import { motion } from 'framer-motion'

export default function ScoreCard({ label, score, delay = 0 }) {
  // Baho rangini aniqlash
  const getColor = (score) => {
    if (score >= 7) return 'text-green-400'
    if (score >= 5.5) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getBgColor = (score) => {
    if (score >= 7) return 'from-green-500/10 to-transparent'
    if (score >= 5.5) return 'from-yellow-500/10 to-transparent'
    return 'from-red-500/10 to-transparent'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="relative p-5 rounded-xl border border-dark-border bg-dark-surface overflow-hidden"
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b ${getBgColor(score)} pointer-events-none`} />

      <div className="relative">
        <p className="text-text-secondary text-sm mb-2">{label}</p>
        <p className={`text-3xl font-bold ${getColor(score)}`}>
          {score.toFixed(1)}
        </p>
      </div>
    </motion.div>
  )
}
