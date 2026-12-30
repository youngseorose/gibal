import { randomInt } from 'node:crypto'
import { DEFAULT_LOOK, LOOK_VALUES, SITUATION_SCENES, type Look, type ReaderId, type SceneId, type SeatResult, type SituationId } from '@/lib/room-types'
import { FALLBACK_ROLES, fallbackResult } from './fallback'
import { askGemini, errorKind, retryDelay, type Ask } from './gemini'
import { buildPrompt } from './prompt'
import { hasBannedWords } from './word-filter'

export type ReadInput = {
  photo: Uint8Array
  readerId: ReaderId
  situationId: SituationId
  used: { nicknames: string[]; roles: string[]; scenes: SceneId[] }
}
export type ReadOutput = { ok: true; result: SeatResult } | { ok: false; reason: 'noFace' | 'manyFaces' }
export type ReadFace = (input: ReadInput) => Promise<ReadOutput>

/** 한 번 부르고 기다리는 시간 */
const CALL_LIMIT = 60_000
/** 다시 부르기까지 합친 시간. 2분 규칙(N2)보다 먼저 끝나야 한다 */
const TOTAL_LIMIT = 110_000

/** 지시문에 적은 길이보다 조금 넉넉하게 받는다. 이보다 길면 카드가 넘칠 수 있다 */
const MAX_LENGTH = { basis: 20, role: 24, nickname: 12, quote: 90, caption: 26 } as const
type TextKey = keyof typeof MAX_LENGTH
const TEXT_KEYS = Object.keys(MAX_LENGTH) as TextKey[]

type Deps = { ask: Ask; now: () => number; sleep: (ms: number) => Promise<void>; log: (reason: string) => void }

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const oneOf = <T extends string>(values: readonly T[], value: unknown): T | undefined => values.find((v) => v === value)

/** 목록에 없는 생김새는 기본값으로 바꾼다 (C5). */
function checkLook(value: unknown): Look {
  const look = isObject(value) ? value : {}
  return {
    hair: oneOf(LOOK_VALUES.hair, look.hair) ?? DEFAULT_LOOK.hair,
    hairColor: oneOf(LOOK_VALUES.hairColor, look.hairColor) ?? DEFAULT_LOOK.hairColor,
    glasses: typeof look.glasses === 'boolean' ? look.glasses : DEFAULT_LOOK.glasses,
    brow: oneOf(LOOK_VALUES.brow, look.brow) ?? DEFAULT_LOOK.brow,
    eyes: oneOf(LOOK_VALUES.eyes, look.eyes) ?? DEFAULT_LOOK.eyes,
    mouth: oneOf(LOOK_VALUES.mouth, look.mouth) ?? DEFAULT_LOOK.mouth,
  }
}

/** 방에서 가장 덜 나온 장면. 준비된 역할이 이미 나온 장면은 되도록 피한다. */
function freeScene(all: readonly SceneId[], { scenes, roles }: ReadInput['used']): SceneId {
  const count = (scene: SceneId) => scenes.filter((s) => s === scene).length + roles.filter((r) => r === FALLBACK_ROLES[scene].role).length
  return all.reduce((best, scene) => (count(scene) < count(best) ? scene : best))
}

/**
 * AI에게 보여줄 장면. 방에서 가장 덜 나온 것만 남긴다. 안 나온 것부터 고르라고 부탁만 하면 잘 지키지 않는다.
 * AI가 앞의 것을 자주 골라서 차례도 섞는다.
 */
function scenesToOffer(all: readonly SceneId[], used: SceneId[]): SceneId[] {
  const count = (scene: SceneId) => used.filter((s) => s === scene).length
  const least = Math.min(...all.map(count))
  const scenes = all.filter((scene) => count(scene) === least)
  for (let i = scenes.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[scenes[i], scenes[j]] = [scenes[j], scenes[i]]
  }
  return scenes
}

/** 얼굴을 읽는 함수를 만든다. AI가 어떻게 실패해도 준비된 결과를 돌려준다 (C4). */
export function createReader(overrides: Partial<Deps> = {}): ReadFace {
  const { ask, now, sleep, log }: Deps = {
    ask: askGemini,
    now: Date.now,
    sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
    log: (reason) => console.warn(`준비된 결과로 대신함: ${reason}`),
    ...overrides,
  }

  /** 1분당 한도에 걸렸거나 Google이 붐빌 때만 기다렸다가 한 번 더 부른다. */
  async function askWithRetry(prompt: string, { photo, situationId }: ReadInput) {
    const deadline = now() + TOTAL_LIMIT
    const call = () => ask({ prompt, situationId, photo, signal: AbortSignal.timeout(Math.max(1, Math.min(CALL_LIMIT, deadline - now()))) })
    try {
      return await call()
    } catch (error) {
      const delay = retryDelay(error)
      if (delay === null || now() + delay >= deadline) throw error
      await sleep(delay)
      return await call()
    }
  }

  return async (input) => {
    const { readerId, situationId, used } = input
    const all: readonly SceneId[] = SITUATION_SCENES[situationId]
    const instead = (reason: string, look?: Look): ReadOutput => {
      log(reason)
      return { ok: true, result: fallbackResult(readerId, freeScene(all, used), look) }
    }

    let answer: unknown
    try {
      answer = JSON.parse((await askWithRetry(buildPrompt({ readerId, situationId, scenes: scenesToOffer(all, used.scenes), used }), input)) ?? '')
    } catch (error) {
      return instead(errorKind(error))
    }
    if (!isObject(answer)) return instead('답의 형식')
    if (answer.face === 'none') return { ok: false, reason: 'noFace' }
    if (answer.face === 'many') return { ok: false, reason: 'manyFaces' }
    if (answer.face !== 'one') return instead('답의 형식')

    const look = checkLook(answer.look)
    const raw = answer
    const text = Object.fromEntries(TEXT_KEYS.map((key) => [key, typeof raw[key] === 'string' ? raw[key].trim() : ''])) as Record<TextKey, string>
    const badLength = TEXT_KEYS.find((key) => !text[key] || text[key].length > MAX_LENGTH[key])
    if (badLength) return instead(`${badLength} 길이`, look)
    if (!text.role.endsWith('상')) return instead('역할의 끝말', look)
    if (TEXT_KEYS.some((key) => hasBannedWords(text[key]))) return instead('금지 표현', look)

    return { ok: true, result: { ...text, scene: oneOf(all, answer.scene) ?? freeScene(all, used), look, fallback: false } }
  }
}

export const readFace = createReader()
