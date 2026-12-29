'use client'

import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_PEOPLE, EMPTY_DRAFT, ROOM_CODE, readers, resultCards, seats, type ErrorAction, type PhotoDraft, type Player, type ReaderId, type ScreenId } from '@/lib/copy'
import { ScreenPicker } from '@/components/dev/screen-picker'
import { sceneSources } from './character'
import { ErrorScreen } from './screens/error-screen'
import { GatheredScreen } from './screens/gathered-screen'
import { MeasuringScreen } from './screens/measuring-screen'
import { PhotoScreen } from './screens/photo-screen'
import { ReaderIntroScreen } from './screens/reader-intro-screen'
import { ResultsScreen } from './screens/results-screen'
import { RevealConfirmDialog } from './screens/reveal-confirm-dialog'
import { RoomCreatedScreen } from './screens/room-created-screen'
import { StartScreen } from './screens/start-screen'
import { WaitingScreen } from './screens/waiting-screen'

const OTHER_NAMES = seats.slice(1).filter((s) => s.status !== 'empty').map((s) => s.name)
const READY_COUNT = seats.filter((s) => s.status !== 'empty').length

export function Game() {
  const [screen, setScreen] = useState<ScreenId>('1A')
  const [isHost, setIsHost] = useState(true)
  const [headcount, setHeadcount] = useState(DEFAULT_PEOPLE)
  const [revealCount, setRevealCount] = useState(resultCards.length)

  const [readerId, setReaderId] = useState<ReaderId>('dosa')
  const reader = readers.find((r) => r.id === readerId) ?? readers[0]

  // 내 이름은 첫 번째 자리와 첫 번째 카드에 들어간다. 나머지와 생김새는 AI를 붙이기 전까지 가짜다.
  const [draft, setDraft] = useState<PhotoDraft>(EMPTY_DRAFT)
  const [player, setPlayer] = useState<Player | null>(null)
  const mySeats = seats.map((s, i) => (i === 0 ? { ...s, name: player?.name ?? s.name } : s))
  const myCards = resultCards.map((c, i) => (i === 0 ? { ...c, name: player?.name ?? c.name } : c))
  const sources = [reader.image, ...myCards.flatMap((c) => sceneSources(c.scene, c.look))].join(' ')

  // 공개 순간에 그림이 늦게 뜨지 않도록 대기 화면부터 미리 받아 둔다
  const waitingNow = screen === '3A'
  useEffect(() => {
    if (!waitingNow) return
    for (const url of sources.split(' ')) new Image().src = url
  }, [waitingNow, sources])

  /** 방마다 관상가 한 명을 랜덤으로 뽑는다 */
  const drawReader = () => setReaderId(readers[Math.floor(Math.random() * readers.length)].id)

  const go = useCallback((id: ScreenId) => {
    setScreen(id)
    window.scrollTo({ top: 0 })
  }, [])

  const toWaiting = useCallback(() => go('3A'), [go])
  const toReader = useCallback(() => go('4A'), [go])
  const toResults = useCallback(() => go('4B'), [go])

  function handleError(action: Exclude<ErrorAction, null>) {
    if (action === 'photo') go('2A')
    else if (action === 'create') {
      drawReader()
      setIsHost(true)
      go('1B')
    } else go('1A')
  }

  function render() {
    switch (screen) {
      case '1A':
        return (
          <StartScreen
            headcount={headcount}
            onHeadcountChange={setHeadcount}
            onCreate={() => {
              drawReader()
              setIsHost(true)
              go('1B')
            }}
            onJoin={(code) => {
              if (code === ROOM_CODE) {
                setIsHost(false)
                drawReader()
                go('2A')
              } else go('E1')
            }}
          />
        )
      case '1B':
        return <RoomCreatedScreen roomCode={ROOM_CODE} headcount={headcount} onNext={() => go('2A')} />
      case '2A':
        return (
          <PhotoScreen
            roomCode={ROOM_CODE}
            takenNames={OTHER_NAMES}
            draft={draft}
            onDraftChange={setDraft}
            onPhotoError={() => go('E9')}
            onSubmit={(p) => {
              setPlayer(p)
              go('2B')
            }}
          />
        )
      case '2B':
        return <MeasuringScreen look={resultCards[0].look} onDone={toWaiting} />
      case '3A':
      case '3B':
        return (
          <>
            <WaitingScreen roomCode={ROOM_CODE} seats={mySeats} isHost={isHost} onRevealPartial={() => setScreen('3B')} />
            {screen === '3B' && (
              <RevealConfirmDialog
                count={READY_COUNT}
                onCancel={() => setScreen('3A')}
                onConfirm={() => {
                  setRevealCount(READY_COUNT)
                  go('4A')
                }}
              />
            )}
          </>
        )
      case '3C':
        return <GatheredScreen onDone={toReader} />
      case '4A':
        return <ReaderIntroScreen reader={reader} onDone={toResults} />
      case '4B':
        return (
          <ResultsScreen
            reader={reader}
            cards={myCards.slice(0, revealCount)}
            onNewRoom={() => {
              setRevealCount(resultCards.length)
              setPlayer(null)
              setDraft(EMPTY_DRAFT)
              go('1A')
            }}
          />
        )
      default:
        return <ErrorScreen id={screen} onAction={handleError} />
    }
  }

  return (
    <div className="mx-auto min-h-svh w-full max-w-[430px] bg-background">
      <div key={screen === '3B' ? '3A' : screen}>{render()}</div>
      <ScreenPicker
        current={screen}
        isHost={isHost}
        onRoleChange={setIsHost}
        readerId={readerId}
        onReaderChange={setReaderId}
        onSelect={(id) => {
          if (id === '4B' || id === '3C' || id === '4A') setRevealCount(resultCards.length)
          go(id)
        }}
      />
    </div>
  )
}
