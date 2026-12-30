/** 방명록에서 화면과 서버가 함께 쓰는 타입과 값 */

export const NICKNAME_MAX = 8
/** 별 하나 안에 다 보이는 길이 */
export const MESSAGE_MAX = 80

export type GuestbookEntry = {
  id: string
  /** 적지 않으면 null */
  nickname: string | null
  message: string
  createdAt: string
}

/** more가 true면 더 오래된 글이 남아 있다 */
export type GuestbookList = { entries: GuestbookEntry[]; more: boolean }
export type GuestbookWriteResponse = { ok: true; entry: GuestbookEntry } | { ok: false; reason: 'invalid' | 'tooMany' }
