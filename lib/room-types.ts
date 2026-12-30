/** 화면과 서버가 함께 쓰는 타입과 값 */

/** 고를 수 있는 생김새. 값마다 public/friends 안의 그림 부품과 짝이 맞는다. */
export const LOOK_VALUES = {
  hair: ['short', 'bob', 'long', 'tied', 'curly', 'hat'],
  hairColor: ['black', 'brown', 'light'],
  brow: ['up', 'straight', 'round'],
  eyes: ['dot', 'round', 'long', 'side'],
  mouth: ['open', 'smile', 'smirk', 'tight'],
} as const

export type Look = { [K in keyof typeof LOOK_VALUES]: (typeof LOOK_VALUES)[K][number] } & { glasses: boolean }

/** 상황마다 고를 수 있는 장면. 값마다 public/friends 안의 scene-* 그림 세 장과 짝이 맞는다. */
export const SITUATION_SCENES = {
  island: ['leader', 'snacker', 'fire', 'rescue', 'fishing', 'castle', 'hammock', 'crab', 'treasure', 'raft'],
  zombie: ['sprint', 'lock', 'backpack', 'strategy', 'teatime'],
  travel: ['counter', 'booking', 'detective', 'foodie', 'starlight'],
  joseon: ['satto', 'market', 'slip', 'tavern', 'signal'],
  diner: ['boss', 'chef', 'bowls', 'gossip', 'cashier'],
} as const
export type SituationId = keyof typeof SITUATION_SCENES
export const SITUATION_IDS = Object.keys(SITUATION_SCENES) as SituationId[]
export type SceneId = (typeof SITUATION_SCENES)[SituationId][number]
export const SCENE_VALUES: readonly SceneId[] = SITUATION_IDS.flatMap((id) => [...SITUATION_SCENES[id]])

export const READER_IDS = ['dosa', 'granny', 'mudang', 'eunuch', 'caster'] as const
export type ReaderId = (typeof READER_IDS)[number]

/** 공개 전에 모두에게 똑같이 보이는 얼굴이자, AI가 실패했을 때의 생김새 */
export const DEFAULT_LOOK: Look = { hair: 'short', hairColor: 'black', glasses: false, brow: 'round', eyes: 'dot', mouth: 'smile' }

export const MIN_PEOPLE = 2
export const MAX_PEOPLE = 10
export const NAME_MAX = 8

export type ConsentId = 'self' | 'adult' | 'send'

/** 한 사람의 결과. 공개 전에는 서버 밖으로 나가지 않는다. */
export type SeatResult = {
  nickname: string
  role: string
  basis: string
  quote: string
  caption: string
  scene: SceneId
  look: Look
  /** 준비된 결과로 대신했는지 */
  fallback: boolean
}

export type RevealedCard = SeatResult & { no: number; name: string }

export type WaitingSeat = { no: number; name: string; status: 'ready' | 'drawing' }

/** 서버가 돌려주는 방의 모습. revealed에만 관상가와 결과가 있다. */
export type RoomView =
  | { phase: 'missing' }
  | { phase: 'closed' }
  | { phase: 'locked' }
  | { phase: 'full' }
  | { phase: 'open'; headcount: number; isHost: boolean; names: string[] }
  | { phase: 'waiting'; headcount: number; isHost: boolean; hostSeated: boolean; seats: WaitingSeat[] }
  | { phase: 'gathering'; partial: boolean }
  | { phase: 'revealed'; readerId: ReaderId; situation: string; cards: RevealedCard[] }

/** copy는 서버만 열 수 있는 내 자리의 사본이다. */
export type RoomResponse = { view: RoomView; copy?: string }

export type SeatFailure = 'missing' | 'closed' | 'locked' | 'full' | 'name' | 'invalid' | 'noFace' | 'manyFaces'
export type SeatResponse = { ok: true; copy: string } | { ok: false; reason: SeatFailure }

export const CLIENT_HEADER = 'x-client-id'
/** 사본을 잃어버린 폰이 다시 달라고 할 때 붙인다. */
export const NEED_COPY_HEADER = 'x-need-copy'
/** 이미 앉은 줄 아는 폰이 붙인다. 저장 공간이 늦을 때 서버가 "자리 없음"을 바로 믿지 않게 한다. */
export const SEATED_HEADER = 'x-seated'
