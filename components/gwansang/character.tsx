import type { Look, SceneId } from '@/lib/copy'
import { cn } from '@/lib/utils'

const src = (part: string) => `/friends/${part}.webp`

/** 장면마다 머리가 놓이는 자리. 800칸 그림에서 얼굴 한가운데의 위치다. */
const HEAD_AT: Record<SceneId, [number, number]> = {
  leader: [400, 290],
  snacker: [528, 330],
  fire: [290, 290],
  rescue: [400, 370],
}

const backParts = (l: Look) => [`hair-${l.hair}-${l.hairColor}-back`]
const frontParts = (l: Look) => [
  'face',
  `brow-${l.brow}`,
  `eyes-${l.eyes}`,
  `mouth-${l.mouth}`,
  ...(l.glasses ? ['glasses'] : []),
  `hair-${l.hair}-${l.hairColor}-front`,
]

export const sceneSources = (scene: SceneId, look: Look) =>
  [`scene-${scene}-bg`, `scene-${scene}-body`, `scene-${scene}-front`, ...backParts(look), ...frontParts(look)].map(src)

function Layers({ parts }: { parts: string[] }) {
  return parts.map((p) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={p} src={src(p)} alt="" draggable={false} className="absolute inset-0 size-full max-w-none select-none" />
  ))
}

/** 얼굴만. 정사각형 자리에 맞춰 커진다. */
export function CharacterHead({ look, className }: { look: Look; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('relative block aspect-square', className)}>
      <Layers parts={[...backParts(look), ...frontParts(look)]} />
    </span>
  )
}

/** 결과 카드의 장면: 배경 > 뒷머리 > 몸 > 얼굴 > 앞에 놓인 소품 */
export function CharacterScene({ scene, look, alt, className }: { scene: SceneId; look: Look; alt: string; className?: string }) {
  const [x, y] = HEAD_AT[scene]
  const at = { left: `${(x - 260) / 8}%`, top: `${(y - 270) / 8}%`, width: '65%' }
  return (
    <div role="img" aria-label={alt} className={cn('relative aspect-square overflow-hidden', className)}>
      <Layers parts={[`scene-${scene}-bg`]} />
      <span className="absolute aspect-square" style={at}>
        <Layers parts={backParts(look)} />
      </span>
      <Layers parts={[`scene-${scene}-body`]} />
      <span className="absolute aspect-square" style={at}>
        <Layers parts={frontParts(look)} />
      </span>
      <Layers parts={[`scene-${scene}-front`]} />
    </div>
  )
}
