'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import QuestionDisplay from './QuestionDisplay'
import WaveformVisualizer from './WaveformVisualizer'
import RecordingControls from './RecordingControls'
import LoadingScreen from './LoadingScreen'
import ResultsScreen from './ResultsScreen'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'
import { useAudioPlayback } from '@/hooks/useAudioPlayback'
import { useIeltsTest } from '@/hooks/useIeltsTest'
import { PHASES } from '@/lib/constants'

export default function SpeakingInterface({ voice, onRestart }) {
  const {
    state,
    selectVoice,
    fetchNextQuestion,
    onAiDoneSpeaking,
    submitAnswer,
    fetchEvaluation,
    reset,
    clearError,
  } = useIeltsTest()

  const { transcript, isListening, start: startListening, stop: stopListening, isSupported, error: speechError } = useSpeechRecognition()
  const { play, stop: stopAudio, isPlaying, error: audioError, getAnalyser, createMicAnalyser } = useAudioPlayback()

  const [currentAnalyser, setCurrentAnalyser] = useState(null)
  const micStreamRef = useRef(null)
  const hasStartedRef = useRef(false)

  // Test boshlash — ovoz tanlanganda
  useEffect(() => {
    if (voice && !hasStartedRef.current) {
      hasStartedRef.current = true
      selectVoice(voice)
    }
  }, [voice, selectVoice])

  // Faza o'zgarganda mos harakatlarni bajarish
  useEffect(() => {
    const runPhaseActions = async () => {
      try {
        if (state.phase === PHASES.PROCESSING && state.questionNumber > 0) {
          // Keyingi savolni olish
          const question = await fetchNextQuestion(state.conversationHistory)

          // TTS orqali o'qish
          if (question && voice) {
            setCurrentAnalyser(getAnalyser())
            await play(question, voice.voiceId)
            onAiDoneSpeaking()
          }
        }

        if (state.phase === PHASES.USER_RECORDING) {
          // Mikrofonni yoqish va waveform uchun analyser olish
          try {
            const { analyser, stream } = await createMicAnalyser()
            setCurrentAnalyser(analyser)
            micStreamRef.current = stream
          } catch (e) {
            // Mikrofon ruxsati yo'q — baribir davom etamiz
          }
          startListening()
        }

        if (state.phase === PHASES.EVALUATING) {
          // Baholashni olish
          await fetchEvaluation(state.conversationHistory)
        }
      } catch (err) {
        console.error('Phase action error:', err)
      }
    }

    runPhaseActions()
  }, [state.phase, state.questionNumber]) // eslint-disable-line react-hooks/exhaustive-deps

  // Javob berish tugmasi bosilganda
  const handleDone = useCallback(() => {
    stopListening()

    // Mikrofon stream'ni to'xtatish
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop())
      micStreamRef.current = null
    }

    setCurrentAnalyser(null)

    const answer = transcript.trim() || '(No response detected)'
    submitAnswer(answer)
  }, [transcript, stopListening, submitAnswer])

  // Qayta boshlash
  const handleRestart = useCallback(() => {
    stopListening()
    stopAudio()
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop())
      micStreamRef.current = null
    }
    hasStartedRef.current = false
    reset()
    onRestart()
  }, [stopListening, stopAudio, reset, onRestart])

  // Brauzer qo'llab-quvvatlamaslik xabari
  if (!isSupported) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="p-8 rounded-2xl border border-dark-border bg-dark-surface max-w-md text-center">
          <h2 className="text-xl font-semibold text-text-primary mb-3">
            Browser Not Supported
          </h2>
          <p className="text-text-secondary mb-6">
            Speech recognition is not supported in your browser. Please use Google Chrome or Microsoft Edge for the best experience.
          </p>
          <button
            onClick={handleRestart}
            className="px-6 py-2.5 rounded-xl border border-dark-border hover:bg-dark-hover
                     text-text-primary font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // Xato xabari
  const error = state.error || speechError || audioError
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="p-8 rounded-2xl border border-red-500/20 bg-dark-surface max-w-md text-center">
          <h2 className="text-xl font-semibold text-red-400 mb-3">
            Something went wrong
          </h2>
          <p className="text-text-secondary mb-6 text-sm">
            {error}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => { clearError(); handleRestart() }}
              className="px-6 py-2.5 rounded-xl border border-dark-border hover:bg-dark-hover
                       text-text-primary font-medium transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Baholash holati
  if (state.phase === PHASES.EVALUATING) {
    return <LoadingScreen />
  }

  // Natijalar
  if (state.phase === PHASES.RESULTS) {
    return <ResultsScreen evaluation={state.evaluation} onRestart={handleRestart} />
  }

  // Asosiy test interfeysi
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-4"
    >
      <div className="w-full max-w-3xl">
        {/* Savol ko'rsatish */}
        <QuestionDisplay
          questionNumber={state.questionNumber}
          questionText={state.currentQuestion}
          phase={state.phase}
        />

        {/* Waveform */}
        <div className="my-10">
          <WaveformVisualizer
            analyserNode={currentAnalyser}
            isActive={state.phase === PHASES.AI_SPEAKING || state.phase === PHASES.USER_RECORDING}
          />
        </div>

        {/* Boshqaruv */}
        <RecordingControls
          isRecording={state.phase === PHASES.USER_RECORDING}
          onDone={handleDone}
          transcript={transcript}
        />

        {/* Loading holati */}
        <AnimatePresence>
          {state.isLoading && state.phase === PHASES.PROCESSING && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center mt-8"
            >
              <div className="flex gap-2 justify-center">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-accent/50"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
