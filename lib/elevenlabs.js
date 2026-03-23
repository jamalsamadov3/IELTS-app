import { TTS_MODEL } from './constants'

/**
 * ElevenLabs TTS API orqali matnni ovozga aylantirish
 * @param {string} text - Ovozga aylantiriladigan matn
 * @param {string} voiceId - ElevenLabs voice ID
 * @returns {Promise<ArrayBuffer>} - Audio ma'lumotlari
 */
export async function textToSpeech(text, voiceId) {
  const apiKey = process.env.ELEVENLABS_API_KEY

  if (!apiKey || apiKey === 'your_elevenlabs_api_key_here') {
    throw new Error('ELEVENLABS_API_KEY is not configured. Please add your API key to .env.local')
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: TTS_MODEL,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      }),
    }
  )

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`ElevenLabs API error: ${response.status} - ${error}`)
  }

  return response.arrayBuffer()
}
