import { randomInt, randomUUID } from 'node:crypto'
import {
  MAX_PEOPLE,
  MIN_PEOPLE,
  NAME_MAX,
  READER_IDS,
  SITUATION_IDS,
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
  onePerPerson,
  seatNumbers,
  settleSeats,
  situationOf,
  viewBeforeReveal,
  type RevealedSeat,
  type Room,
  type Seat,
} from './room-rules'
import { roomStore, type RoomStore } from './room-store'
import { lockSeat, unlockSeat } from './seat-copy'
import { SITUATIONS } from './situations'

/** 자리를 쓴 뒤 이만큼 기다렸다가 다시 읽어, 동시에 쓴 사람이 덮었는지 본다 */
const SETTLE_MS = 150
/**
 * 쓴 값이 모든 곳에서 보일 때까지 걸리는 시간. Vercel Runtime Cache는 방금 쓴 값을 가끔 옛것으로 돌려준다.
 * 2026년 12월 30일에 재 보니 길어야 1.9초였다. 되돌릴 수 없는 답(방 없음, 자리 없음)은 이만큼 다시 읽어 본 뒤에 준다.
 */
const STALE_MS = 2500
const STALE_STEPS = 8

type Deps = { store: RoomStore; now: () => number; read: ReadFace; settleMs: number; staleMs: number }

const roomKey = (code: string) => `room:${code}`
const seatKey = (room: Room, no: number) => `seat:${room.id}:${no}`
const resultKey = (room: Room) => `result:${room.id}`

