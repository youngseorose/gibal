import { DEFAULT_LOOK, SCENE_VALUES, type Look, type ReaderId, type SceneId, type SeatResult } from '@/lib/room-types'

/** 대신 줄 수 있는 역할. 장면 그림이 있는 것만 넣는다. */
export const FALLBACK_ROLES: Record<SceneId, { role: string; caption: string }> = {
  leader: { role: '첫날부터 대장 행세할 상', caption: '길은 모르는데 앞장은 선다' },
  snacker: { role: '비상식량을 몰래 먹을 상', caption: '식량이 왜 줄었을까요? (먹은 사람)' },
  fire: { role: '불 피우다 하루 다 보낼 상', caption: '불 붙이기 8시간째' },
  rescue: { role: '종일 구조 신호만 보낼 상', caption: '여기요!!! (갈매기였음)' },
  fishing: { role: '하루 종일 장화만 낚을 상', caption: '오늘 저녁은 장화 구이' },
  castle: { role: '집 대신 모래성만 지을 상', caption: '파도 오기 전까지만 우리 집' },
  hammock: { role: '섬에 정들어 안 돌아갈 상', caption: '구조대: 타세요 / 나: 먼저 가세요' },
  crab: { role: '꽃게한테 쫓겨 다닐 상', caption: '게 섰거라 (게가 한 말)' },
  treasure: { role: '보물 찾다 구덩이만 팔 상', caption: '보물 지도 (직접 그림)' },
  raft: { role: '뗏목으로 제자리만 돌 상', caption: '출발한 지 3시간째 (출발지)' },
}

const FALLBACK_QUOTES: Record<ReaderId, (role: string) => string> = {
  dosa: (role) => `볼 것도 없이 뻔하구나. ${role}이다. 말려도 소용없다.`,
  granny: (role) => `아이고, 할미는 딱 알겠네. ${role}이야. 어디 가서도 잘할 거야.`,
  mudang: (role) => `느낌 바로 옴. 이건 ${role} 확정. 신령님도 인정하심.`,
  eunuch: (role) => `뵙자마자 알겠사옵니다. ${role}이시옵니다. 소신은 끝까지 따르겠사옵니다.`,
  caster: (role) => `나왔습니다! 이건 ${role}이에요! 이견이 없습니다!`,
}

export function fallbackResult(readerId: ReaderId, scene: SceneId, look: Look = DEFAULT_LOOK): SeatResult {
  const { role, caption } = FALLBACK_ROLES[scene]
  return { nickname: '', role, basis: '', quote: FALLBACK_QUOTES[readerId](role), caption, scene, look, fallback: true }
}

/** 가장 덜 나온 역할의 장면. 열 명까지는 겹치지 않는다. */
export function leastUsedScene(usedRoles: string[]): SceneId {
  const count = (scene: SceneId) => usedRoles.filter((r) => r === FALLBACK_ROLES[scene].role).length
  return SCENE_VALUES.reduce((best, scene) => (count(scene) < count(best) ? scene : best))
}
