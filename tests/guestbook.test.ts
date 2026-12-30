import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MESSAGE_MAX, NICKNAME_MAX } from '@/lib/guestbook'
import { createGuestbookService, WRITE_LIMIT, WRITE_WINDOW_SECONDS } from '@/lib/server/guestbook-service'
import { memoryGuestbook } from '@/lib/server/guestbook-store'
import { memoryStore } from '@/lib/server/room-store'

function setup() {
  const clock = { now: Date.now() }
  const service = createGuestbookService({ entries: memoryGuestbook(), counts: memoryStore(), now: () => clock.now })
  return { clock, service }
}

test('닉네임이 있어도 없어도 글을 남기고 최신순으로 읽는다', async () => {
  const { service } = setup()
  assert.ok((await service.write('a', { nickname: ' 민수 ', message: ' 안녕\n반가워 ' })).ok)
  assert.ok((await service.write('a', { nickname: '  ', message: '익명 글' })).ok)
  assert.ok((await service.write('a', { message: '닉네임 칸 없음' })).ok)
  const { entries, more } = await service.list()
  assert.deepEqual(entries.map((e) => [e.nickname, e.message]), [[null, '닉네임 칸 없음'], [null, '익명 글'], ['민수', '안녕\n반가워']])
  assert.equal(more, false)
})

test('빈 글, 긴 글, 글자가 아닌 값은 받지 않는다', async () => {
  const { service } = setup()
  for (const bad of [null, {}, { message: ' \n ' }, { message: '\u0000' }, { message: 1 }, { message: '가'.repeat(MESSAGE_MAX + 1) }, { nickname: '가'.repeat(NICKNAME_MAX + 1), message: '글' }]) {
    assert.deepEqual(await service.write('a', bad), { ok: false, reason: 'invalid' })
  }
  assert.ok((await service.write('a', { nickname: '가'.repeat(NICKNAME_MAX), message: '가'.repeat(MESSAGE_MAX) })).ok)
  const result = await service.write('a', { message: '앞\u0000뒤\r\n\n\n\n끝' })
  assert.ok(result.ok && result.entry.message === '앞뒤\n\n끝')
})

test('한곳에서 너무 많이 쓰면 잠시 막고, 다른 곳은 막지 않는다', async () => {
  const { service, clock } = setup()
  for (let i = 0; i < WRITE_LIMIT; i++) assert.ok((await service.write('a', { message: `${i}` })).ok)
  assert.deepEqual(await service.write('a', { message: '또' }), { ok: false, reason: 'tooMany' })
  assert.ok((await service.write('b', { message: '다른 곳' })).ok)
  clock.now += WRITE_WINDOW_SECONDS * 1000 + 1
  assert.ok((await service.write('a', { message: '다시' })).ok)
})

test('오래된 글은 나눠서 빠짐없이 읽는다', async () => {
  const { service } = setup()
  for (let i = 1; i <= 45; i++) await service.write(`ip${i}`, { message: `${i}` })
  const seen: string[] = []
  let before: string | undefined
  for (;;) {
    const page = await service.list(before)
    seen.push(...page.entries.map((e) => e.message))
    if (!page.more) break
    before = page.entries.at(-1)!.id
  }
  assert.deepEqual(seen, Array.from({ length: 45 }, (_, i) => `${45 - i}`))
})
