import type { SituationId } from '@/lib/room-types'

/** 상황의 이름과, 지시문에서 그 상황을 부르는 말 */
export const SITUATIONS: Record<SituationId, { text: string; place: string }> = {
  island: { text: '우리가 무인도에 떨어진다면?', place: '무인도' },
  zombie: { text: '우리 동네에 좀비가 나타난다면?', place: '좀비가 나타난 동네' },
  travel: { text: '여행을 갔는데 숙소 예약이 안 돼 있다면?', place: '숙소 없는 여행지' },
  joseon: { text: '다 같이 조선 시대로 떨어진다면?', place: '조선 시대' },
  diner: { text: '우리끼리 식당을 차린다면?', place: '우리 식당' },
}
