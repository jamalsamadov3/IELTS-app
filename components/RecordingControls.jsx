'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function RecordingControls({ isRecording, onDone, transcript }) {
  const [seconds, setSeconds] = useState(0)

  // Taymer
  useEffect(() => {
    if (!isRecording) {
      setSeconds(0)
      return
    }

    const interval = setInterval(() => {
      setSeconds(s => s + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [isRecording])

  const formatTime = (s) => {
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Transcript preview */}
      {isRecording && transcript && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="max-w-xl w-full px-4"
        >
          <p className="text-text-secondary text-sm italic text-center line-clamp-3">
            "{transcript}"
          </p>
        </motion.div>
      )}

      <div className="flex items-center gap-6">
        {/* Recording indicator va taymer */}
        {isRecording && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3"
          >
            {/* Pulsing dot */}
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <span className="text-text-secondary text-sm font-mono">
              {formatTime(seconds)}
            </span>
          </motion.div>
        )}

        {/* Done tugmasi */}
        {isRecording && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDone}
            className="px-8 py-3 rounded-xl bg-accent hover:bg-accent-dim text-white font-medium
                     transition-colors duration-200 shadow-lg shadow-accent/20"
          >
            Done Speaking
          </motion.button>
        )}
      </div>
    </div>
  )
}
