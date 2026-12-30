import { EMPTY_DRAFT, type PhotoDraft } from './copy'
import type { GuestbookList, GuestbookWriteResponse } from './guestbook'
import { CLIENT_HEADER, NEED_COPY_HEADER, SEATED_HEADER, type RoomResponse, type SeatResponse } from './room-types'

/** 저장 공간이 막힌 브라우저에서도 창이 열려 있는 동안은 돌아가게 한다 */
const memory = new Map<string, string>()

function read(area: 'localStorage' | 'sessionStorage', key: string) {
  try {
    return window[area].getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}
function write(area: 'localStorage' | 'sessionStorage', key: string, value: string | null) {
  if (value === null) memory.delete(key)
  else memory.set(key, value)
  try {
    if (value === null) window[area].removeItem(key)
    else window[area].setItem(key, value)
  } catch {
    // memory에 적어 둔 것을 쓴다
  }
}
function parse<T>(text: string | null): T | null {
  try {
    return text ? (JSON.parse(text) as T) : null
  } catch {
    return null
  }
}

/** 로그인 대신 쓰는 이 브라우저의 구분 값 */
function clientId() {
  const saved = read('localStorage', 'gwansang:client')
  if (saved) return saved
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const made = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  write('localStorage', 'gwansang:client', made)
  return made
}

/** 이 폰이 들어갔던 방의 기록. copy는 사라진 내 자리를 되살릴 때 쓴다 (N7). */
export type RoomRecord = { copy?: string; seatedAt?: number }
const recordKey = (code: string) => `gwansang:room:${code}`
export const loadRecord = (code: string) => parse<RoomRecord>(read('localStorage', recordKey(code)))
export const saveRecord = (code: string, record: RoomRecord | null) => write('localStorage', recordKey(code), record && JSON.stringify(record))

/** 사진을 찍고 돌아왔을 때 화면이 새로 열려도 남아 있어야 하는 것 (N5). 사진은 넣지 않는다. */
export type RoomInput = { draft: PhotoDraft; onPhoto: boolean }
const inputKey = (code: string) => `gwansang:input:${code}`
export const loadInput = (code: string): RoomInput => parse<RoomInput>(read('sessionStorage', inputKey(code))) ?? { draft: EMPTY_DRAFT, onPhoto: false }
export const saveInput = (code: string, input: RoomInput | null) => write('sessionStorage', inputKey(code), input && JSON.stringify(input))

async function call<T>(path: string, init: RequestInit = {}, timeoutMs = 10_000): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set(CLIENT_HEADER, clientId())
  const response = await fetch(path, { ...init, headers, cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) })
  if (!response.ok) throw new Error(`${path} ${response.status}`)
  return response.json()
}
const post = (body?: unknown): RequestInit => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) })

export const createRoom = (headcount: number) => call<{ code: string }>('/api/rooms', post({ headcount }))
export function fetchRoom(code: string) {
  const record = loadRecord(code)
  const headers = new Headers()
  if (record && !record.copy) headers.set(NEED_COPY_HEADER, '1')
  if (record?.copy || record?.seatedAt) headers.set(SEATED_HEADER, '1')
  return call<RoomResponse>(`/api/rooms/${code}`, { headers })
}
export const restoreSeat = (code: string, copy: string) => call<{ ok: boolean }>(`/api/rooms/${code}/restore`, post({ copy }), 20_000)
export const closeRoom = (code: string) => call<{ ok: boolean }>(`/api/rooms/${code}/reveal`, post())

export const fetchGuestbook = (before?: string) => call<GuestbookList>(`/api/guestbook${before ? `?before=${before}` : ''}`)
export const writeGuestbook = (nickname: string, message: string) => call<GuestbookWriteResponse>('/api/guestbook', post({ nickname, message }))

export function sendPhoto(code: string, draft: PhotoDraft, photo: Blob) {
  const form = new FormData()
  form.set('name', draft.name.trim())
  for (const [id, checked] of Object.entries(draft.consents)) form.set(id, String(checked))
  form.set('photo', photo, 'photo.jpg')
  return call<SeatResponse>(`/api/rooms/${code}/seat`, { method: 'POST', body: form }, 170_000)
}
