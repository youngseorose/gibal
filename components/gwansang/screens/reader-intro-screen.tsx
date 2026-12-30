'use client'

import { useEffect } from 'react'
import { readerIntro, type Reader } from '@/lib/copy'
import { ReaderArt } from '../reader-art'

export function ReaderIntroScreen({ reader, situation, onDone }: { reader: Reader; situation: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, readerIntro.durationMs)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <main className="star-bg flex h-svh flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 items-end justify-center px-4 pt-14">
        <ReaderArt reader={reader} className="animate-rise max-h-full w-full translate-y-6 object-contain object-bottom" />
      </div>
      <section className="relative flex flex-col gap-4 rounded-t-[28px] border-t border-line bg-card px-6 pt-6 pb-8">
        <div className="flex flex-col items-start gap-1.5">
          <p className="rounded-full bg-sky-soft px-3 py-1 text-[13px] leading-5 font-bold text-sub">{readerIntro.label}</p>
          <h1 className="text-[28px] leading-9 font-extrabold">{reader.name}</h1>
          <p className="font-medium text-sub">{`“${reader.greeting}”`}</p>
        </div>
        <div className="rounded-2xl bg-foreground px-5 py-4 text-white">
          <p className="text-[13px] leading-5 font-medium text-white/75">{readerIntro.situationLabel}</p>
          <p className="text-xl leading-8 font-bold text-balance">{situation}</p>
        </div>
      </section>
    </main>
  )
}
