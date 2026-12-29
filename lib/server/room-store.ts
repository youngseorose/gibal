import { getCache } from '@vercel/functions'

/** 방을 읽고 쓰는 유일한 곳. 다른 저장소로 바꾸려면 이 파일만 고친다. */
export type RoomStore = {
  get<T>(key: string): Promise<T | null>
  set(key: string, value: unknown, ttlSeconds: number): Promise<void>
  delete(key: string): Promise<void>
}

function runtimeCacheStore(): RoomStore {
  const cache = () => getCache({ namespace: 'gwansang' })
  return {
    get: async <T>(key: string) => ((await cache().get(key)) ?? null) as T | null,
    set: async (key, value, ttlSeconds) => {
      await cache().set(key, value, { ttl: ttlSeconds })
    },
    delete: async (key) => {
      await cache().delete(key)
    },
  }
}

/** 내 컴퓨터와 자동 시험에서 쓴다. 실제 저장소처럼 값을 복사해서 주고받는다. */
export function memoryStore(delay: () => Promise<void> = async () => {}): RoomStore {
  const items = new Map<string, { json: string; expiresAt: number }>()
  return {
    async get<T>(key: string) {
      await delay()
      const item = items.get(key)
      if (!item || item.expiresAt <= Date.now()) return null
      return JSON.parse(item.json) as T
    },
    async set(key, value, ttlSeconds) {
      await delay()
      items.set(key, { json: JSON.stringify(value), expiresAt: Date.now() + ttlSeconds * 1000 })
    },
    async delete(key) {
      await delay()
      items.delete(key)
    },
  }
}

// 개발 서버가 파일을 다시 읽어도 방이 남아 있게 한다
const shared = globalThis as typeof globalThis & { gwansangStore?: RoomStore }

export function roomStore(): RoomStore {
  return (shared.gwansangStore ??= process.env.VERCEL ? runtimeCacheStore() : memoryStore())
}
