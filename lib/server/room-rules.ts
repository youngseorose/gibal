import type { ReaderId, RevealedCard, RoomView, SeatResult, SituationId } from '@/lib/room-types'
import { fallbackResult, leastUsedScene } from './fallback'

export const DAY = 24 * 60 * 60 * 1000
/** 이보다 오래 그리는 중인 자리는 준비된 결과로 확정한다 (N2) */
export const DRAWING_LIMIT = 2 * 60 * 1000
/** 닫은 뒤 사라진 자리가 되살아나기를 기다리는 시간 */
export const RESTORE_LIMIT = 2 * 60 * 1000

/** 방장은 늘 1번, 나머지는 2번부터 앉는다. 그래서 방장 자리를 따로 셀 필요가 없다. */
export const HOST_NO = 1

export type Room = {
  id: string
  code: string
  headcount: number
  hostId: string
  readerId: ReaderId
  /** 상황이 무인도 하나뿐일 때 만든 방에는 없다 */
  situationId?: SituationId
  createdAt: number
  closing: { at: number; clientIds: string[] } | null
  revealedAt: number | null
}

export const situationOf = (room: Room): SituationId => room.situationId ?? 'island'

export type Seat = {
  no: number
  clientId: string
  name: string
  startedAt: number
  /** 아직 그리는 중이면 null */
  result: SeatResult | null
}

export type RevealedSeat = RevealedCard & { clientId: string }

export type Decision =
  | { type: 'waiting' }
  | { type: 'reopen' }
  | { type: 'gathering'; partial: boolean }
  | { type: 'closed' }
  | { type: 'reveal'; seats: Seat[]; revealedAt: number }

/** 한 사람이 두 자리에 적혔으면 하나만 남긴다. 결과가 있는 자리, 번호가 앞인 자리 차례로 고른다. */
export function onePerPerson(seats: Seat[]): Seat[] {
  const best = new Map<string, Seat>()
  for (const seat of seats) {
    const other = best.get(seat.clientId)
    if (!other || (!other.result && seat.result)) best.set(seat.clientId, seat)
  }
  return seats.filter((s) => best.get(s.clientId) === s)
}

/** 그리는 중인 채 2분이 지난 자리를 준비된 결과로 채운다. 여러 폰이 함께 계산해도 답이 같다. */
export function settleSeats(room: Room, seats: Seat[], now: number): Seat[] {
  const roles = seats.flatMap((s) => (s.result ? [s.result.role] : []))
  return seats.map((seat) => {
    if (seat.result || now - seat.startedAt < DRAWING_LIMIT) return seat
    const result = fallbackResult(room.readerId, leastUsedScene(situationOf(room), roles))
    roles.push(result.role)
    return { ...seat, result }
  })
}

/** 지금 방에 일어나야 하는 일. seats는 settleSeats를 거친 것이다. */
export function decide(room: Room, seats: Seat[], now: number): Decision {
  const allReady = (list: Seat[]) => list.every((s) => s.result)

  if (now >= room.createdAt + DAY) {
    if (seats.length < 2) return { type: 'closed' }
    if (!allReady(seats)) return { type: 'gathering', partial: true }
    return { type: 'reveal', seats, revealedAt: room.createdAt + DAY }
  }

  if (room.closing) {
    const { at, clientIds } = room.closing
    const members = seats.filter((s) => clientIds.includes(s.clientId))
    const lost = members.length < clientIds.length
    if (!allReady(members) || (lost && now - at < RESTORE_LIMIT)) return { type: 'gathering', partial: true }
    return members.length < 2 ? { type: 'reopen' } : { type: 'reveal', seats: members, revealedAt: now }
  }

  if (seats.length < room.headcount) return { type: 'waiting' }
  return allReady(seats) ? { type: 'reveal', seats, revealedAt: now } : { type: 'gathering', partial: false }
}

const sameText = (text: string) => text.replace(/\s/g, '')

/** 전원의 결과를 한 덩어리로 만든다. 이름이나 역할이 겹치면 번호가 뒤인 사람 것을 바꾼다 (C2). */
export function buildReveal(room: Room, seats: Seat[]): RevealedSeat[] {
  const roles: string[] = []
  const nicknames = new Set<string>()
  return [...seats]
    .sort((a, b) => a.no - b.no)
    .map((seat) => {
      let result = seat.result ?? fallbackResult(room.readerId, leastUsedScene(situationOf(room), roles))
      const taken = roles.some((r) => sameText(r) === sameText(result.role)) || (result.nickname && nicknames.has(sameText(result.nickname)))
      if (taken) result = fallbackResult(room.readerId, leastUsedScene(situationOf(room), roles), result.look)
      roles.push(result.role)
      if (result.nickname) nicknames.add(sameText(result.nickname))
      return { ...result, no: seat.no, name: seat.name, clientId: seat.clientId }
    })
}

/** 앉을 수 있는 번호. 방장은 1번뿐이고, 친구는 2번부터다. */
export function seatNumbers(room: Room, clientId: string): number[] {
  if (clientId === room.hostId) return [HOST_NO]
  return Array.from({ length: room.headcount - 1 }, (_, i) => i + 2)
}

/** 공개 전 화면. 여기서는 관상가, 상황, 결과를 절대 넣지 않는다 (A2). */
export function viewBeforeReveal(room: Room, seats: Seat[], decision: Decision, clientId: string): RoomView {
  const isHost = clientId === room.hostId
  if (decision.type === 'closed') return { phase: 'closed' }

  if (!seats.some((s) => s.clientId === clientId)) {
    const taken = seats.map((s) => s.no)
    const hasSeat = seatNumbers(room, clientId).some((no) => !taken.includes(no))
    if (decision.type === 'gathering' || !hasSeat) return { phase: 'full' }
    return { phase: 'open', headcount: room.headcount, isHost, names: seats.map((s) => s.name) }
  }

  if (decision.type === 'gathering') return { phase: 'gathering', partial: decision.partial }
  return {
    phase: 'waiting',
    headcount: room.headcount,
    isHost,
    hostSeated: seats.some((s) => s.no === HOST_NO),
    seats: seats.map((s) => ({ no: s.no, name: s.name, status: s.result ? 'ready' : 'drawing' })),
  }
}
