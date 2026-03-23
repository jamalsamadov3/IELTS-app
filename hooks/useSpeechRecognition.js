'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

/**
 * Web Speech API wrapper hook
 * Foydalanuvchi nutqini real-time matnga o'giradi
 */
export function useSpeechRecognition() {
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)
  const shouldListenRef = useRef(false)

  // Brauzer qo'llab-quvvatlashini tekshirish
  const isSupported = typeof window !== 'undefined' && (
    'SpeechRecognition' in window || 'webkitSpeechRecognition' in window
  )

  // Recognition instansiyasini yaratish
  const getRecognition = useCallback(() => {
    if (recognitionRef.current) return recognitionRef.current

    if (!isSupported) return null

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognitionRef.current = recognition
    return recognition
  }, [isSupported])

  // Yozib olishni boshlash
  const start = useCallback(() => {
    setError(null)
    setTranscript('')
    shouldListenRef.current = true

    const recognition = getRecognition()
    if (!recognition) {
      setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.')
      return
    }

    let finalTranscript = ''

    recognition.onresult = (event) => {
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript + ' '
        } else {
          interimTranscript += result[0].transcript
        }
      }

      setTranscript(finalTranscript + interimTranscript)
    }

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onend = () => {
      // Agar foydalanuvchi to'xtatmagan bo'lsa, qayta boshlash
      if (shouldListenRef.current) {
        try {
          recognition.start()
        } catch (e) {
          // Allaqachon ishlayotgan bo'lsa, e'tiborsiz qoldirish
        }
      } else {
        setIsListening(false)
      }
    }

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone access and try again.')
        shouldListenRef.current = false
        setIsListening(false)
      } else if (event.error === 'no-speech') {
        // Sukut — qayta boshlash onend orqali amalga oshiriladi
      } else if (event.error !== 'aborted') {
        setError(`Speech recognition error: ${event.error}`)
      }
    }

    try {
      recognition.start()
    } catch (e) {
      setError('Could not start speech recognition.')
    }
  }, [getRecognition])

  // Yozib olishni to'xtatish
  const stop = useCallback(() => {
    shouldListenRef.current = false
    const recognition = recognitionRef.current
    if (recognition) {
      recognition.stop()
    }
    setIsListening(false)
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      shouldListenRef.current = false
      if (recognitionRef.current) {
        recognitionRef.current.stop()
        recognitionRef.current = null
      }
    }
  }, [])

  return {
    transcript,
    isListening,
    error,
    isSupported,
    start,
    stop,
  }
}
