import { randomInt, randomUUID } from 'node:crypto'
import {
  MAX_PEOPLE,
  MIN_PEOPLE,
  NAME_MAX,
  READER_IDS,
  type RoomResponse,
  type RoomView,
  type SeatFailure,
  type SeatResponse,
} from '@/lib/room-types'
import { readFace, type ReadFace } from './reader-ai'
import {
  DAY,
  HOST_NO,
  buildReveal,
  decide,
  seatNumbers,
  settleSeats,
  viewBeforeReveal,
  type RevealedSeat,
  type Room,
  type Seat,
} from './room-rules'
import { roomStore, type RoomStore } from './room-store'
import { lockSeat, unlockSeat } from './seat-copy'

/** 첫 시험에서는 상황을 무인도 하나로 둔다 (A2) */
const SITUATION = '우리가 무인도에 떨어진다면?'
/** 자리를 쓴 뒤 이만큼 기다렸다가 다시 읽어, 동시에 쓴 사람이 덮었는지 본다 */
const SETTLE_MS = 150

type Deps = { store: RoomStore; now: () => number; read: ReadFace; settleMs: number }

const roomKey = (code: string) => `room:${code}`
const seatKey = (room: Room, no: number) => `seat:${room.id}:${no}`
const resultKey = (room: Room) => `result:${room.id}`

