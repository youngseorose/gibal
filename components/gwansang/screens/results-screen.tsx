'use client'

import type { CSSProperties } from 'react'
import { results, sceneAlt, type Reader } from '@/lib/copy'
import type { RevealedCard, SceneId } from '@/lib/room-types'
import { CharacterScene } from '../character'
import { ActionButton } from '../ink-button'
import { ReaderFace } from '../reader-art'

const SKY = '#b3d9fe' // 파란 옷
const PINK = '#ffc6d3' // 분홍 옷
const GREEN = '#bce3cb' // 초록 옷
const YELLOW = '#ffe08a' // 노란 옷

/** 카드 바깥 바탕색. 장면 그림에 그려진 옷 색에 맞춘다. 장면은 서버에 저장되어 어느 폰에서나 같다. */
const SCENE_COLOR: Record<SceneId, string> = {
  leader: SKY,
  snacker: PINK,
  fire: GREEN,
  rescue: YELLOW,
  fishing: SKY,
  castle: PINK,
  hammock: GREEN,
  crab: YELLOW,
  treasure: SKY,
  raft: PINK,
  sprint: SKY,
  lock: PINK,
  backpack: GREEN,
  strategy: YELLOW,
  teatime: SKY,
  counter: SKY,
  booking: PINK,
  detective: GREEN,
  foodie: YELLOW,
  starlight: GREEN,
  satto: SKY,
  market: PINK,
  slip: GREEN,
  tavern: YELLOW,
  signal: PINK,
  boss: SKY,
  chef: PINK,
  bowls: GREEN,
  gossip: YELLOW,
  cashier: SKY,
}

const colorOf = (card?: RevealedCard) => ({ '--result-color': card && SCENE_COLOR[card.scene] }) as CSSProperties

/** 바탕은 화면 끝까지 채우고 내용은 가운데 430px 안에 둔다 */
const SIDE = 'px-[max(1rem,calc(50%-199px))]'

export function ResultsScreen({
  reader,
  situation,
  cards,
  onNewRoom,
}: {
  reader: Reader
  situation: string
  cards: RevealedCard[]
  onNewRoom: () => void
}) {
  const last = cards.at(-1)
  return (
    <main className="mx-[calc(50%-50vw)] h-svh snap-y snap-mandatory overflow-y-auto">
      <h1 className="sr-only">{results.heading}</h1>
      {cards.map((card) => (
        <ResultCard key={card.no} card={card} reader={reader} situation={situation} />
      ))}
      {/* 마지막 카드의 바탕과 별무늬가 끊기지 않고 이어진다 */}
      <section className={`result-bg flex snap-end flex-col pt-4 pb-8 ${SIDE}`} style={{ ...colorOf(last), backgroundPosition: '50% -100svh' }}>
        <ActionButton onClick={onNewRoom}>{results.newRoom}</ActionButton>
      </section>
    </main>
  )
}

function ResultCard({ card, reader, situation }: { card: RevealedCard; reader: Reader; situation: string }) {
  const who = card.nickname ? `${card.name}, ${card.nickname}` : card.name
  return (
    <section className={`result-bg flex h-svh snap-start items-center py-4 ${SIDE}`} style={colorOf(card)} aria-label={`${who}: ${card.role}`}>
      <article className="animate-rise flex max-h-full w-full flex-col gap-3 rounded-3xl border border-line bg-card p-4 [container-type:inline-size]">
        <div className="flex flex-col items-start gap-2">
          <p className="rounded-full bg-sky-soft px-3 py-1 text-[13px] leading-5 font-semibold text-sub">{situation}</p>
          <h2 className="text-[26px] leading-[34px] font-extrabold text-balance">{card.caption}</h2>
        </div>

        <div className="flex min-h-0 shrink basis-[100cqw] items-center justify-center [container-type:size]">
          <div className="relative size-[min(100cqw,100cqh)]">
            <CharacterScene scene={card.scene} look={card.look} alt={sceneAlt(card.scene, card.look)} className="size-full rounded-2xl" />
            <span className="animate-stamp absolute right-2 -bottom-3 rounded-full border-2 border-foreground bg-pink px-4 py-1.5 text-lg leading-7 font-extrabold">
              {reader.stamp}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-0.5 pt-1">
          <p className="text-[15px] leading-6 font-bold">{who}</p>
          <p className="text-xl leading-7 font-extrabold">{card.role}</p>
          {card.basis && <p className="text-sm font-medium text-faint">{card.basis}</p>}
          {card.fallback && <p className="text-xs leading-5 font-medium text-faint">{results.fallback}</p>}
        </div>

        <figure className="flex items-end gap-2">
          <ReaderFace reader={reader} />
          <div className="flex-1 rounded-2xl rounded-bl-md bg-soft px-4 py-2.5">
            <figcaption className="text-xs leading-5 font-semibold text-faint">{reader.name}</figcaption>
            <blockquote className="text-[15px] leading-[22px] font-medium text-pretty">{`“${card.quote}”`}</blockquote>
          </div>
        </figure>
      </article>
    </section>
  )
}
