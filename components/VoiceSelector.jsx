'use client'

import { motion } from 'framer-motion'
import { VOICES } from '@/lib/constants'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

export default function VoiceSelector({ onSelect }) {
  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Header */}
      <motion.div className="text-center mb-12" variants={cardVariants}>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 tracking-tight">
          IELTS Speaking Test
        </h1>
        <p className="text-text-secondary text-lg md:text-xl max-w-md mx-auto">
          Choose your examiner to begin the practice test
        </p>
      </motion.div>

      {/* Voice Cards */}
      <div className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl">
        {Object.entries(VOICES).map(([key, voice]) => (
          <motion.button
            key={key}
            variants={cardVariants}
            whileHover={{ scale: 1.03, borderColor: 'rgba(139, 92, 246, 0.5)' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect({ key, ...voice })}
            className="flex-1 group relative p-8 rounded-2xl border border-dark-border bg-dark-surface
                       hover:bg-dark-hover transition-colors duration-300 text-left cursor-pointer"
          >
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent/20 to-accent-dim/20
                          flex items-center justify-center mb-5 group-hover:shadow-lg
                          group-hover:shadow-accent/20 transition-shadow duration-300">
              <span className="text-2xl font-bold text-accent-glow">
                {voice.name[0]}
              </span>
            </div>

            {/* Ma'lumotlar */}
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              {voice.name}
            </h3>
            <p className="text-text-secondary text-sm">
              {voice.description}
            </p>

            {/* Hover glow */}
            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
                          transition-opacity duration-500 pointer-events-none
                          bg-gradient-to-t from-accent/5 to-transparent" />
          </motion.button>
        ))}
      </div>

      {/* Footer */}
      <motion.p
        variants={cardVariants}
        className="mt-10 text-text-muted text-sm"
      >
        5 questions · ~10 minutes · Realistic IELTS experience
      </motion.p>
    </motion.div>
  )
}
