'use client'

import { useState } from 'react'
import { DEFAULT_PEOPLE, EMPTY_DRAFT, readers, type ScreenId } from '@/lib/copy'
import { DEFAULT_LOOK, LOOK_VALUES, SCENE_VALUES, SITUATION_IDS, SITUATION_SCENES, type ReaderId, type RevealedCard, type SituationId, type WaitingSeat } from '@/lib/room-types'
import { fallbackResult } from '@/lib/server/fallback'
import { SITUATIONS } from '@/lib/server/situations'
import { CharacterScene } from '../gwansang/character'
import { ErrorScreen } from '../gwansang/screens/error-screen'
import { GatheredScreen } from '../gwansang/screens/gathered-screen'
import { MeasuringScreen } from '../gwansang/screens/measuring-screen'
import { PhotoScreen, type PickedPhoto } from '../gwansang/screens/photo-screen'
import { ReaderIntroScreen } from '../gwansang/screens/reader-intro-screen'
import { ResultsScreen } from '../gwansang/screens/results-screen'
import { RevealConfirmDialog } from '../gwansang/screens/reveal-confirm-dialog'
import { RoomCreatedScreen } from '../gwansang/screens/room-created-screen'
import { StartScreen } from '../gwansang/screens/start-screen'
import { WaitingScreen } from '../gwansang/screens/waiting-screen'
import { ScreenPicker } from './screen-picker'

const CODE = '4827'
const NAMES = ['민수', '지영', '현우', '수진', '아주긴이름입니다', '도윤', '서연', '하준', '지우', '예린']

/** 1: 한 명만 있는 방, 4: 보통 방, 10: 꽉 찬 방에 글도 가장 길게, 대신: 준비된 결과 */
const CASES = ['4명', '1명', '10명', '대신 쓴 결과'] as const
type Case = (typeof CASES)[number]

function cardsFor(which: Case, readerId: ReaderId, situationId: SituationId): RevealedCard[] {
  const scenes = SITUATION_SCENES[situationId]
  const count = which === '10명' ? 10 : 4
  return Array.from({ length: count }, (_, i) => {
    const scene = scenes[i % scenes.length]
    const base = fallbackResult(readerId, scene)
    if (which === '대신 쓴 결과') return { ...base, no: i + 1, name: NAMES[i] }
    const long = which === '10명'
    return {
      ...base,
      no: i + 1,
      name: NAMES[i],
      fallback: false,
      nickname: long ? '세상에서제일긴이름왕' : '섬마을 고집왕',
      role: long ? '구조대가 와도 짐부터 다시 챙길 상' : base.role,
      caption: long ? '식량이 왜 줄었을까요? (먹은 사람)' : base.caption,
      basis: '눈썹 끝이 올라감',
      quote: long
        ? '눈썹 끝이 하늘로 오르셨사옵니다. 구조선이 닿아도 보따리를 세 번은 다시 싸실 상이옵니다. 소신이 끝까지 들어 드리겠사옵니다.'
        : '눈썹 끝이 올라갔구나. 첫날부터 대장 행세를 하다가 길을 잃어도 끝까지 우길 상이다.',
      look: {
        ...DEFAULT_LOOK,
        hair: LOOK_VALUES.hair[i % 6],
        hairColor: LOOK_VALUES.hairColor[i % 3],
        glasses: i % 3 === 2,
        brow: LOOK_VALUES.brow[i % 3],
        eyes: LOOK_VALUES.eyes[i % 4],
        mouth: LOOK_VALUES.mouth[i % 4],
      },
    }
  })
}

function seatsFor(which: Case): WaitingSeat[] {
  const count = which === '1명' ? 1 : which === '10명' ? 9 : 3
  return NAMES.slice(0, count).map((name, i) => ({ no: i + 1, name, status: i === 2 ? 'drawing' : 'ready' }))
}

