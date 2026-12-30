'use client'

import { LoaderCircle } from 'lucide-react'
import { errors, type ErrorAction, type ErrorId } from '@/lib/copy'
import { ScreenFrame } from '../frame'
import { ErrorArt } from '../art/error-art'
import { ActionButton } from '../ink-button'

export function ErrorScreen({ id, onAction }: { id: ErrorId; onAction: (action: Exclude<ErrorAction, null>) => void }) {
  const err = errors[id]

  return (
    <ScreenFrame className="gap-4 pb-6">
      <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="grid-sky w-full overflow-hidden rounded-2xl px-4 py-6">
          <ErrorArt icon={err.icon} className="mx-auto w-full max-w-[328px]" />
        </div>
        <div className="flex flex-col gap-2 px-4">
          <h1 className="text-2xl leading-9 font-extrabold text-balance">{`“${err.line}”`}</h1>
          <p role="alert" className="text-sub text-balance">
            {err.body}
          </p>
        </div>
        {!err.button && <LoaderCircle className="size-6 animate-spin text-faint motion-reduce:animate-none" aria-hidden="true" />}
      </section>
      {err.button && err.action && (
        <ActionButton onClick={() => onAction(err.action as Exclude<ErrorAction, null>)}>{err.button}</ActionButton>
      )}
    </ScreenFrame>
  )
}
