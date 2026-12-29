'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Check, ImageIcon } from 'lucide-react'
import { NAME_MAX, glassesOptions, hairColorOptions, hairOptions, photo, type HairColor, type HairStyle, type Player } from '@/lib/copy'
import { cn } from '@/lib/utils'
import { EmptyPhotoFace } from '../art/misc'
import { HairIcon } from '../art/hair-icon'
import { CharacterHead } from '../character'
import { Chip } from '../chip'
import { Card, ScreenFrame } from '../frame'
import { ActionButton } from '../ink-button'
import { MascotSays } from '../speech-bubble'

export function PhotoScreen({
  roomCode,
  takenNames,
  onSubmit,
}: {
  roomCode: string
  takenNames: string[]
  onSubmit: (player: Player) => void
}) {
  const [name, setName] = useState('')
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [hair, setHair] = useState<HairStyle | null>(null)
  const [hairColor, setHairColor] = useState<HairColor>('black')
  const [glasses, setGlasses] = useState<string>(glassesOptions[1])
  const [consent, setConsent] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    setPhotoUrl(URL.createObjectURL(file))
  }

  const trimmed = name.trim()
  const nameTaken = takenNames.includes(trimmed)
  const missing = [
    (trimmed.length < 1 || nameTaken) && photo.missing.name,
    !photoUrl && photo.missing.photo,
    !hair && photo.missing.hair,
    !consent && photo.missing.consent,
  ].filter(Boolean) as string[]
  const ready = missing.length === 0
  const hairLine = hairOptions.find((h) => h.id === hair)?.line ?? photo.bubble

  return (
    <ScreenFrame topLabel={photo.roomTag(roomCode)}>
      <MascotSays live className="py-1">
        {hairLine}
      </MascotSays>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready && hair) onSubmit({ name: trimmed, hair, hairColor, glasses: glasses === glassesOptions[0] })
        }}
      >
        <Card className="flex flex-col gap-3">
          <label htmlFor="player-name" className="text-[17px] font-bold">
            {photo.nameLabel}
          </label>
          <input
            id="player-name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
            maxLength={NAME_MAX}
            placeholder={photo.namePlaceholder}
            autoComplete="nickname"
            aria-invalid={nameTaken}
            aria-describedby={nameTaken ? 'name-taken' : undefined}
            className="h-13 rounded-xl border border-transparent bg-soft px-4 placeholder:text-faint focus:border-foreground focus:bg-card"
          />
          {nameTaken && (
            <p id="name-taken" role="alert" className="text-sm font-semibold text-destructive">
              {photo.nameTaken}
            </p>
          )}
        </Card>

        <Card>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-[17px] font-bold">{photo.photoLabel}</legend>
          <div className="mx-auto flex aspect-square w-40 items-center justify-center overflow-hidden rounded-2xl grid-sky">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="고른 사진 미리보기" className="size-full object-cover" />
            ) : (
              <>
                <EmptyPhotoFace className="size-24" />
                <span className="sr-only">{photo.photoEmpty}</span>
              </>
            )}
          </div>
          <div className="grid grid-cols-[2fr_3fr] gap-3">
            <ActionButton variant="secondary" className="px-2 whitespace-nowrap" onClick={() => cameraRef.current?.click()}>
              <Camera className="size-5" aria-hidden="true" />
              {photo.takePhoto}
            </ActionButton>
            <ActionButton variant="secondary" className="px-2 whitespace-nowrap" onClick={() => galleryRef.current?.click()}>
              <ImageIcon className="size-5" aria-hidden="true" />
              {photo.pickGallery}
            </ActionButton>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="user" className="sr-only" tabIndex={-1} onChange={pickFile} aria-hidden="true" />
          <input ref={galleryRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pickFile} aria-hidden="true" />
          <p className="rounded-xl bg-sky-soft p-4 text-sm leading-[22px] text-sub text-pretty">{photo.notice}</p>
        </fieldset>
        </Card>

        <Card className="flex flex-col gap-6">
          <div role="img" aria-label={photo.previewAlt} className="grid-sky flex h-44 items-center justify-center overflow-hidden rounded-xl">
            <CharacterHead
              look={{ hair: hair ?? 'short', hairColor, glasses: glasses === glassesOptions[0], brow: 'round', eyes: 'dot', mouth: 'smile' }}
              className="h-[104%]"
            />
          </div>
          <fieldset>
            <legend className="mb-3 text-[17px] font-bold">{photo.hairLabel}</legend>
            <div className="flex flex-wrap gap-2">
              {hairOptions.map((opt) => (
                <Chip key={opt.id} name="hair" value={opt.id} checked={hair === opt.id} onChange={() => setHair(opt.id)}>
                  <HairIcon hair={opt.id} className="size-5" />
                  {opt.label}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-[17px] font-bold">{photo.hairColorLabel}</legend>
            <div className="flex flex-wrap gap-2">
              {hairColorOptions.map((opt) => (
                <Chip key={opt.id} name="hair-color" value={opt.id} checked={hairColor === opt.id} onChange={() => setHairColor(opt.id)}>
                  {opt.label}
                </Chip>
              ))}
            </div>
          </fieldset>
          <ChipGroup legend={photo.glassesLabel} name="glasses" options={glassesOptions} value={glasses} onChange={setGlasses} />
        </Card>

        <div className="flex flex-col gap-3">
          <label className="flex min-h-14 rounded-2xl border border-line bg-card px-5 font-bold cursor-pointer items-center gap-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="sr-only" />
            <span
              aria-hidden="true"
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
                consent ? 'border-foreground bg-foreground' : 'border-faint',
              )}
            >
              {consent && <Check className="size-4 text-white" strokeWidth={3} />}
            </span>
            {photo.consent}
          </label>
          <ActionButton type="submit" disabled={!ready} aria-describedby="photo-status">
            {photo.submit}
          </ActionButton>
          <p id="photo-status" aria-live="polite" className="text-center text-sm font-medium text-faint">
            {ready ? photo.ready : `${photo.remainingPrefix}${missing.join(', ')}`}
          </p>
        </div>
      </form>
    </ScreenFrame>
  )
}

function ChipGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string
  name: string
  options: readonly string[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-[17px] font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <Chip key={opt} name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)}>
            {opt}
          </Chip>
        ))}
      </div>
    </fieldset>
  )
}
