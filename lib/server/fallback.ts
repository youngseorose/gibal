import { DEFAULT_LOOK, SITUATION_SCENES, type Look, type ReaderId, type SceneId, type SeatResult, type SituationId } from '@/lib/room-types'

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
  sprint: { role: '제일 먼저 뛸 상', caption: '의리는 도착해서 찾겠습니다' },
  lock: { role: '문단속을 책임질 상', caption: '문 잠갔지? 진짜 잠갔지?' },
  backpack: { role: '간식부터 챙길 상', caption: '세상은 망해도 과자는 챙긴다' },
  strategy: { role: '작전만 짜다 해 질 상', caption: '작전은 26개, 실행은 0개' },
  teatime: { role: '좀비와 대화해 볼 상', caption: '선생님, 일단 말로 하시죠' },
  counter: { role: '사장님과 협상할 상', caption: '사장님, 저희 사연 좀 들어 보세요' },
  booking: { role: '바로 다른 숙소를 찾을 상', caption: '다들 놀랄 때 혼자 예약 딸깍' },
  detective: { role: '누가 예약했는지 추궁할 상', caption: '범인은 이 안에 있다' },
  foodie: { role: '일단 밥부터 먹자고 할 상', caption: '잘 곳은 없어도 맛집은 있다' },
  starlight: { role: '노숙도 추억이라고 할 상', caption: '별이 쏟아지는 숙소 (천장 없음)' },
  satto: { role: '하루 만에 사또 행세할 상', caption: '온 지 하루, 벌써 "여봐라"' },
  market: { role: '장터에서 돈을 쓸어 담을 상', caption: '엽전 냄새를 맡았다' },
  slip: { role: '말투 때문에 바로 들킬 상', caption: '"헐 대박" 하고 잡혀감' },
  tavern: { role: '주막에 눌러앉을 상', caption: '주모, 여기 국밥 하나 더' },
  signal: { role: '돌아갈 방법만 찾을 상', caption: '조선 3일 차, 와이파이 찾는 중' },
  boss: { role: '사장 행세만 할 상', caption: '직함은 사장, 업무는 뒷짐' },
  chef: { role: '주방을 혼자 책임질 상', caption: '다 나가, 내가 할게' },
  bowls: { role: '손님보다 많이 먹을 상', caption: '맛 검사 중입니다 (세 그릇째)' },
  gossip: { role: '단골과 수다 떨 상', caption: '주문은 까먹고 근황은 다 앎' },
  cashier: { role: '계산대를 꼭 지킬 상', caption: '10원까지 맞아야 퇴근' },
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

/** 그 상황에서 가장 덜 나온 역할의 장면. 꽉 찬 방에서도 한 역할은 두 명까지만 나온다. */
export function leastUsedScene(situationId: SituationId, usedRoles: string[]): SceneId {
  const count = (scene: SceneId) => usedRoles.filter((r) => r === FALLBACK_ROLES[scene].role).length
  const scenes: readonly SceneId[] = SITUATION_SCENES[situationId]
  return scenes.reduce((best, scene) => (count(scene) < count(best) ? scene : best))
}
