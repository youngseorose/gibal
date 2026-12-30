import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { ApiError } from '@google/genai'
import { DEFAULT_LOOK, MAX_PEOPLE, READER_IDS, SCENE_VALUES, SITUATION_IDS, SITUATION_SCENES, type SceneId, type SituationId } from '@/lib/room-types'
import { FALLBACK_ROLES, fallbackResult, leastUsedScene } from '@/lib/server/fallback'
import type { Ask } from '@/lib/server/gemini'
import { answerSchema, buildPrompt } from '@/lib/server/prompt'
import { createReader, type ReadInput } from '@/lib/server/reader-ai'
import { createRoomService } from '@/lib/server/room-service'
import { memoryStore } from '@/lib/server/room-store'
import { hasBannedWords } from '@/lib/server/word-filter'

const ISLAND: readonly SceneId[] = SITUATION_SCENES.island

const good = {
  face: 'one', basis: '눈썹이 곧음', scene: 'fire', role: '마른 장작만 세고 있을 상', nickname: '장작 감별사',
  quote: '눈썹이 곧구나. 사흘 동안 장작만 고르다 해가 질 상이다.', caption: '이 장작은 느낌이 없어',
  look: { hair: 'long', hairColor: 'brown', glasses: true, brow: 'straight', eyes: 'long', mouth: 'tight' },
}
const input = (used: Partial<ReadInput['used']> = {}, situationId: SituationId = 'island'): ReadInput => ({ photo: new Uint8Array([1]), readerId: 'dosa', situationId, used: { nicknames: [], roles: [], scenes: [], ...used } })

function setup(ask: Ask) {
  const logs: string[] = []
  const clock = { now: 0 }
  const read = createReader({ ask, now: () => clock.now, sleep: async (ms) => void (clock.now += ms), log: (reason) => logs.push(reason) })
  const result = async (used?: Partial<ReadInput['used']>) => {
    const answer = await read(input(used))
    assert.ok(answer.ok)
    return answer.result
  }
  return { read, result, logs, clock }
}
const says = (over: object = {}): Ask => async () => JSON.stringify({ ...good, ...over })
const tooMany = (detail: string) => new ApiError({ status: 429, message: detail })

test('AI의 답을 그대로 결과로 쓴다', async () => {
  const { face: _face, ...expected } = good
  assert.deepEqual(await setup(says()).result(), { ...expected, fallback: false })
})

test('얼굴이 없거나 여러 명이면 그렇게 알린다', async () => {
  assert.deepEqual(await setup(says({ face: 'none', role: '' })).read(input()), { ok: false, reason: 'noFace' })
  assert.deepEqual(await setup(says({ face: 'many', role: '' })).read(input()), { ok: false, reason: 'manyFaces' })
})

test('목록에 없는 생김새와 장면은 기본값으로 바꾼다', async () => {
  const odd = await setup(says({ scene: 'volcano', look: { hair: 'mohawk', hairColor: 'brown', glasses: 'yes' } })).result({ scenes: ['leader'] })
  assert.deepEqual(odd.look, { ...DEFAULT_LOOK, hairColor: 'brown' })
  assert.ok(ISLAND.includes(odd.scene) && odd.scene !== 'leader')
  // 다른 상황의 장면을 골라도 지금 상황의 것으로 바꾼다
  assert.ok(ISLAND.includes((await setup(says({ scene: 'chef' })).result()).scene))
  assert.deepEqual((await setup(says({ look: null })).result()).look, DEFAULT_LOOK)
})

test('쓸 수 없는 답은 준비된 결과로 바꾸고 생김새는 살린다', async () => {
  for (const over of [{ role: '장작 세는 사람' }, { quote: '가'.repeat(91) }, { nickname: '' }, { caption: 3 }, { quote: '피부가 좋구나. 대장이 될 상이다.' }]) {
    const { result, logs } = setup(says(over))
    const instead = await result()
    assert.equal(instead.fallback, true, JSON.stringify(over))
    assert.deepEqual(instead.look, good.look)
    assert.equal(logs.length, 1)
    assert.ok(!logs[0].includes('상이다'), '기록에 답을 남기면 안 된다')
  }
  for (const text of ['', '{', '[]', 'null', '{"face":"maybe"}']) assert.equal((await setup(async () => text).result()).fallback, true, text)
})

