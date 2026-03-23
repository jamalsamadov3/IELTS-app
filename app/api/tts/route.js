import { NextResponse } from 'next/server'
import { textToSpeech } from '@/lib/elevenlabs'

export async function POST(request) {
  try {
    const { text, voiceId } = await request.json()

    if (!text || !voiceId) {
      return NextResponse.json(
        { error: 'text va voiceId maydonlari talab qilinadi' },
        { status: 400 }
      )
    }

    const audioBuffer = await textToSpeech(text, voiceId)

    return new NextResponse(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.byteLength.toString(),
      },
    })
  } catch (error) {
    console.error('TTS API error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
