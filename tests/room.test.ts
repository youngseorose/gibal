import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { SeatResult } from '@/lib/room-types'
import { DEFAULT_LOOK, SITUATION_IDS, SITUATION_SCENES, type SceneId } from '@/lib/room-types'
import { fallbackResult, leastUsedScene } from '@/lib/server/fallback'
import type { ReadFace } from '@/lib/server/reader-ai'
import { DAY, type Room, type Seat } from '@/lib/server/room-rules'
import { createRoomService } from '@/lib/server/room-service'
import { memoryStore, type RoomStore } from '@/lib/server/room-store'
import { lockSeat } from '@/lib/server/seat-copy'
import { SITUATIONS } from '@/lib/server/situations'

const id = (name: string) => `client-${name}`.padEnd(20, '-')
const HOST = id('host')
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const input = (name: string) => ({ name, consents: [true, true, true], photo: new Uint8Array([1]) })

/** 시험에서는 Gemini를 부르지 않고 준비된 결과를 쓴다 */
const prepared: ReadFace = async ({ readerId, situationId, used }) => ({ ok: true, result: fallbackResult(readerId, leastUsedScene(situationId, used.roles)) })

function setup(options: { read?: ReadFace; store?: RoomStore; settleMs?: number; staleMs?: number } = {}) {
  const store = options.store ?? memoryStore()
  const clock = { now: Date.now() }
  const service = createRoomService({ store, now: () => clock.now, settleMs: options.settleMs ?? 0, staleMs: options.staleMs ?? 0, read: options.read ?? prepared })
  const make = async (headcount: number) => (await service.createRoom(HOST, headcount))!.code
  const room = async (code: string) => (await store.get<Room>(`room:${code}`))!
  const phase = async (code: string, who: string) => (await service.getRoom(code, who)).view.phase
  return { store, clock, service, make, room, phase }
}

/** 밖에서 답을 정해 줄 수 있는 가짜 AI */
function manualReader() {
  const waiting: ((v: Awaited<ReturnType<ReadFace>>) => void)[] = []
  const read: ReadFace = () => new Promise((resolve) => waiting.push(resolve))
  return { read, waiting }
}
const result = (over: Partial<SeatResult> = {}): SeatResult => ({
  nickname: '섬마을 고집왕', role: '첫날부터 대장 행세할 상', basis: '눈썹 끝이 올라감', quote: '비밀대사', caption: '비밀자막', scene: 'leader', look: DEFAULT_LOOK, fallback: false, ...over,
})

test('방을 만들고 다 모이면 모두에게 같은 결과가 공개된다', async () => {
  const { service, make, phase } = setup()
  const code = await make(3)
  assert.match(code, /^\d{4}$/)
  assert.ok((await service.takeSeat(code, id('b'), input('지영'))).ok)
  assert.ok((await service.takeSeat(code, HOST, input('민수'))).ok)
  assert.equal(await phase(code, HOST), 'waiting')
  assert.ok((await service.takeSeat(code, id('c'), input('현우'))).ok)
  const views = await Promise.all([HOST, id('b'), id('c')].map((c) => service.getRoom(code, c)))
  assert.equal(views[0].view.phase, 'revealed')
  assert.deepEqual(views[1], views[0])
  assert.deepEqual(views[2], views[0])
  if (views[0].view.phase === 'revealed') {
    assert.deepEqual(views[0].view.cards.map((c) => c.name), ['민수', '지영', '현우'])
    assert.equal(new Set(views[0].view.cards.map((c) => c.role)).size, 3)
  }
  assert.ok(!JSON.stringify(views).includes('client-'), '구분 값이 새면 안 된다')
  assert.equal(await phase(code, id('stranger')), 'locked')
})

test('공개 전 응답에는 관상가와 결과가 없다', async () => {
  const { service, make, room } = setup({ read: async () => ({ ok: true, result: result() }) })
  const code = await make(3)
  await service.takeSeat(code, HOST, input('민수'))
  const text = JSON.stringify([await service.getRoom(code, HOST, { needCopy: true }), await service.getRoom(code, id('x'))])
  const { readerId, situationId } = await room(code)
  for (const secret of ['비밀대사', '비밀자막', '섬마을', '대장', 'leader', 'situation', SITUATIONS[situationId!].text, situationId!, readerId, 'client-']) assert.ok(!text.includes(secret), secret)
})

