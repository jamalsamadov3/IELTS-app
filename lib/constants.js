// ElevenLabs Voice ID'lar
// Bu placeholder ID'lar — o'zingizning ElevenLabs dashboardingizdan haqiqiy ID'larni qo'ying
export const VOICES = {
  muhammad: {
    name: 'Muhammad',
    voiceId: 'pNInz6obpgDQGcFmaJgB', // Placeholder — Adam voice
    description: 'Professional, calm English accent',
  },
  ahmad: {
    name: 'Ahmad',
    voiceId: 'ErXwobaYiN019PkySvjV', // Placeholder — Antoni voice
    description: 'Clear, confident English accent',
  },
}

// IELTS test konfiguratsiyasi
export const TOTAL_QUESTIONS = 5

// ElevenLabs model
export const TTS_MODEL = 'eleven_multilingual_v2'

// Fazalar
export const PHASES = {
  IDLE: 'idle',
  AI_SPEAKING: 'ai-speaking',
  USER_RECORDING: 'user-recording',
  PROCESSING: 'processing',
  EVALUATING: 'evaluating',
  RESULTS: 'results',
}