export function Preview({ query }: { query: { screen?: string; case?: string; reader?: string; situation?: string } }) {
  const [screen, setScreen] = useState((query.screen ?? '1A') as ScreenId)
  const [which, setWhich] = useState((query.case ?? '4명') as Case)
  const [readerId, setReaderId] = useState((query.reader ?? 'dosa') as ReaderId)
  const [situationId, setSituationId] = useState((query.situation ?? 'island') as SituationId)
  const [isHost, setIsHost] = useState(true)
  const [headcount, setHeadcount] = useState(DEFAULT_PEOPLE)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [photo, setPhoto] = useState<PickedPhoto | null>(null)
  const reader = readers.find((r) => r.id === readerId) ?? readers[0]
  const seats = seatsFor(which)

  if (query.screen === 'grid') return <CharacterGrid />

  function render() {
    switch (screen) {
      case '1A':
        return <StartScreen headcount={headcount} onHeadcountChange={setHeadcount} onCreate={() => setScreen('1B')} onJoin={() => setScreen('E1')} />
      case '1B':
        return <RoomCreatedScreen roomCode={CODE} headcount={headcount} onNext={() => setScreen('2A')} />
      case '2A':
        return (
          <PhotoScreen
            roomCode={CODE}
            takenNames={['지영']}
            draft={draft}
            onDraftChange={setDraft}
            photo={photo}
            onPhotoChange={setPhoto}
            onPhotoError={() => setScreen('E9')}
            onSubmit={() => setScreen('2B')}
          />
        )
      case '2B':
        return <MeasuringScreen />
      case '3A':
      case '3B':
        return (
          <>
            <WaitingScreen
              roomCode={CODE}
              headcount={which === '10명' ? 10 : 4}
              seats={seats}
              isHost={isHost}
              hostSeated
              minutes={0}
              onRevealPartial={() => setScreen('3B')}
            />
            {screen === '3B' && <RevealConfirmDialog count={seats.length} headcount={which === '10명' ? 10 : 4} onCancel={() => setScreen('3A')} onConfirm={() => setScreen('3C')} />}
          </>
        )
      case '3C':
        return <GatheredScreen partial={which === '1명'} />
      case '4A':
        return <ReaderIntroScreen reader={reader} situation={SITUATIONS[situationId].text} onDone={() => setScreen('4B')} />
      case '4B':
        return <ResultsScreen reader={reader} situation={SITUATIONS[situationId].text} cards={cardsFor(which, readerId, situationId)} onNewRoom={() => setScreen('1A')} />
      default:
        return <ErrorScreen id={screen} onAction={(action) => setScreen(action === 'photo' ? '2A' : '1A')} />
    }
  }

  return (
    <div className="mx-auto min-h-svh w-full max-w-[430px] bg-background">
      <div key={screen === '3B' ? '3A' : screen}>{render()}</div>
      <ScreenPicker current={screen} isHost={isHost} onRoleChange={setIsHost} readerId={readerId} onReaderChange={setReaderId} onSelect={setScreen}>
        <div className="flex border-b border-line p-2">
          {CASES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={which === c}
              onClick={() => setWhich(c)}
              className={`min-h-9 flex-1 rounded-full px-1 text-[12px] font-semibold ${which === c ? 'bg-foreground text-white' : 'text-faint'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex border-b border-line p-2">
          {SITUATION_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={situationId === id}
              onClick={() => setSituationId(id)}
              className={`min-h-9 flex-1 rounded-full px-1 text-[12px] font-semibold ${situationId === id ? 'bg-foreground text-white' : 'text-faint'}`}
            >
              {id}
            </button>
          ))}
        </div>
      </ScreenPicker>
    </div>
  )
}

/** 머리 6 × 머리 색 3 × 안경 2 × 장면 30 = 1080가지를 한눈에 본다 */
function CharacterGrid() {
  return (
    <div className="grid grid-cols-12 gap-1 bg-background p-2">
      {SCENE_VALUES.flatMap((scene) =>
        LOOK_VALUES.hair.flatMap((hair) =>
          LOOK_VALUES.hairColor.flatMap((hairColor) =>
            [false, true].map((glasses) => (
              <CharacterScene key={`${scene}${hair}${hairColor}${glasses}`} scene={scene} look={{ ...DEFAULT_LOOK, hair, hairColor, glasses }} alt={`${scene} ${hair}`} />
            )),
          ),
        ),
      )}
    </div>
  )
}