test('방마다 상황이 다르고, 모든 카드가 그 상황의 장면을 쓴다', async () => {
  const { service, store, make, room } = setup()
  const seen = new Set<string>()
  for (let i = 0; i < 80; i++) seen.add((await room(await make(2))).situationId!)
  assert.equal(seen.size, SITUATION_IDS.length)
  // 상황 값이 없는 예전 방은 무인도로 본다
  for (const situationId of [...SITUATION_IDS, undefined]) {
    const code = await make(10)
    await store.set(`room:${code}`, { ...(await room(code)), situationId }, 1000)
    for (let i = 0; i < 10; i++) assert.ok((await service.takeSeat(code, i ? id(`p${i}`) : HOST, input(`친구${i}`))).ok)
    const { view } = await service.getRoom(code, HOST)
    assert.ok(view.phase === 'revealed')
    assert.equal(view.situation, SITUATIONS[situationId ?? 'island'].text)
    const scenes: readonly SceneId[] = SITUATION_SCENES[situationId ?? 'island']
    assert.ok(view.cards.every((c) => scenes.includes(c.scene)))
    for (const card of view.cards) assert.ok(view.cards.filter((c) => c.role === card.role).length <= 2, '같은 역할은 두 명까지만')
  }
})

test('세 명이 동시에 넣기를 20번 되풀이해도 아무도 빠지지 않는다', async () => {
  await Promise.all(Array.from({ length: 20 }, async () => {
    const store = memoryStore(() => wait(Math.random() * 12))
    const { service, make } = setup({ store, settleMs: 40 })
    const code = await make(4)
    await service.takeSeat(code, HOST, input('민수'))
    const friends = ['b', 'c', 'd'].map(id)
    const seats = await Promise.all(friends.map((c, i) => service.takeSeat(code, c, input(`친구${i}`))))
    for (const [i, seat] of seats.entries()) {
      assert.ok(seat.ok)
      if ((await service.getRoom(code, friends[i])).view.phase === 'open') await service.restoreSeat(code, friends[i], seat.copy)
    }
    const { view } = await service.getRoom(code, HOST)
    assert.equal(view.phase, 'revealed')
    if (view.phase === 'revealed') assert.equal(view.cards.length, 4)
  }))
})

/** 배포한 저장소처럼 방금 쓴 값을 lag 동안 가끔 옛것으로 돌려준다. 곳마다 읽은 값(없음도)을 잠시 기억한다 */
function laggyStore(lag: number): RoomStore {
  const truth = memoryStore()
  const nodes = Array.from({ length: 3 }, () => new Map<string, { value: unknown; at: number }>())
  const node = () => nodes[Math.floor(Math.random() * nodes.length)]
  return {
    async get<T>(key: string) {
      await wait(Math.random() * 3)
      const cache = node()
      const kept = cache.get(key)
      if (kept && Date.now() - kept.at < lag) return structuredClone(kept.value) as T | null
      const value = await truth.get<T>(key)
      cache.set(key, { value, at: Date.now() })
      return value
    },
    async set(key, value, ttl) {
      await truth.set(key, value, ttl)
      node().set(key, { value: structuredClone(value), at: Date.now() })
    },
    async delete(key) {
      await truth.delete(key)
      node().set(key, { value: null, at: Date.now() })
    },
  }
}

test('저장소가 옛 값을 돌려줘도 방을 찾고, 동시에 넣은 네 명이 모두 같은 결과를 본다', async () => {
  const lag = 80
  await Promise.all(Array.from({ length: 40 }, async (_, round) => {
    const read: ReadFace = async (request) => (await wait(Math.random() * 2 * lag), prepared(request))
    const { service, make } = setup({ store: laggyStore(lag), settleMs: 6, staleMs: lag * 1.3, read })
    const code = await make(4)
    assert.equal((await service.getRoom(code, HOST)).view.phase, 'open', '방금 만든 방을 찾는다')
    const people = [HOST, ...['b', 'c', 'd'].map(id)]
    // 폰이 하는 일을 그대로 한다: 넣고, 확인하고, 자리가 없으면 사본으로 되살린다
    const views = await Promise.all(people.map(async (who, i) => {
      const seat = await service.takeSeat(code, who, input(`친구${i}`))
      assert.ok(seat.ok, `${round}번째 판 ${i}번: ${seat.ok || seat.reason}`)
      for (let tries = 0; tries < 60; tries++) {
        const { view } = await service.getRoom(code, who, { seated: true })
        if (view.phase === 'revealed') return view
        if (view.phase === 'open' || view.phase === 'full') await service.restoreSeat(code, who, seat.copy)
        else assert.ok(view.phase === 'waiting' || view.phase === 'gathering', view.phase)
        await wait(lag / 2)
      }
      return assert.fail(`${round}번째 판이 공개되지 않는다`)
    }))
    for (const view of views) assert.deepEqual(view, views[0])
    assert.deepEqual(views[0].cards.map((c) => c.name).sort(), ['친구0', '친구1', '친구2', '친구3'])
    assert.equal((await service.getRoom(code, id('stranger'))).view.phase, 'locked')
  }))
})

