import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import type { Seat } from './room-rules'

/** 폰에 맡기는 자리의 사본. 서버만 열 수 있어서 공개 전에 결과를 미리 볼 수 없다 (N7). */
export type SeatCopy = { roomId: string; seat: Seat }

function key() {
  const secret = process.env.SEAT_SECRET
  if (!secret && process.env.NODE_ENV === 'production') throw new Error('SEAT_SECRET 환경 변수가 없어요.')
  return createHash('sha256').update(secret ?? 'gwansang-development-only').digest()
}

export function lockSeat(copy: SeatCopy): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  const body = Buffer.concat([cipher.update(JSON.stringify(copy), 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url')
}

/** 우리가 만든 사본이 아니면 null */
export function unlockSeat(text: string): SeatCopy | null {
  const secret = key()
  try {
    const raw = Buffer.from(text, 'base64url')
    const decipher = createDecipheriv('aes-256-gcm', secret, raw.subarray(0, 12), { authTagLength: 16 })
    decipher.setAuthTag(raw.subarray(12, 28))
    return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8'))
  } catch {
    return null
  }
}