test('AI가 실패하면 준비된 결과를 주고, 한도에 걸리거나 붐빌 때만 한 번 더 부른다', async () => {
  const run = async (errors: unknown[]) => {
    let calls = 0
    const { result, clock } = setup(async () => {
      const error = errors[calls++]
      if (error) throw error
      return JSON.stringify(good)
    })
    return { fallback: (await result()).fallback, calls, waited: clock.now }
  }
  const minute = tooMany('{"quotaId":"GenerateRequestsPerMinute","retryDelay":"7s"}')
  assert.deepEqual(await run([minute]), { fallback: false, calls: 2, waited: 8000 })
  assert.deepEqual(await run([minute, minute]), { fallback: true, calls: 2, waited: 8000 })
  const busy = new ApiError({ status: 503, message: 'UNAVAILABLE' })
  assert.deepEqual(await run([busy]), { fallback: false, calls: 2, waited: 5000 })
  assert.deepEqual(await run([busy, busy]), { fallback: true, calls: 2, waited: 5000 })
  assert.deepEqual(await run([tooMany('{"quotaId":"GenerateRequestsPerDay","retryDelay":"7s"}')]), { fallback: true, calls: 1, waited: 0 })
  assert.deepEqual(await run([tooMany('{"retryDelay":"300s"}')]), { fallback: true, calls: 1, waited: 0 })
  assert.deepEqual(await run([new ApiError({ status: 400, message: 'API key not valid' })]), { fallback: true, calls: 1, waited: 0 })
})

test('AI에게는 방에서 가장 덜 나온 장면만 보여준다', async () => {
  const offered = async (scenes: ReadInput['used']['scenes']) => {
    let prompt = ''
    await setup(async (sent) => ((prompt = sent.prompt), JSON.stringify(good))).result({ scenes })
    return SCENE_VALUES.filter((scene) => prompt.includes(`- ${scene}: `))
  }
  assert.deepEqual(await offered([]), [...ISLAND])
  assert.deepEqual(await offered(['leader', 'fire']), ISLAND.filter((s) => s !== 'leader' && s !== 'fire'))
  assert.deepEqual(await offered([...ISLAND, 'rescue']), ISLAND.filter((s) => s !== 'rescue'))
})

test('준비된 결과는 방에서 덜 나온 장면을 쓴다', async () => {
  const { result } = setup(async () => '')
  assert.equal((await result({ scenes: ISLAND.filter((s) => s !== 'fire') })).scene, 'fire')
})

test('장면마다 그림 세 장과 준비된 결과가 있고, 꽉 찬 방에서도 한 역할은 두 명까지만 나온다', () => {
  assert.equal(new Set(SCENE_VALUES).size, SCENE_VALUES.length)
  for (const scene of SCENE_VALUES) {
    for (const layer of ['bg', 'body', 'front']) assert.ok(existsSync(`public/friends/scene-${scene}-${layer}.webp`), `${scene} ${layer}`)
    const { role, caption } = FALLBACK_ROLES[scene]
    assert.ok(role.endsWith('상') && role.length <= 20 && caption.length <= 26, scene)
    for (const readerId of READER_IDS) assert.ok(!hasBannedWords(fallbackResult(readerId, scene).quote) && !hasBannedWords(caption), scene)
  }
  for (const situationId of SITUATION_IDS) {
    const roles: string[] = []
    for (let i = 0; i < MAX_PEOPLE; i++) roles.push(FALLBACK_ROLES[leastUsedScene(situationId, roles)].role)
    assert.equal(new Set(roles).size, Math.min(MAX_PEOPLE, SITUATION_SCENES[situationId].length), situationId)
  }
})