test('확인하고 난 뒤 덮여서 지워져도 사본으로 되살아난다', async () => {
  const { service, make, room, store, phase } = setup()
  const code = await make(4)
  await service.takeSeat(code, HOST, input('민수'))
  const mine = await service.takeSeat(code, id('b'), input('지영'))
  assert.ok(mine.ok)
  const key = `seat:${(await room(code)).id}:2`
  const before = (await store.get<Seat>(key))!
  await store.set(key, { ...before, clientId: id('c'), name: '현우' }, 100)
  assert.equal(await phase(code, id('b')), 'open')
  assert.equal(await service.restoreSeat(code, id('b'), mine.copy), true)
  assert.equal(await phase(code, id('b')), 'waiting')
  const restored = (await store.get<Seat>(key.replace(/2$/, '3')))!
  assert.deepEqual(restored, { ...before, no: 3 })
})

test('남의 사본, 다른 방의 사본, 고친 사본은 쓸 수 없다', async () => {
  const { service, make } = setup()
  const code = await make(4)
  const other = await make(4)
  const seat = await service.takeSeat(code, id('b'), input('지영'))
  assert.ok(seat.ok)
  assert.equal(await service.restoreSeat(code, id('c'), seat.copy), false)
  assert.equal(await service.restoreSeat(other, id('b'), seat.copy), false)
  assert.equal(await service.restoreSeat(code, id('b'), `A${seat.copy.slice(1)}x`), false)
  assert.equal(await service.restoreSeat(code, id('b'), ''), false)
  assert.ok(!Buffer.from(seat.copy, 'base64url').toString().includes('role'))
  assert.notEqual(lockSeat({ roomId: 'a', seat: {} as Seat }), lockSeat({ roomId: 'a', seat: {} as Seat }))
})

test('이름, 체크, 자리를 서버도 확인한다', async () => {
  const { service, make, phase } = setup()
  const code = await make(2)
  const reason = async (who: string, over: object) => {
    const r = await service.takeSeat(code, who, { ...input('지영'), ...over })
    return r.ok ? 'ok' : r.reason
  }
  assert.equal(await reason(id('b'), { consents: [true, true, false] }), 'invalid')
  assert.equal(await reason(id('b'), { name: '아홉글자가넘는이름' }), 'invalid')
  assert.equal(await reason(id('b'), { name: '  ' }), 'invalid')
  assert.equal(await reason(id('b'), {}), 'ok')
  assert.equal(await reason(id('b'), {}), 'ok', '두 번 눌러도 자리는 하나다')
  assert.equal(await phase(code, id('c')), 'full', '방장 자리는 남겨 둔다')
  assert.equal(await reason(id('c'), { name: '현우' }), 'full')
  assert.equal(await reason(HOST, {}), 'name')
  assert.equal((await service.takeSeat('0000x', id('c'), input('현우'))).ok, false)
  assert.equal(await service.createRoom(HOST, 11), null)
  assert.equal(await service.createRoom(HOST, 1), null)
})

test('빼고 공개는 사진을 넣은 방장만, 두 명부터 할 수 있다', async () => {
  const { service, make, phase } = setup()
  const code = await make(5)
  await service.takeSeat(code, id('b'), input('지영'))
  await service.takeSeat(code, id('c'), input('현우'))
  assert.equal(await service.closeRoom(code, HOST), false, '방장이 안 넣었다')
  await service.takeSeat(code, HOST, input('민수'))
  assert.equal(await service.closeRoom(code, id('b')), false)
  assert.equal(await service.closeRoom(code, HOST), true)
  assert.equal(await phase(code, id('b')), 'revealed')
  const late = await service.takeSeat(code, id('d'), input('수진'))
  assert.ok(!late.ok && late.reason === 'locked')
  const alone = await make(3)
  await service.takeSeat(alone, HOST, input('민수'))
  assert.equal(await service.closeRoom(alone, HOST), false)
})

