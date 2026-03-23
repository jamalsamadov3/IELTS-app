'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

/**
 * Audio playback hook
 * ElevenLabs API ni sinab ko'radi, agar ishlamasa brauzer SpeechSynthesis ga fallback qiladi
 */
export function useAudioPlayback() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const utteranceRef = useRef(null)

  // AudioContext va AnalyserNode yaratish
  const getAudioContext = useCallback(() => {
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }
      return audioContextRef.current
    }

    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    analyser.smoothingTimeConstant = 0.8
    analyser.connect(ctx.destination)

    audioContextRef.current = ctx
    analyserRef.current = analyser
    return ctx
  }, [])

  // Brauzer SpeechSynthesis orqali gapirish (fallback)
  const playWithBrowserTTS = useCallback((text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve()
        return
      }

      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utteranceRef.current = utterance

      // Ingliz tilida erkak ovoz tanlash
      const voices = window.speechSynthesis.getVoices()
      const englishMale = voices.find(v =>
        v.lang.startsWith('en') && v.name.toLowerCase().includes('male')
      ) || voices.find(v =>
        v.lang.startsWith('en-US') || v.lang.startsWith('en-GB')
      )

      if (englishMale) utterance.voice = englishMale
      utterance.lang = 'en-US'
      utterance.rate = 0.9
      utterance.pitch = 0.9

      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => {
        setIsPlaying(false)
        resolve()
      }
      utterance.onerror = () => {
        setIsPlaying(false)
        resolve()
      }

      window.speechSynthesis.speak(utterance)
    })
  }, [])

  // ElevenLabs orqali gapirish, ishlamasa browser TTS
  const play = useCallback(async (text, voiceId) => {
    setError(null)
    setIsPlaying(true)

    try {
      const ctx = getAudioContext()

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voiceId }),
      })

      if (!response.ok) {
        // ElevenLabs ishlamadi — brauzer TTS ga o'tish
        console.warn('ElevenLabs unavailable, using browser TTS')
        setIsPlaying(false)
        return await playWithBrowserTTS(text)
      }

      const audioBuffer = await response.arrayBuffer()
      const decodedAudio = await ctx.decodeAudioData(audioBuffer)

      if (sourceRef.current) {
        try { sourceRef.current.stop() } catch (e) { /* ignore */ }
      }

      const source = ctx.createBufferSource()
      source.buffer = decodedAudio
      source.connect(analyserRef.current)
      sourceRef.current = source

      return new Promise((resolve) => {
        source.onended = () => {
          setIsPlaying(false)
          resolve()
        }
        source.start(0)
      })
    } catch (err) {
      // Xato bo'lsa ham brauzer TTS bilan davom etamiz
      console.warn('TTS error, using browser fallback:', err.message)
      setIsPlaying(false)
      return await playWithBrowserTTS(text)
    }
  }, [getAudioContext, playWithBrowserTTS])

  // To'xtatish
  const stop = useCallback(() => {
    if (sourceRef.current) {
      try { sourceRef.current.stop() } catch (e) { /* ignore */ }
      sourceRef.current = null
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsPlaying(false)
  }, [])

  const getAnalyser = useCallback(() => {
    return analyserRef.current
  }, [])

  // Mikrofon uchun AnalyserNode
  const createMicAnalyser = useCallback(async () => {
    try {
      const ctx = getAudioContext()
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const source = ctx.createMediaStreamSource(stream)

      const micAnalyser = ctx.createAnalyser()
      micAnalyser.fftSize = 256
      micAnalyser.smoothingTimeConstant = 0.8
      source.connect(micAnalyser)

      return { analyser: micAnalyser, stream }
    } catch (err) {
      setError('Microphone access denied')
      throw err
    }
  }, [getAudioContext])

  // Cleanup
  useEffect(() => {
    return () => {
      if (sourceRef.current) {
        try { sourceRef.current.stop() } catch (e) { /* ignore */ }
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close()
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  return {
    play,
    stop,
    isPlaying,
    error,
    getAnalyser,
    createMicAnalyser,
  }
}