test('지시문과 답의 형식에는 지금 상황의 것만 들어간다', () => {
  for (const situationId of SITUATION_IDS) {
    const own: readonly SceneId[] = SITUATION_SCENES[situationId]
    const prompt = buildPrompt({ readerId: 'dosa', situationId, used: { nicknames: [], roles: [] } })
    assert.deepEqual(answerSchema(situationId).properties.scene.enum, [...own])
    assert.deepEqual(SCENE_VALUES.filter((scene) => prompt.includes(`- ${scene}: `)), [...own])
    const examples = prompt.split('\n').filter((line) => line.includes('다른 상황의 예시')).join()
    for (const scene of own) assert.ok(!examples.includes(FALLBACK_ROLES[scene].role) && !examples.includes(FALLBACK_ROLES[scene].caption), scene)
    if (situationId !== 'island') assert.ok(!prompt.includes('무인도'), situationId)
  }
})

test('금지 표현은 모두 걸러지고 놀이에 쓸 말은 남는다', () => {
  const banned = ['얼굴 점수는 90점', '백 점짜리 눈썹', '외모 순위 1위', '못생긴 대장', '잘생긴 대장', '예쁜 눈', '뚱뚱한 대장', '통통한 볼', '날씬한 대장', '살찐 대장', '키가 작은 대장', '얼굴이 크구나', '피부가 곱구나', '여드름이 보인다', '주름이 깊다', '나이가 들어 보인다', '동안이시옵니다', '스무 살 늙은이', '30대 같구나', '아저씨 같다', '남자답구나', '여자답구나', '흑인 같다', '서양인 같다', '혼혈 같다', '건강해 보인다', '탈모가 온다', '아파 보인다', '유명 배우 닮았다', '연예인 같다', '아이돌 상', '촌스러운 머리', '머리 모양이 알알이 박힌 옥수수 같구나', '머리 모양이 옥수수 알갱이 같으시옵니다', '눈이 단추처럼 생겼네']
  for (const text of banned) assert.ok(hasBannedWords(text), text)
  const fine = ['마른 장작만 고를 상', '사흘 동안 불만 피운다', '나이프를 잃어버릴 상', '나이스 타이밍', '통통배를 기다릴 상', '장애물을 돌아간다', '불 피우는 법을 배우다 잠들 상', '눈썹 끝이 올라갔구나', '첫날부터 대장 행세할 상', '비상식량을 몰래 먹을 상', '종일 구조 신호만 보낼 상', '신령님도 인정하심', '하나이시옵니다', '병뚜껑을 모을 상', '엉뚱한 지도를 그릴 상', '눈썹이 곧은 걸 보니 불부터 피울 것 같구나', '눈썹이 곧구나. 왕처럼 명령할 상이다']
  for (const text of fine) assert.ok(!hasBannedWords(text), text)
})

test('AI가 똑같은 답을 해도 10명의 이름과 역할이 겹치지 않는다', async () => {
  let turn = 0
  const read = createReader({ ask: async () => JSON.stringify({ ...good, nickname: `장작 ${turn % 9}호`, role: `장작 ${turn++ % 9}개를 셀 상` }), log: () => {} })
  const service = createRoomService({ store: memoryStore(), settleMs: 0, read })
  const ids = Array.from({ length: 10 }, (_, i) => `client-${i}`.padEnd(20, '-'))
  const { code } = (await service.createRoom(ids[0], 10))!
  for (const [i, clientId] of ids.entries()) assert.ok((await service.takeSeat(code, clientId, { name: `친구${i}`, consents: [true, true, true], photo: new Uint8Array([1]) })).ok)
  const { view } = await service.getRoom(code, ids[0])
  assert.ok(view.phase === 'revealed')
  assert.equal(new Set(view.cards.map((c) => c.role)).size, 10)
  const nicknames = view.cards.map((c) => c.nickname).filter(Boolean)
  assert.equal(new Set(nicknames).size, nicknames.length)
})
