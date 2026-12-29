'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchRoom, loadRecord, restoreSeat, saveRecord } from '@/lib/room-client'
import type { RoomView } from '@/lib/room-types'

const POLL_MS = 3000

type RoomState = {
  view: RoomView | null
  /** 상태 확인이 두 번 잇따라 실패했는지 (E8) */
  offline: boolean
  /** 이 화면을 열고 처음 본 상태. 새로고침해서 결과로 돌아왔는지 가린다 */
  first: RoomView['phase'] | null
  /** 마지막으로 확인한 시각 */
  checkedAt: number
}

/** 방 상태를 받아 온다. 기다리는 동안에만 3초마다 확인하고, 화면이 가려지면 멈춘다 (D1, N3). */
export function useRoom(code: string) {
  const [state, setState] = useState<RoomState>({ view: null, offline: false, first: null, checkedAt: 0 })
  const failures = useRef(0)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const turn = ++latest.current
    try {
      const record = loadRecord(code)
      let { view, copy } = await fetchRoom(code, Boolean(record && !record.copy))
      // 앉았던 폰인데 자리가 없으면 사본으로 되살린다 (N7)
      if (record?.copy && (view.phase === 'open' || view.phase === 'full')) {
        const { ok } = await restoreSeat(code, record.copy)
        // 다시 쓰인 번호의 새 방이면 옛 사본을 버린다. 자리가 찬 것이면 다음에 또 해 본다
        if (!ok && view.phase === 'open') saveRecord(code, null)
        ;({ view, copy } = await fetchRoom(code))
      }
      // 들어와 본 방이라고 적어 둔다. 나중에 방이 사라지면 E1이 아니라 E2를 보여준다
      if (view.phase === 'open' && !loadRecord(code)) saveRecord(code, {})
      if (copy) saveRecord(code, { ...loadRecord(code), copy })
      if (turn !== latest.current) return
      failures.current = 0
      setState((s) => ({ view, offline: false, first: s.first ?? view.phase, checkedAt: Date.now() }))
    } catch {
      if (turn !== latest.current) return
      failures.current += 1
      setState((s) => ({ ...s, offline: failures.current >= 2, checkedAt: Date.now() }))
    }
  }, [code])

  const phase = state.view?.phase
  const polling = !phase || phase === 'waiting' || phase === 'gathering' || state.offline

  // checkedAt이 바뀔 때마다 다음 확인을 예약한다. 답이 늦어도 요청이 겹치지 않는다
  useEffect(() => {
    if (!polling) return
    const timer = state.checkedAt ? setTimeout(() => !document.hidden && refresh(), POLL_MS) : setTimeout(refresh, 0)
    return () => clearTimeout(timer)
  }, [polling, state.checkedAt, refresh])

  useEffect(() => {
    if (!polling) return
    const onVisible = () => !document.hidden && refresh()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onVisible)
    }
  }, [polling, refresh])

  return { ...state, refresh }
}
