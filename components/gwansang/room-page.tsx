'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { EMPTY_DRAFT, measuring, readers, type ErrorId } from '@/lib/copy'
import { closeRoom, loadInput, loadRecord, saveInput, saveRecord, sendPhoto, type RoomInput } from '@/lib/room-client'
import type { SeatFailure } from '@/lib/room-types'
import { allFriendSources } from './character'
import { ErrorScreen } from './screens/error-screen'
import { GatheredScreen } from './screens/gathered-screen'
import { MeasuringScreen } from './screens/measuring-screen'
import { PhotoScreen, type PickedPhoto } from './screens/photo-screen'
import { ReaderIntroScreen } from './screens/reader-intro-screen'
import { ResultsScreen } from './screens/results-screen'
import { RevealConfirmDialog } from './screens/reveal-confirm-dialog'
import { RoomCreatedScreen } from './screens/room-created-screen'
import { WaitingScreen } from './screens/waiting-screen'
import { useRoom } from './use-room'

/** 다시 고르면 되는 사진 문제 */
type PhotoError = 'E3' | 'E4' | 'E9'
const PHOTO_ERROR: Partial<Record<SeatFailure, PhotoError>> = { noFace: 'E3', manyFaces: 'E4' }

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** `/room/[code]`. 서버가 알려준 방 상태로 보여줄 화면을 고른다. */
export function RoomPage({ code }: { code: string }) {
  const router = useRouter()
  const { view, offline, first, checkedAt, refresh } = useRoom(code)

  // 첫 화면은 늘 빈 화면이라, 폰에 적어 둔 값을 바로 읽어도 서버가 그린 것과 어긋나지 않는다
  const [input, setInput] = useState<RoomInput>(() => (typeof window === 'undefined' ? { draft: EMPTY_DRAFT, onPhoto: false } : loadInput(code)))
  const [photo, setPhoto] = useState<PickedPhoto | null>(null)
  const [photoError, setPhotoError] = useState<PhotoError | null>(null)
  const [sending, setSending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [introDone, setIntroDone] = useState(false)

  const phase = view?.phase
  const screenKey = offline ? 'offline' : (photoError ?? (sending ? 'sending' : `${phase}-${input.onPhoto}-${introDone}`))
  useEffect(() => {
    // 새 브라우저의 scrollTo는 값을 돌려주므로 그대로 반환하면 안 된다
    window.scrollTo({ top: 0 })
  }, [screenKey])

  // 공개 순간에 그림이 늦게 뜨지 않게 미리 받는다. 누구 것이 나올지 드러나지 않도록 전부 받는다
  const waitingNow = phase === 'waiting' || phase === 'gathering'
  useEffect(() => {
    if (!waitingNow) return
    for (const url of [...allFriendSources, ...readers.map((r) => r.image)]) new Image().src = url
  }, [waitingNow])

  // 결과까지 왔으면 되살릴 자리가 없다
  useEffect(() => {
    if (phase === 'revealed') saveInput(code, null)
  }, [phase, code])

  function updateInput(next: RoomInput) {
    setInput(next)
    saveInput(code, next)
  }

  function changePhoto(next: PickedPhoto | null) {
    if (photo) URL.revokeObjectURL(photo.url)
    setPhoto(next)
  }

  async function submit(picked: PickedPhoto) {
    setSending(true)
    try {
      const [answer] = await Promise.all([sendPhoto(code, input.draft, picked.blob), wait(measuring.minimumMs)])
      if (answer.ok) {
        saveRecord(code, { copy: answer.copy, seatedAt: Date.now() })
        changePhoto(null)
      } else {
        const error = PHOTO_ERROR[answer.reason]
        if (error) {
          setPhotoError(error)
          changePhoto(null)
        }
      }
    } catch {
      // 답을 못 받았어도 자리는 잡혔을 수 있다. 아래에서 서버에 다시 물어본다
      saveRecord(code, { seatedAt: Date.now(), ...loadRecord(code) })
    }
    await refresh()
    setSending(false)
  }

  async function revealNow() {
    setConfirming(false)
    await closeRoom(code).catch(() => null)
    await refresh()
  }

  const goStart = useCallback(() => router.push('/'), [router])
  const finishIntro = useCallback(() => setIntroDone(true), [])
  const leave = (id: ErrorId) => <ErrorScreen id={id} onAction={goStart} />

  function render() {
    if (offline) return leave('E8')
    if (photoError) return <ErrorScreen id={photoError} onAction={() => setPhotoError(null)} />
    if (sending) return <MeasuringScreen />
    if (!view) return null

    switch (view.phase) {
      case 'missing':
        return leave(loadRecord(code) ? 'E2' : 'E1')
      case 'closed':
        return leave('E7')
      case 'locked':
        return leave('E6')
      case 'full':
        return leave('E5')
      case 'open':
        if (view.isHost && !input.onPhoto)
          return <RoomCreatedScreen roomCode={code} headcount={view.headcount} onNext={() => updateInput({ ...input, onPhoto: true })} />
        return (
          <PhotoScreen
            roomCode={code}
            takenNames={view.names}
            draft={input.draft}
            onDraftChange={(draft) => updateInput({ ...input, draft })}
            photo={photo}
            onPhotoChange={changePhoto}
            onPhotoError={() => setPhotoError('E9')}
            onSubmit={submit}
          />
        )
      case 'waiting':
        return (
          <>
            <WaitingScreen
              roomCode={code}
              headcount={view.headcount}
              seats={view.seats}
              isHost={view.isHost}
              hostSeated={view.hostSeated}
              minutes={(checkedAt - (loadRecord(code)?.seatedAt ?? checkedAt)) / 60_000}
              onRevealPartial={() => setConfirming(true)}
            />
            {confirming && <RevealConfirmDialog count={view.seats.length} headcount={view.headcount} onCancel={() => setConfirming(false)} onConfirm={revealNow} />}
          </>
        )
      case 'gathering':
        return <GatheredScreen partial={view.partial} />
      case 'revealed': {
        const reader = readers.find((r) => r.id === view.readerId) ?? readers[0]
        if (first !== 'revealed' && !introDone) return <ReaderIntroScreen reader={reader} situation={view.situation} onDone={finishIntro} />
        return <ResultsScreen reader={reader} situation={view.situation} cards={view.cards} onNewRoom={goStart} />
      }
    }
  }

  return (
    <div className="mx-auto min-h-svh w-full max-w-[430px] bg-background">
      <div key={screenKey}>{render()}</div>
    </div>
  )
}
