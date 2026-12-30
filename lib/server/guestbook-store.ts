import { neon } from '@neondatabase/serverless'
import type { GuestbookEntry } from '@/lib/guestbook'

/** 방명록을 읽고 쓰는 유일한 곳. 방 정보(room-store)와 달리 지우지 않고 계속 둔다. */
export type GuestbookStore = {
  /** 최신순. before를 주면 그 글보다 오래된 글만 준다 */
  list(limit: number, before?: string): Promise<GuestbookEntry[]>
  add(nickname: string | null, message: string): Promise<GuestbookEntry>
}

type Row = { id: string; nickname: string | null; message: string; created_at: string | Date }
const toEntry = (row: Row): GuestbookEntry => ({
  id: row.id,
  nickname: row.nickname,
  message: row.message,
  createdAt: new Date(row.created_at).toISOString(),
})

export function neonStore(url: string): GuestbookStore {
  const sql = neon(url, { fetchOptions: { cache: 'no-store' } })

  // 표가 없으면 처음 쓸 때 만든다. 실패하면 다음 요청에서 다시 해 본다
  let table: Promise<unknown> | null = null
  const ready = () =>
    (table ??= sql`
      CREATE TABLE IF NOT EXISTS guestbook (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nickname text,
        message text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`.catch((error: unknown) => {
      table = null
      throw error
    }))

  return {
    async list(limit, before) {
      await ready()
      const rows = before
        ? await sql`SELECT id::text AS id, nickname, message, created_at FROM guestbook WHERE id < ${before}::bigint ORDER BY guestbook.id DESC LIMIT ${limit}`
        : await sql`SELECT id::text AS id, nickname, message, created_at FROM guestbook ORDER BY guestbook.id DESC LIMIT ${limit}`
      return (rows as Row[]).map(toEntry)
    },
    async add(nickname, message) {
      await ready()
      const rows = await sql`INSERT INTO guestbook (nickname, message) VALUES (${nickname}, ${message}) RETURNING id::text AS id, nickname, message, created_at`
      return toEntry(rows[0] as Row)
    },
  }
}

/** 내 컴퓨터와 자동 시험에서 쓴다. 서버를 끄면 사라진다. */
export function memoryGuestbook(): GuestbookStore {
  const entries: GuestbookEntry[] = []
  return {
    async list(limit, before) {
      return entries.filter((e) => !before || BigInt(e.id) < BigInt(before)).slice(0, limit)
    },
    async add(nickname, message) {
      const entry = { id: String(entries.length + 1), nickname, message, createdAt: new Date().toISOString() }
      entries.unshift(entry)
      return entry
    },
  }
}

// 개발 서버가 파일을 다시 읽어도 글이 남아 있게 한다
const shared = globalThis as typeof globalThis & { gwansangGuestbook?: GuestbookStore }

export function guestbookStore(): GuestbookStore {
  if (shared.gwansangGuestbook) return shared.gwansangGuestbook
  const url = process.env.DATABASE_URL?.trim()
  // 배포한 곳에서 글이 저장된 척하고 사라지지 않게 한다
  if (!url && process.env.VERCEL) throw new Error('DATABASE_URL 환경 변수가 없어요.')
  return (shared.gwansangGuestbook = url ? neonStore(url) : memoryGuestbook())
}
