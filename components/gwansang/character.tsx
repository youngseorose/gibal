import { LOOK_VALUES, SCENE_VALUES, type Look, type SceneId } from '@/lib/room-types'
import { cn } from '@/lib/utils'

const src = (part: string) => `/friends/${part}.webp`

/** 장면마다 머리가 놓이는 자리. 800칸 그림에서 얼굴 한가운데의 위치다. */
const HEAD_AT: Record<SceneId, [number, number]> = {
  leader: [400, 290],
  snacker: [528, 330],
  fire: [290, 290],
  rescue: [400, 370],
  fishing: [286, 330],
  castle: [540, 330],
  hammock: [400, 318],
  crab: [450, 306],
  treasure: [400, 300],
  raft: [500, 318],
  sprint: [480, 300],
  lock: [400, 320],
  backpack: [400, 330],
  strategy: [520, 330],
  teatime: [570, 330],
  counter: [330, 310],
  booking: [400, 300],
  detective: [430, 310],
  foodie: [520, 330],
  starlight: [400, 350],
  satto: [400, 390],
  market: [400, 310],
  slip: [500, 340],
  tavern: [400, 310],
  signal: [360, 370],
  boss: [400, 320],
  chef: [400, 350],
  bowls: [530, 330],
  gossip: [560, 330],
  cashier: [400, 300],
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

/** 모든 그림 부품의 주소 */
export const allFriendSources = [
  ...SCENE_VALUES.flatMap((s) => [`scene-${s}-bg`, `scene-${s}-body`, `scene-${s}-front`]),
  ...LOOK_VALUES.hair.flatMap((h) => LOOK_VALUES.hairColor.flatMap((c) => [`hair-${h}-${c}-back`, `hair-${h}-${c}-front`])),
  ...LOOK_VALUES.brow.map((v) => `brow-${v}`),
  ...LOOK_VALUES.eyes.map((v) => `eyes-${v}`),
  ...LOOK_VALUES.mouth.map((v) => `mouth-${v}`),
  'face',
  'glasses',
  'box',
].map(src)

/** 얼굴 그림의 주소를 뒤에서 앞으로 놓은 차례. blank면 눈썹, 눈, 입을 뺀다 */
export const headLayers = (look: Look, blank = false) =>
  [...backParts(look), ...frontParts(look)].filter((part) => !blank || !/^(brow|eyes|mouth)-/.test(part)).map(src)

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
