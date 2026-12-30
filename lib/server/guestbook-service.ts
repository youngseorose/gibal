import { createHash } from 'node:crypto'
import { MESSAGE_MAX, NICKNAME_MAX, type GuestbookList, type GuestbookWriteResponse } from '@/lib/guestbook'
import { guestbookStore, type GuestbookStore } from './guestbook-store'
import { roomStore, type RoomStore } from './room-store'

const PAGE_SIZE = 20

/** 도배 막기. 같은 와이파이를 쓰는 친구들이 함께 걸리지 않게 넉넉히 둔다 */
export const WRITE_LIMIT = 10
export const WRITE_WINDOW_SECONDS = 10 * 60

/** 줄바꿈만 남기고 눈에 안 보이는 제어 문자를 뺀다. 저장할 수 없는 글자가 섞여 오류가 나는 것도 막는다 */
const clean = (value: unknown) => (typeof value === 'string' ? value.toWellFormed().replace(/[^\P{Cc}\n]/gu, '').trim() : '')

export function createGuestbookService({
  entries = guestbookStore(),
  counts = roomStore(),
  now = Date.now,
}: { entries?: GuestbookStore; counts?: RoomStore; now?: () => number } = {}) {
  /** IP는 알아볼 수 없게 바꿔 임시 저장 공간에만 잠깐 둔다. 글과 함께 저장하지 않는다 */
  async function tooMany(ip: string) {
    const key = `guestbook:${createHash('sha256').update(ip).digest('hex')}`
    const saved = await counts.get<{ count: number; until: number }>(key)
    const current = saved && saved.until > now() ? saved : { count: 0, until: now() + WRITE_WINDOW_SECONDS * 1000 }
    if (current.count >= WRITE_LIMIT) return true
    await counts.set(key, { ...current, count: current.count + 1 }, WRITE_WINDOW_SECONDS)
    return false
  }

  return {
    async list(before?: string): Promise<GuestbookList> {
      const found = await entries.list(PAGE_SIZE + 1, before)
      return { entries: found.slice(0, PAGE_SIZE), more: found.length > PAGE_SIZE }
    },
    async write(ip: string, input: { nickname?: unknown; message?: unknown } | null): Promise<GuestbookWriteResponse> {
      const nickname = clean(input?.nickname).replace(/\s+/g, ' ')
      const message = clean(input?.message).replace(/\n{3,}/g, '\n\n')
      if (!message || message.length > MESSAGE_MAX || nickname.length > NICKNAME_MAX) return { ok: false, reason: 'invalid' }
      if (await tooMany(ip)) return { ok: false, reason: 'tooMany' }
      return { ok: true, entry: await entries.add(nickname || null, message) }
    },
  }
}
