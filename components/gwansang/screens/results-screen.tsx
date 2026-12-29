'use client'

import { results, sceneAlt, type Reader } from '@/lib/copy'
import type { RevealedCard } from '@/lib/room-types'
import { CharacterScene } from '../character'
import { ActionButton } from '../ink-button'
import { ReaderFace } from '../reader-art'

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
  return (
    <main className="h-svh snap-y snap-mandatory overflow-y-auto bg-background">
      <h1 className="sr-only">{results.heading}</h1>
      {cards.map((card) => (
        <ResultCard key={card.no} card={card} reader={reader} situation={situation} />
      ))}
      <section className="flex snap-end flex-col px-4 pt-4 pb-8">
        <ActionButton onClick={onNewRoom}>{results.newRoom}</ActionButton>
      </section>
    </main>
  )
}

function ResultCard({ card, reader, situation }: { card: RevealedCard; reader: Reader; situation: string }) {
  const who = card.nickname ? `${card.name}, ${card.nickname}` : card.name
  return (
    <section className="flex h-svh snap-start items-center p-4" aria-label={`${who}: ${card.role}`}>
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