test('닫은 뒤 얼굴 확인에 실패한 사람만 빼고 공개한다', async () => {
  const ai = manualReader()
  const { service, make, phase } = setup({ read: ai.read })
  const code = await make(5)
  const people = [HOST, id('b'), id('c')]
  const seats = []
  for (const [i, who] of people.entries()) {
    seats.push(service.takeSeat(code, who, input(`이름${i}`)))
    while (ai.waiting.length <= i) await wait(1)
  }
  ai.waiting[0]({ ok: true, result: result() })
  ai.waiting[1]({ ok: true, result: result({ nickname: '다른 이름', role: '노래만 부를 상' }) })
  await Promise.all(seats.slice(0, 2))
  await service.closeRoom(code, HOST)
  assert.equal(await phase(code, HOST), 'gathering')
  assert.equal(await phase(code, id('late')), 'full')
  ai.waiting[2]({ ok: false, reason: 'noFace' })
  assert.deepEqual(await seats[2], { ok: false, reason: 'noFace' })
  const { view } = await service.getRoom(code, HOST)
  assert.ok(view.phase === 'revealed' && view.cards.length === 2)
})

test('닫은 뒤 두 명이 안 되면 다시 연다', async () => {
  const ai = manualReader()
  const { service, make, phase } = setup({ read: ai.read })
  const code = await make(4)
  const host = service.takeSeat(code, HOST, input('민수'))
  while (ai.waiting.length < 1) await wait(1)
  const friend = service.takeSeat(code, id('b'), input('지영'))
  while (ai.waiting.length < 2) await wait(1)
  ai.waiting[0]({ ok: true, result: result() })
  await host
  await service.closeRoom(code, HOST)
  ai.waiting[1]({ ok: false, reason: 'manyFaces' })
  await friend
  assert.equal(await phase(code, HOST), 'waiting')
  assert.equal(await phase(code, id('b')), 'open')
})

test('2분 넘게 그리는 중이면 준비된 결과로 확정하고, 늦은 답은 버린다', async () => {
  const ai = manualReader()
  const { service, make, phase, clock } = setup({ read: ai.read })
  const code = await make(2)
  const host = service.takeSeat(code, HOST, input('민수'))
  while (ai.waiting.length < 1) await wait(1)
  const friend = service.takeSeat(code, id('b'), input('지영'))
  while (ai.waiting.length < 2) await wait(1)
  ai.waiting[0]({ ok: true, result: result() })
  await host
  clock.now += 119_000
  assert.equal(await phase(code, HOST), 'gathering')
  clock.now += 1_000
  const first = await service.getRoom(code, HOST)
  assert.ok(first.view.phase === 'revealed' && first.view.cards[1].fallback && first.view.cards[1].nickname === '')
  ai.waiting[1]({ ok: true, result: result({ nickname: '늦은 이름' }) })
  await friend
  assert.deepEqual(await service.getRoom(code, HOST), first)
})

test('겹친 이름과 역할은 뒷번호 것을 바꾼다', async () => {
  const { service, make } = setup({ read: async () => ({ ok: true, result: result() }) })
  const code = await make(4)
  for (const [i, who] of [HOST, id('b'), id('c'), id('d')].entries()) await service.takeSeat(code, who, input(`이름${i}`))
  const { view } = await service.getRoom(code, HOST)
  assert.ok(view.phase === 'revealed')
  assert.equal(view.cards[0].nickname, '섬마을 고집왕')
  assert.equal(new Set(view.cards.map((c) => c.role)).size, 4)
  assert.ok(view.cards.slice(1).every((c) => c.nickname === '' && c.basis === '' && c.fallback))
})

test('하루가 지나면 두 명 이상은 공개하고, 아니면 닫는다', async () => {
  const { service, make, phase, clock, room } = setup()
  const two = await make(4)
  await service.takeSeat(two, id('b'), input('지영'))
  await service.takeSeat(two, id('c'), input('현우'))
  const one = await make(4)
  await service.takeSeat(one, HOST, input('민수'))
  clock.now += DAY + 5_000
  assert.equal(await phase(two, id('b')), 'revealed')
  const saved = await room(two)
  assert.equal(saved.revealedAt, saved.createdAt + DAY)
  assert.equal(await phase(one, HOST), 'closed')
  clock.now += DAY
  assert.equal(await phase(two, id('b')), 'missing')
})