export function createRoomService(overrides: Partial<Deps> = {}) {
  const deps: Deps = { store: roomStore(), now: Date.now, read: readFace, settleMs: SETTLE_MS, ...overrides }
  const { store, now } = deps

  const roomTtl = (room: Room) => Math.max(1, Math.ceil((room.createdAt + 2 * DAY - now()) / 1000))
  const saveRoom = (room: Room) => store.set(roomKey(room.code), room, roomTtl(room))
  const saveSeat = (room: Room, seat: Seat) => store.set(seatKey(room, seat.no), seat, roomTtl(room))
  const pause = () => new Promise((done) => setTimeout(done, deps.settleMs))

  async function loadRoom(code: string) {
    if (!/^\d{4}$/.test(code)) return null
    const room = await store.get<Room>(roomKey(code))
    return room && now() < room.createdAt + 2 * DAY ? room : null
  }

  async function loadSeats(room: Room): Promise<Seat[]> {
    const numbers = Array.from({ length: room.headcount }, (_, i) => i + 1)
    const seats = await Promise.all(numbers.map((no) => store.get<Seat>(seatKey(room, no))))
    return seats.filter((s) => s !== null)
  }

  async function createRoom(clientId: string, headcount: number): Promise<{ code: string } | null> {
    if (!Number.isInteger(headcount) || headcount < MIN_PEOPLE || headcount > MAX_PEOPLE) return null
    for (let tries = 0; tries < 30; tries++) {
      const code = String(randomInt(10_000)).padStart(4, '0')
      if (await loadRoom(code)) continue
      const room: Room = {
        id: randomUUID(),
        code,
        headcount,
        hostId: clientId,
        readerId: READER_IDS[randomInt(READER_IDS.length)],
        situation: SITUATION,
        createdAt: now(),
        closing: null,
        revealedAt: null,
      }
      await saveRoom(room)
      return { code }
    }
    throw new Error('빈 방 번호를 찾지 못했어요.')
  }

  async function revealedView(room: Room, clientId: string, known?: RevealedSeat[]): Promise<RoomView> {
    const all = known ?? (await store.get<RevealedSeat[]>(resultKey(room)))
    if (!all || now() >= (room.revealedAt ?? 0) + DAY) return { phase: 'missing' }
    if (!all.some((s) => s.clientId === clientId)) return { phase: 'locked' }
    const cards = all.map(({ clientId: _hidden, ...card }) => card)
    return { phase: 'revealed', readerId: room.readerId, situation: room.situation, cards }
  }

  /** 방을 읽고, 때가 된 일(2분 규칙, 공개, 하루 규칙)을 처리한다. */
  async function inspect(room: Room, clientId: string): Promise<{ view: RoomView; seats: Seat[] }> {
    if (room.revealedAt) return { view: await revealedView(room, clientId), seats: [] }

    const loaded = await loadSeats(room)
    const seats = settleSeats(room, loaded, now())
    await Promise.all(seats.filter((s, i) => s !== loaded[i]).map((s) => saveSeat(room, s)))

    const decision = decide(room, seats, now())
    if (decision.type === 'reveal') {
      // 동시에 확인한 다른 폰이 먼저 공개했으면 그 결과를 따른다
      const existing = await store.get<RevealedSeat[]>(resultKey(room))
      const all = existing ?? buildReveal(room, decision.seats)
      const revealed: Room = { ...room, revealedAt: decision.revealedAt }
      if (!existing) await store.set(resultKey(room), all, Math.max(1, Math.ceil((decision.revealedAt + DAY - now()) / 1000)))
      await saveRoom(revealed)
      return { view: await revealedView(revealed, clientId, all), seats }
    }
    if (decision.type === 'reopen') await saveRoom({ ...room, closing: null })
    return { view: viewBeforeReveal(room, seats, decision, clientId), seats }
  }

  async function getRoom(code: string, clientId: string, needCopy = false): Promise<RoomResponse> {
    const room = await loadRoom(code)
    if (!room) return { view: { phase: 'missing' } }
    const { view, seats } = await inspect(room, clientId)
    const mine = needCopy ? seats.find((s) => s.clientId === clientId && s.result) : undefined
    return mine ? { view, copy: lockSeat({ roomId: room.id, seat: mine }) } : { view }
  }

  /** 빈자리에 쓰고, 잠시 뒤 다시 읽어 내 것이 맞을 때만 앉은 것으로 본다 (B3). */
  async function claim(room: Room, seat: Omit<Seat, 'no'>, preferred?: number): Promise<Seat | null> {
    const numbers = seatNumbers(room, seat.clientId)
    if (preferred && numbers.includes(preferred)) numbers.unshift(preferred)
    // 서로 덮어쓴 사람들이 다시 찾을 수 있게 두 바퀴 돈다
    for (const no of [...numbers, ...numbers]) {
      if (await store.get<Seat>(seatKey(room, no))) continue
      const mine: Seat = { ...seat, no }
      await saveSeat(room, mine)
      await pause()
      const saved = await store.get<Seat>(seatKey(room, no))
      if (saved?.clientId === seat.clientId) return mine
    }
    return null
  }

  /** 닫힌 방의 명단에서 뺀다. 얼굴 확인에 실패한 사람을 2분 동안 기다리지 않기 위해서다. */
  async function leaveClosing(code: string, clientId: string) {
    const room = await loadRoom(code)
    if (!room?.closing || room.revealedAt) return
    const clientIds = room.closing.clientIds.filter((id) => id !== clientId)
    await saveRoom({ ...room, closing: { ...room.closing, clientIds } })
  }

  async function takeSeat(code: string, clientId: string, input: { name: string; consents: boolean[]; photo: Uint8Array }): Promise<SeatResponse> {
    const fail = (reason: SeatFailure): SeatResponse => ({ ok: false, reason })
    const name = input.name.trim()
    if (!name || name.length > NAME_MAX || !input.photo.length || input.consents.length !== 3 || !input.consents.every(Boolean)) return fail('invalid')

    const room = await loadRoom(code)
    if (!room) return fail('missing')
    const { view, seats } = await inspect(room, clientId)
    if (view.phase === 'missing' || view.phase === 'closed' || view.phase === 'locked' || view.phase === 'full') return fail(view.phase)
    if (view.phase !== 'open') {
      // 이미 앉아 있다. 사진은 한 번만 넣을 수 있으므로 있던 자리를 그대로 준다 (B4)
      const mine = seats.find((s) => s.clientId === clientId)
      return mine ? { ok: true, copy: lockSeat({ roomId: room.id, seat: mine }) } : fail('locked')
    }
    if (view.names.includes(name)) return fail('name')

    const seat = await claim(room, { clientId, name, startedAt: now(), result: null })
    if (!seat) return fail('full')

    // 앉는 사이에 방이 닫혔거나, 같은 이름이 앞번호에 앉았으면 물러난다
    const [latest, others] = await Promise.all([loadRoom(code), loadSeats(room)])
    const closedOut = !latest || latest.revealedAt || (latest.closing && !latest.closing.clientIds.includes(clientId))
    const sameName = others.some((s) => s.clientId !== clientId && s.name === name && s.no < seat.no)
    if (closedOut || sameName) {
      await releaseSeat(room, seat)
      return fail(closedOut ? 'full' : 'name')
    }

    const results = others.flatMap((s) => (s.result ? [s.result] : []))
    const answer = await deps.read({
      photo: input.photo,
      readerId: room.readerId,
      used: { nicknames: results.map((r) => r.nickname).filter(Boolean), roles: results.map((r) => r.role), scenes: results.map((r) => r.scene) },
    })
    if (!answer.ok) {
      await releaseSeat(room, seat)
      await leaveClosing(code, clientId)
      return fail(answer.reason)
    }

    const done: Seat = { ...seat, result: answer.result }
    const current = await store.get<Seat>(seatKey(room, seat.no))
    if (current?.clientId === clientId) {
      // 2분이 지나 이미 확정됐으면 늦게 온 답은 버린다 (N2)
      const kept = current.result ? current : done
      if (kept === done) await saveSeat(room, done)
      return { ok: true, copy: lockSeat({ roomId: room.id, seat: kept }) }
    }
    // 그리는 사이 자리가 지워졌다. 바로 다시 앉고, 안 되면 폰이 사본으로 되살린다 (N7)
    const again = await claim(room, done)
    return { ok: true, copy: lockSeat({ roomId: room.id, seat: again ?? done }) }
  }

  async function releaseSeat(room: Room, seat: Seat) {
    const current = await store.get<Seat>(seatKey(room, seat.no))
    if (current?.clientId === seat.clientId) await store.delete(seatKey(room, seat.no))
  }

  /** 사본으로 사라진 자리를 되살린다. 되살릴 수 없는 사본이면 false. */
  async function restoreSeat(code: string, clientId: string, text: string): Promise<boolean> {
    const copy = unlockSeat(text)
    const room = await loadRoom(code)
    if (!room || !copy || copy.roomId !== room.id || copy.seat.clientId !== clientId) return false
    if (room.revealedAt) return false
    if (room.closing && !room.closing.clientIds.includes(clientId)) return false
    const seats = await loadSeats(room)
    if (seats.some((s) => s.clientId === clientId)) return true
    return (await claim(room, copy.seat, copy.seat.no)) !== null
  }

  /** 방장이 자리를 닫는다 (D2). */
  async function closeRoom(code: string, clientId: string): Promise<boolean> {
    const room = await loadRoom(code)
    if (!room || room.hostId !== clientId || room.revealedAt) return false
    if (room.closing) return true
    const seats = await loadSeats(room)
    if (seats.length < 2 || !seats.some((s) => s.no === HOST_NO)) return false
    await saveRoom({ ...room, closing: { at: now(), clientIds: seats.map((s) => s.clientId) } })
    return true
  }

  return { createRoom, getRoom, takeSeat, restoreSeat, closeRoom }
}
