'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_PEOPLE } from '@/lib/copy'
import { createRoom, fetchRoom, saveInput, saveRecord } from '@/lib/room-client'
import { Guestbook } from './guestbook'
import { ErrorScreen } from './screens/error-screen'
import { StartScreen } from './screens/start-screen'

const RETRY_MS = 3000

/** `/`. 방을 만들거나 번호를 확인한 뒤 방으로 보낸다. */
export function StartPage() {
  const router = useRouter()
  const [headcount, setHeadcount] = useState(DEFAULT_PEOPLE)
  const [status, setStatus] = useState<'ready' | 'busy' | 'wrongCode' | 'offline'>('ready')
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  /** 연결이 끊기면 E8을 띄우고 될 때까지 다시 한다 */
  async function run(task: () => Promise<void>) {
    setStatus('busy')
    while (alive.current) {
      try {
        return await task()
      } catch {
        setStatus('offline')
        await new Promise((done) => setTimeout(done, RETRY_MS))
      }
    }
  }

  const create = () =>
    run(async () => {
      const { code } = await createRoom(headcount)
      // 예전에 같은 번호를 쓴 방의 기록이 섞이지 않게 한다
      saveRecord(code, null)
      saveInput(code, null)
      router.push(`/room/${code}`)
    })

  const join = (code: string) =>
    run(async () => {
      const { view } = await fetchRoom(code)
      if (view.phase === 'missing') setStatus('wrongCode')
      else router.push(`/room/${code}`)
    })

  return (
    <div className="mx-auto min-h-svh w-full max-w-[430px] bg-background">
      {status === 'wrongCode' && <ErrorScreen id="E1" onAction={() => setStatus('ready')} />}
      {status === 'offline' && <ErrorScreen id="E8" onAction={() => {}} />}
      {(status === 'ready' || status === 'busy') && (
        <StartScreen busy={status === 'busy'} headcount={headcount} onHeadcountChange={setHeadcount} onCreate={create} onJoin={join}>
          <Guestbook />
        </StartScreen>
      )}
    </div>
  )
}
