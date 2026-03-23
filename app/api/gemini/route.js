import { NextResponse } from 'next/server'
import { getNextQuestion, evaluateCandidate } from '@/lib/gemini'

export async function POST(request) {
  try {
    const { messages, isEvaluation } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'messages array talab qilinadi' },
        { status: 400 }
      )
    }

    if (isEvaluation) {
      // 5 ta savol-javobdan keyin yakuniy baholash
      const evaluation = await evaluateCandidate(messages)
      return NextResponse.json({ evaluation })
    } else {
      // Keyingi savolni olish
      const response = await getNextQuestion(messages)
      return NextResponse.json({ response })
    }
  } catch (error) {
    console.error('Gemini API error:', error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
