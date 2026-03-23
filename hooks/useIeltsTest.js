'use client'

import { useReducer, useCallback } from 'react'
import { PHASES, TOTAL_QUESTIONS } from '@/lib/constants'

// Initial state
const initialState = {
  phase: PHASES.IDLE,
  selectedVoice: null,
  questionNumber: 0,
  conversationHistory: [],
  currentQuestion: null,
  evaluation: null,
  error: null,
  isLoading: false,
}

// Action types
const ACTIONS = {
  SELECT_VOICE: 'SELECT_VOICE',
  SET_LOADING: 'SET_LOADING',
  SET_QUESTION: 'SET_QUESTION',
  START_AI_SPEAKING: 'START_AI_SPEAKING',
  AI_DONE_SPEAKING: 'AI_DONE_SPEAKING',
  START_RECORDING: 'START_RECORDING',
  SUBMIT_ANSWER: 'SUBMIT_ANSWER',
  SET_EVALUATION: 'SET_EVALUATION',
  SET_EVALUATING: 'SET_EVALUATING',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
}

function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.SELECT_VOICE:
      return {
        ...state,
        selectedVoice: action.payload,
        phase: PHASES.PROCESSING,
        questionNumber: 1,
      }

    case ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload }

    case ACTIONS.SET_QUESTION:
      return {
        ...state,
        currentQuestion: action.payload,
        conversationHistory: [
          ...state.conversationHistory,
          { role: 'examiner', content: action.payload },
        ],
        phase: PHASES.AI_SPEAKING,
        isLoading: false,
      }

    case ACTIONS.START_AI_SPEAKING:
      return { ...state, phase: PHASES.AI_SPEAKING }

    case ACTIONS.AI_DONE_SPEAKING:
      return { ...state, phase: PHASES.USER_RECORDING }

    case ACTIONS.START_RECORDING:
      return { ...state, phase: PHASES.USER_RECORDING }

    case ACTIONS.SUBMIT_ANSWER: {
      const newHistory = [
        ...state.conversationHistory,
        { role: 'candidate', content: action.payload },
      ]
      const isLastQuestion = state.questionNumber >= TOTAL_QUESTIONS

      return {
        ...state,
        conversationHistory: newHistory,
        phase: isLastQuestion ? PHASES.EVALUATING : PHASES.PROCESSING,
        questionNumber: isLastQuestion ? state.questionNumber : state.questionNumber + 1,
        isLoading: true,
      }
    }

    case ACTIONS.SET_EVALUATING:
      return { ...state, phase: PHASES.EVALUATING, isLoading: true }

    case ACTIONS.SET_EVALUATION:
      return {
        ...state,
        evaluation: action.payload,
        phase: PHASES.RESULTS,
        isLoading: false,
      }

    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false }

    case ACTIONS.RESET:
      return { ...initialState }

    default:
      return state
  }
}

/**
 * IELTS test holatini boshqaruvchi asosiy hook
 */
export function useIeltsTest() {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Ovoz tanlash
  const selectVoice = useCallback((voice) => {
    dispatch({ type: ACTIONS.SELECT_VOICE, payload: voice })
  }, [])

  // Gemini dan keyingi savolni olish
  const fetchNextQuestion = useCallback(async (history) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true })

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, isEvaluation: false }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to get next question')
      }

      const data = await response.json()
      dispatch({ type: ACTIONS.SET_QUESTION, payload: data.response })
      return data.response
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message })
      throw err
    }
  }, [])

  // AI gapirish tugadi
  const onAiDoneSpeaking = useCallback(() => {
    dispatch({ type: ACTIONS.AI_DONE_SPEAKING })
  }, [])

  // Foydalanuvchi javobini yuborish
  const submitAnswer = useCallback((transcript) => {
    dispatch({ type: ACTIONS.SUBMIT_ANSWER, payload: transcript })
  }, [])

  // Baholash olish
  const fetchEvaluation = useCallback(async (history) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true })

    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, isEvaluation: true }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || 'Failed to get evaluation')
      }

      const data = await response.json()
      dispatch({ type: ACTIONS.SET_EVALUATION, payload: data.evaluation })
      return data.evaluation
    } catch (err) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: err.message })
      throw err
    }
  }, [])

  // Qayta boshlash
  const reset = useCallback(() => {
    dispatch({ type: ACTIONS.RESET })
  }, [])

  // Xatoni tozalash
  const clearError = useCallback(() => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: null })
  }, [])

  return {
    state,
    selectVoice,
    fetchNextQuestion,
    onAiDoneSpeaking,
    submitAnswer,
    fetchEvaluation,
    reset,
    clearError,
  }
}
