'use client'

import { useRef, useState } from 'react'
import { Camera, Check, ImageIcon, RotateCcw } from 'lucide-react'
import { photo as text, type PhotoDraft } from '@/lib/copy'
import { resizePhoto } from '@/lib/resize-photo'
import { NAME_MAX } from '@/lib/room-types'
import { cn } from '@/lib/utils'
import { EmptyPhotoFace } from '../art/misc'
import { Card, ScreenFrame } from '../frame'
import { ActionButton } from '../ink-button'
import { MascotSays } from '../speech-bubble'

/** 줄여서 보낼 준비가 된 사진과 미리보기 주소 */
export type PickedPhoto = { blob: Blob; url: string }

export function PhotoScreen({
  roomCode,
  takenNames,
  draft,
  onDraftChange,
  photo,
  onPhotoChange,
  onPhotoError,
  onSubmit,
}: {
  roomCode: string
  takenNames: string[]
  draft: PhotoDraft
  onDraftChange: (draft: PhotoDraft) => void
  photo: PickedPhoto | null
  onPhotoChange: (photo: PickedPhoto) => void
  onPhotoError: () => void
  onSubmit: (photo: PickedPhoto) => void
}) {
  const { name, consents } = draft
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  /** 다시 고르기를 누르면 새 사진이 올 때까지 앞의 사진을 그대로 둔다 */
  const [again, setAgain] = useState(false)

  async function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const blob = await resizePhoto(file)
      onPhotoChange({ blob, url: URL.createObjectURL(blob) })
      setAgain(false)
    } catch {
      onPhotoError()
    }
  }

  const trimmed = name.trim()
  const nameTaken = takenNames.includes(trimmed)
  const missing = [
    (trimmed.length < 1 || nameTaken) && text.missing.name,
    !photo && text.missing.photo,
    !text.consents.every((c) => consents[c.id]) && text.missing.consent,
  ].filter(Boolean) as string[]
  const ready = missing.length === 0

  return (
    <ScreenFrame stars topLabel={text.roomTag(roomCode)}>
      <MascotSays className="py-1">{text.bubble}</MascotSays>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready && photo) onSubmit(photo)
        }}
      >
        <Card className="flex flex-col gap-3">
          <label htmlFor="player-name" className="text-[17px] font-bold">
            {text.nameLabel}
          </label>
          <input
            id="player-name"
            value={name}
            onChange={(e) => onDraftChange({ ...draft, name: e.target.value.slice(0, NAME_MAX) })}
            maxLength={NAME_MAX}
            placeholder={text.namePlaceholder}
            autoComplete="nickname"
            aria-invalid={nameTaken}
            aria-describedby={nameTaken ? 'name-taken' : undefined}
            className="h-13 rounded-xl border border-transparent bg-soft px-4 placeholder:text-faint focus:border-foreground focus:bg-card"
          />
          {nameTaken && (
            <p id="name-taken" role="alert" className="text-sm font-semibold text-destructive">
              {text.nameTaken}
            </p>
          )}
        </Card>

        <Card>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-[17px] font-bold">{text.photoLabel}</legend>
          <div className="mx-auto flex aspect-square w-40 items-center justify-center overflow-hidden rounded-2xl grid-sky">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="고른 사진 미리보기" className="size-full object-cover" />
            ) : (
              <>
                <EmptyPhotoFace className="size-24" />
                <span className="sr-only">{text.photoEmpty}</span>
              </>
            )}
          </div>
          {photo && !again ? (
            <ActionButton variant="secondary" onClick={() => setAgain(true)}>
              <RotateCcw className="size-5" aria-hidden="true" />
              {text.pickAgain}
            </ActionButton>
          ) : (
          <div className="grid grid-cols-[2fr_3fr] gap-3">
            <ActionButton variant="secondary" className="px-2 whitespace-nowrap" onClick={() => cameraRef.current?.click()}>
              <Camera className="size-5" aria-hidden="true" />
              {text.takePhoto}
            </ActionButton>
            <ActionButton variant="secondary" className="px-2 whitespace-nowrap" onClick={() => galleryRef.current?.click()}>
              <ImageIcon className="size-5" aria-hidden="true" />
              {text.pickGallery}
            </ActionButton>
          </div>
          )}
          <input ref={cameraRef} type="file" accept="image/*" capture="user" className="sr-only" tabIndex={-1} onChange={pickFile} aria-hidden="true" />
          <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pickFile} aria-hidden="true" />
          <p className="rounded-xl bg-sky-soft p-4 text-sm leading-[22px] text-sub text-pretty">{text.notice}</p>
        </fieldset>
        </Card>

        <div className="flex flex-col gap-3">
          <fieldset className="rounded-2xl border border-line bg-card px-5 py-2">
            <legend className="sr-only">{text.consentLabel}</legend>
            {text.consents.map((c) => (
              <label
                key={c.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg text-[15px] font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
              >
                <input
                  type="checkbox"
                  checked={consents[c.id]}
                  onChange={(e) => onDraftChange({ ...draft, consents: { ...consents, [c.id]: e.target.checked } })}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                    consents[c.id] ? 'border-foreground bg-foreground' : 'border-faint',
                  )}
                >
                  {consents[c.id] && <Check className="size-4 text-white" strokeWidth={3} />}
                </span>
                {c.label}
              </label>
            ))}
          </fieldset>
          <ActionButton type="submit" disabled={!ready} aria-describedby="photo-status">
            {text.submit}
          </ActionButton>
          <p id="photo-status" aria-live="polite" className="text-center text-sm font-medium text-faint">
            {ready ? text.ready : `${text.remainingPrefix}${missing.join(', ')}`}
          </p>
        </div>
      </form>
    </ScreenFrame>
  )
}
