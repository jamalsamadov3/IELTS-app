'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import VoiceSelector from '@/components/VoiceSelector'
import SpeakingInterface from '@/components/SpeakingInterface'

export default function Home() {
  const [selectedVoice, setSelectedVoice] = useState(null)
  const [testStarted, setTestStarted] = useState(false)

  const handleVoiceSelect = (voice) => {
    setSelectedVoice(voice)
    setTestStarted(true)
  }

  const handleRestart = () => {
    setSelectedVoice(null)
    setTestStarted(false)
  }

  return (
    <main className="min-h-screen">
      <AnimatePresence mode="wait">
        {!testStarted ? (
          <motion.div
            key="selector"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <VoiceSelector onSelect={handleVoiceSelect} />
          </motion.div>
        ) : (
          <motion.div
            key="test"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SpeakingInterface
              voice={selectedVoice}
              onRestart={handleRestart}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