export function createRoomService(overrides: Partial<Deps> = {}) {
  const deps: Deps = { store: roomStore(), now: Date.now, read: readFace, settleMs: SETTLE_MS, staleMs: STALE_MS, ...overrides }
  const { store, now } = deps

  const roomTtl = (room: Room) => Math.max(1, Math.ceil((room.createdAt + 2 * DAY - now()) / 1000))
  const saveRoom = (room: Room) => store.set(roomKey(room.code), room, roomTtl(room))
  const saveSeat = (room: Room, seat: Seat) => store.set(seatKey(room, seat.no), seat, roomTtl(room))
  const pause = () => new Promise((done) => setTimeout(done, deps.settleMs))

  /** 믿을 만한 값이 나올 때까지 다시 읽는다. 끝까지 안 나오면 마지막 값을 준다. */
  async function readUntil<T>(read: () => Promise<T>, trusted: (value: T) => boolean): Promise<T> {
    let value = await read()
    for (let step = 0; deps.staleMs && step < STALE_STEPS && !trusted(value); step++) {
      await new Promise((done) => setTimeout(done, deps.staleMs / STALE_STEPS))
      value = await read()
    }
    return value
  }

  async function peekRoom(code: string) {
    const room = await store.get<Room>(roomKey(code))
    return room && now() < room.createdAt + 2 * DAY ? room : null
  }

  async function loadRoom(code: string) {
    return /^\d{4}$/.test(code) ? readUntil(() => peekRoom(code), (room) => room !== null) : null
  }

  async function loadSeats(room: Room): Promise<Seat[]> {
    const numbers = Array.from({ length: room.headcount }, (_, i) => i + 1)
    const seats = await Promise.all(numbers.map((no) => store.get<Seat>(seatKey(room, no))))
    return onePerPerson(seats.filter((s) => s !== null))
  }

  async function createRoom(clientId: string, headcount: number): Promise<{ code: string } | null> {
    if (!Number.isInteger(headcount) || headcount < MIN_PEOPLE || headcount > MAX_PEOPLE) return null
    for (let tries = 0; tries < 30; tries++) {
      const code = String(randomInt(10_000)).padStart(4, '0')
      if (await peekRoom(code)) continue
      const room: Room = {
        id: randomUUID(),
        code,
        headcount,
        hostId: clientId,
        readerId: READER_IDS[randomInt(READER_IDS.length)],
        situationId: SITUATION_IDS[randomInt(SITUATION_IDS.length)],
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
    const all = known ?? (await readUntil(() => store.get<RevealedSeat[]>(resultKey(room)), (saved) => saved !== null))
    if (!all || now() >= (room.revealedAt ?? 0) + DAY) return { phase: 'missing' }
    if (!all.some((s) => s.clientId === clientId)) return { phase: 'locked' }
    const cards = all.map(({ clientId: _hidden, ...card }) => card)
    return { phase: 'revealed', readerId: room.readerId, situation: SITUATIONS[situationOf(room)].text, cards }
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

  /** seated는 폰이 이미 앉은 줄 아는지다. 그러면 자리가 안 보여도 바로 믿지 않는다. */
  async function getRoom(code: string, clientId: string, { needCopy = false, seated = false } = {}): Promise<RoomResponse> {
    let room = await loadRoom(code)
    if (!room) return { view: { phase: 'missing' } }
    const { view, seats } = await readUntil(
      async () => {
        room = (await peekRoom(code)) ?? room!
        return inspect(room, clientId)
      },
      ({ view: { phase } }) => phase !== 'closed' && phase !== 'full' && !(seated && phase === 'open'),
    )
    const mine = needCopy ? seats.find((s) => s.clientId === clientId && s.result) : undefined
    return mine ? { view, copy: lockSeat({ roomId: room.id, seat: mine }) } : { view }
  }

  /**
   * 빈자리에 쓰고, 잠시 뒤 다시 읽어 남이 덮지 않았으면 앉은 것으로 본다 (B3).
   * 이미 내 자리가 있으면 그 자리를 쓰고, 거기 확정된 결과가 있으면 바꾸지 않는다 (N2).
   */
  async function claim(room: Room, seat: Omit<Seat, 'no'>, preferred?: number): Promise<Seat | null> {
    const allowed = seatNumbers(room, seat.clientId)
    const tryOnce = async () => {
      const seats = await loadSeats(room)
      const own = seats.find((s) => s.clientId === seat.clientId)?.no
      for (const no of new Set([own, preferred, ...allowed])) {
        if (!no || !allowed.includes(no)) continue
        const there = await store.get<Seat>(seatKey(room, no))
        // 두 자리에 적힌 사람의 남는 자리는 빈자리로 본다
        const spare = there && seats.some((s) => s.clientId === there.clientId && s.no !== no)
        if (there && there.clientId !== seat.clientId && !spare) continue
        const result = (there?.clientId === seat.clientId && there.result) || seat.result
        const mine: Seat = { ...seat, no, result }
        await saveSeat(room, mine)
        await pause()
        // 아직 안 보이는 것(null)은 덮인 것이 아니다. 정말 지워졌으면 폰이 사본으로 되살린다 (N7)
        const saved = await store.get<Seat>(seatKey(room, no))
        if (!saved || saved.clientId === seat.clientId) return mine
      }
      return null
    }
    // 서로 덮어쓴 사람들이 다시 찾을 수 있게 적어도 두 번 돈다
    return (await tryOnce()) ?? readUntil(tryOnce, (mine) => mine !== null)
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
      situationId: situationOf(room),
      used: { nicknames: results.map((r) => r.nickname).filter(Boolean), roles: results.map((r) => r.role), scenes: results.map((r) => r.scene) },
    })
    if (!answer.ok) {
      await releaseSeat(room, seat)
      await leaveClosing(code, clientId)
      return fail(answer.reason)
    }

    // 그리는 사이 남이 덮었으면 다른 자리로 옮기고, 안 되면 폰이 사본으로 되살린다 (N7).
    // 2분이 지나 이미 확정됐으면 늦게 온 답은 버린다 (N2)
    const done: Seat = { ...seat, result: answer.result }
    const kept = await claim(room, done, seat.no)
    return { ok: true, copy: lockSeat({ roomId: room.id, seat: kept ?? done }) }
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
