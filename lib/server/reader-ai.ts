import type { ReaderId, SceneId, SeatResult } from '@/lib/room-types'
import { fallbackResult, leastUsedScene } from './fallback'

export type ReadInput = {
  photo: Uint8Array
  readerId: ReaderId
  used: { nicknames: string[]; roles: string[]; scenes: SceneId[] }
}
export type ReadOutput = { ok: true; result: SeatResult } | { ok: false; reason: 'noFace' | 'manyFaces' }
export type ReadFace = (input: ReadInput) => Promise<ReadOutput>

/** 4단계에서 Gemini를 연결할 곳. 그 전까지는 사진을 어디로도 보내지 않고 준비된 결과를 준다. */
export const readFace: ReadFace = async ({ readerId, used }) => ({
  ok: true,
  result: fallbackResult(readerId, leastUsedScene(used.roles)),
})
