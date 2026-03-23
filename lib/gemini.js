import { GoogleGenerativeAI } from '@google/generative-ai'
import { EXAMINER_SYSTEM_PROMPT, EVALUATION_SYSTEM_PROMPT } from './prompts'

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured.')
  }
  return new GoogleGenerativeAI(apiKey)
}

/**
 * Keyingi IELTS savolini olish
 * startChat o'rniga generateContent ishlatiladi — Gemini history 'user' dan boshlanishi shart
 */
export async function getNextQuestion(conversationHistory) {
  const genAI = getGenAI()
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: { role: 'system', parts: [{ text: EXAMINER_SYSTEM_PROMPT }] },
  })

  let prompt

  if (conversationHistory.length === 0) {
    // Birinchi savol
    prompt = 'Begin the IELTS Speaking test. Introduce yourself briefly and ask question 1.'
  } else {
    // Muloqot tarixini matn sifatida yuborish
    const transcript = conversationHistory
      .map(msg => `${msg.role === 'examiner' ? 'Examiner' : 'Candidate'}: ${msg.content}`)
      .join('\n\n')

    prompt = `Here is the conversation so far:\n\n${transcript}\n\nNow continue as the examiner and ask the next question.`
  }

  const result = await model.generateContent(prompt)
  return result.response.text()
}

/**
 * 5 ta savol-javobdan keyin baholash
 */
export async function evaluateCandidate(conversationHistory) {
  const genAI = getGenAI()
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: { role: 'system', parts: [{ text: EVALUATION_SYSTEM_PROMPT }] },
  })

  const transcript = conversationHistory
    .map(msg => `${msg.role === 'examiner' ? 'Examiner' : 'Candidate'}: ${msg.content}`)
    .join('\n\n')

  const result = await model.generateContent(
    `Here is the IELTS Speaking test transcript:\n\n${transcript}`
  )

  const responseText = result.response.text()

  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Could not parse evaluation response as JSON')
  }

  return JSON.parse(jsonMatch[0])
}
