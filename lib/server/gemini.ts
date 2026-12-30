import { ApiError, GoogleGenAI } from '@google/genai'
import type { SituationId } from '@/lib/room-types'
import { answerSchema } from './prompt'

const MODEL = 'gemini-3.5-flash-lite'

export type AskInput = { prompt: string; situationId: SituationId; photo: Uint8Array; signal: AbortSignal }
/** 사진과 지시문을 보내고 답의 글을 그대로 받는다. */
export type Ask = (input: AskInput) => Promise<string | undefined>

/** 키는 서버에서만 읽는다. */
export const askGemini: Ask = async ({ prompt, situationId, photo, signal }) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  // 이름이 기록에 남는다. 배포한 곳에서 무엇을 고칠지 바로 알 수 있게 나눠 적는다
  if (!apiKey) throw Object.assign(new Error(), { name: apiKey === undefined ? 'GEMINI_API_KEY 없음' : 'GEMINI_API_KEY가 빈 값' })
  const response = await new GoogleGenAI({ apiKey }).models.generateContent({
    model: MODEL,
    contents: [{ inlineData: { mimeType: 'image/jpeg', data: Buffer.from(photo).toString('base64') } }, { text: prompt }],
    config: { responseMimeType: 'application/json', responseJsonSchema: answerSchema(situationId), abortSignal: signal },
  })
  return response.text
}

/** 1분당 한도에 걸렸거나 Google이 잠깐 붐비면 기다릴 시간(ms), 다시 불러도 소용없는 오류면 null */
export function retryDelay(error: unknown): number | null {
  if (error instanceof ApiError && error.status === 503) return 5000
  if (!(error instanceof ApiError) || error.status !== 429 || /PerDay/i.test(error.message)) return null
  const seconds = Number(/"retryDelay"\s*:\s*"([\d.]+)s"/.exec(error.message)?.[1])
  return (seconds > 0 ? seconds + 1 : 15) * 1000
}

/** 기록에 남길 말. 오류 전문에는 보낸 내용이 섞일 수 있어 종류만 적는다 (N6). */
export function errorKind(error: unknown): string {
  if (error instanceof ApiError) return `Gemini ${error.status}`
  return error instanceof Error ? error.name : 'unknown'
}
