import type { ConsentId, Look, ReaderId, SceneId } from './room-types'

export type ScreenId =
  | '1A'
  | '1B'
  | '2A'
  | '2B'
  | '3A'
  | '3B'
  | '3C'
  | '4A'
  | '4B'
  | ErrorId

export type ErrorId = 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7' | 'E8' | 'E9'

export const DEFAULT_PEOPLE = 4

/** 화면을 오가도 남아 있어야 하는 입력값 */
export type PhotoDraft = { name: string; consents: Record<ConsentId, boolean> }
export const EMPTY_DRAFT: PhotoDraft = { name: '', consents: { self: false, adult: false, send: false } }

export const SCREEN_LIST: { id: ScreenId; label: string }[] = [
  { id: '1A', label: '1-A 시작' },
  { id: '1B', label: '1-B 방 만든 뒤' },
  { id: '2A', label: '2-A 사진 넣기' },
  { id: '2B', label: '2-B 얼굴 재는 중' },
  { id: '3A', label: '3-A 대기' },
  { id: '3B', label: '3-B 빼고 공개 확인' },
  { id: '3C', label: '3-C 다 모임' },
  { id: '4A', label: '4-A 관상가 등장' },
  { id: '4B', label: '4-B 결과 카드' },
  { id: 'E1', label: 'E1 없는 방' },
  { id: 'E2', label: 'E2 사라진 방' },
  { id: 'E3', label: 'E3 얼굴 안 보임' },
  { id: 'E4', label: 'E4 얼굴 여러 개' },
  { id: 'E5', label: 'E5 다 찬 방' },
  { id: 'E6', label: 'E6 이미 공개' },
  { id: 'E7', label: 'E7 인원 부족' },
  { id: 'E8', label: 'E8 연결 끊김' },
  { id: 'E9', label: 'E9 사진 못 엶' },
]

export const devMenu = {
  toggle: '화면 보기',
  close: '닫기',
  roleLabel: '보는 사람',
  host: '방장으로 보기',
  guest: '친구로 보기',
  readerLabel: '관상가 고르기',
}

export const start = {
  bubble: '내가 방장이 될 상인가?',
  title: '단톡방 관상 놀이',
  description: '지금 모인 친구끼리 하는 놀이예요.',
  headcountLabel: '몇 명이서 할까요?',
  decrease: '한 명 줄이기',
  increase: '한 명 늘리기',
  create: '방 만들기',
  joinTitle: '방 번호로 들어가기',
  joinDigitLabel: (n: number) => `방 번호 ${n}번째 숫자`,
  join: '들어가기',
}

export function headcountLine(n: number) {
  if (n <= 2) return '둘이서? 이건 상견례다.'
  if (n === 3) return '셋이면 한 명은 꼭 늦는다.'
  if (n === 4) return '딱 좋다. 싸워도 2 대 2다.'
  if (n <= 7) return '절반은 읽고 답이 없을 인원이다.'
  return '이 인원이 다 모이면 그게 기적이다.'
}

export const roomCreated = {
  bubble: '방장이 될 상이었다.',
  roomLabel: '방 번호',
  revealNote: (n: number) => `${n}명이 모이면 공개돼요.`,
  hostNote: '내 사진도 넣어야 “사진 안 넣은 사람 빼고 공개”를 누를 수 있어요.',
  copyInvite: '초대 문구 복사',
  copied: '복사 딸깍. 단톡방에 붙여넣으면 끝.',
  goPhoto: '내 사진 넣으러 가기',
}

export const copyFailed = '복사가 안 돼요. 아래 글을 길게 눌러 복사해 주세요.'
export const inviteText = (code: string, url: string) => `관상 보러 와! ${url} 방 번호 ${code}`

export const photo = {
  roomTag: (code: string) => `방 ${code}`,
  bubble: '어허, 얼굴을 보여야 관상을 보지.',
  nameLabel: '이름',
  namePlaceholder: '1~8자',
  photoLabel: '사진',
  photoEmpty: '아직 사진이 없어요',
  takePhoto: '사진 찍기',
  pickGallery: '갤러리에서 고르기',
  pickAgain: '다시 고르기',
  nameTaken: '이미 있는 이름이에요. 다른 이름을 써 주세요.',
  notice:
    '사진은 관상을 보려고 Google AI로 보내요. 무료 시험판이라 Google이 사진을 제품 개선에 쓰거나 사람이 볼 수 있어요. 이 사이트는 사진을 저장하지 않고, 이름과 결과는 길어도 이틀 뒤 지워요.',
  consentLabel: '확인',
  consents: [
    { id: 'self', label: '본인 사진이에요' },
    { id: 'adult', label: '만 18세 이상이에요' },
    { id: 'send', label: '사진을 Google AI로 보내는 데 동의해요' },
  ] satisfies { id: ConsentId; label: string }[],
  submit: '사진 넣기',
  remainingPrefix: '아직 남은 것: ',
  ready: '넣은 뒤에는 바꿀 수 없어요.',
  missing: { name: '이름', photo: '사진', consent: '체크' },
}

export const measuring = {
  steps: ['눈썹 끝 높이 재는 중', '입꼬리 각도 재는 중', '턱선에 각도기 대는 중', '관상가 안경 닦는 중'],
  /** 문구 하나를 보여주는 시간 */
  stepMs: 1200,
  /** 답이 빨리 와도 이만큼은 보여준다 */
  minimumMs: 3000,
}

export type SeatStatus = 'ready' | 'drawing' | 'empty'

export const waiting = {
  roomTag: (code: string) => `방 ${code}`,
  progress: (done: number, total: number) => `${total}명 중 ${done}명이 넣었어요`,
  copyInvite: '초대 문구 복사',
  copied: '복사 딸깍. 단톡방에 붙여넣으면 끝.',
  revealPartial: '사진 안 넣은 사람 빼고 공개',
  needTwo: '두 명부터 공개할 수 있어요.',
  status: {
    ready: '준비됐어요',
    drawing: '관상가가 그리는 중',
  } satisfies Record<Exclude<SeatStatus, 'empty'>, string>,
  emptyLeft: (n: number) => `${['한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'][n - 1] ?? n} 자리 남았어요`,
  emptyName: '빈자리',
}

/** 기다린 시간에 따라 바뀌는 부적의 한마디. 내가 사진을 넣은 때부터 센다 (D7). */
export function waitingLine({ minutes, empty, onlyHostMissing }: { minutes: number; empty: number; onlyHostMissing: boolean }) {
  if (onlyHostMissing) return '방장 없는 방장팀이다.'
  if (minutes < 1) return '착석 야호.'
  if (minutes < 5) return '제일 가까이 사는 애가 제일 늦는다.'
  if (minutes < 10) return '‘가는 중’이면 아직 집이다.'
  if (minutes < 30) return '늦었다고 생각할 땐 진짜 늦은 거다.'
  return empty === 1 ? '한 명이 안 왔다. 누군지는 다들 안다.' : '단톡방에 한 번 더 외쳐라.'
}

export const revealConfirm = {
  title: (n: number) => `지금 넣은 ${n}명만 공개할까요?`,
  body: '늦는 친구는 이번 판에 못 들어와요.',
  confirm: (n: number) => `${n}명만 공개`,
  cancel: '더 기다리기',
}

export const gathered = {
  bubble: '무야~호~! 그만큼 다 모였다는 거지.',
  /** 빼고 공개했을 때 */
  partialBubble: '올 사람은 다 왔다.',
  status: '마지막 그림을 그리고 있어요.',
  bubble2: '눈 감아라. 아직 보지 마라.',
}

export const readerIntro = {
  label: '오늘의 관상가',
  situationLabel: '상황',
  durationMs: 2000,
}

export type Reader = {
  id: ReaderId
  name: string
  /** public/readers 안의 그림. 얼굴을 바꾸려면 이 파일만 교체하면 된다. */
  image: string
  greeting: string
  stamp: string
}

export const readers: Reader[] = [
  {
    id: 'dosa',
    name: '독설 도사',
    image: '/readers/dosa.png',
    greeting: '다들 앉아라. 할 말이 많다.',
    stamp: '뻔하다',
  },
  {
    id: 'granny',
    name: '칭찬 할머니',
    image: '/readers/granny.png',
    greeting: '아이고, 우리 강아지들 다 왔네.',
    stamp: '내 새끼 최고',
  },
  {
    id: 'mudang',
    name: 'MZ 무당',
    image: '/readers/mudang.png',
    greeting: '올해 제일 영크크한 무당 등장.',
    stamp: '야르',
  },
  {
    id: 'eunuch',
    name: '아부 내관',
    image: '/readers/eunuch.png',
    greeting: '귀한 분들을 한자리에서 뵙다니요.',
    stamp: '지당하옵니다',
  },
  {
    id: 'caster',
    name: '흥분한 해설위원',
    image: '/readers/caster.png',
    greeting: '네! 선수들 입장합니다!',
    stamp: '히트다 히트',
  },
]

export const results = {
  newRoom: '새 방 만들기',
  heading: '관상 결과',
  fallback: '관상가가 바빠서 준비된 결과로 대신했어요',
}

const HAIR_WORD: Record<Look['hair'], string> = { short: '짧은 머리', bob: '단발', long: '긴 머리', tied: '묶은 머리', curly: '곱슬머리', hat: '모자 쓴' }
const SCENE_WORD: Record<SceneId, string> = {
  leader: '나뭇잎 왕관을 쓰고 바위 위에서 팔을 뻗고 있다',
  snacker: '바위 뒤에서 통조림을 안고 있다',
  fire: '연기도 안 나는 장작에 나뭇가지를 비비고 있다',
  rescue: '양손에 깃발을 들고 있고 머리 위로 갈매기가 날아간다',
  fishing: '낚싯대로 장화를 낚아 올리고 있다',
  castle: '커다란 모래성 옆에 앉아 삽을 들고 있다',
  hammock: '야자나무에 건 해먹에 앉아 야자열매 음료를 들고 있다',
  crab: '꽃게에게 쫓겨 두 팔을 들고 달아나고 있다',
  treasure: '구덩이 안에서 보물 지도와 삽을 들고 있다',
  raft: '돛을 단 뗏목 위에서 노를 젓고 있다',
  sprint: '멀리서 따라오는 좀비를 뒤로하고 먼지를 일으키며 달리고 있다',
  lock: '자물쇠 세 개를 채운 문을 등으로 막고 있다',
  backpack: '빵과 과자가 삐져나온 커다란 배낭을 메고 있다',
  strategy: '화살표만 가득한 칠판을 막대로 가리키고 있다',
  teatime: '좀비에게 찻잔을 건네고 있다',
  counter: '숙소 카운터에 기대 음료수를 내밀고 있다',
  booking: '캐리어에 앉아 폰을 두드리고 있다',
  detective: '돋보기와 손전등을 들고 있다',
  foodie: '숟가락을 들고 식당을 가리키고 있다',
  starlight: '캐리어를 베고 이불을 덮은 채 별이 뜬 하늘 아래 누워 있다',
  satto: '사또 모자를 쓰고 부채를 펼치고 있다',
  market: '장터 좌판 앞에서 엽전 꾸러미를 들고 있다',
  slip: '두 손으로 입을 막고 있고 뒤에 포졸이 서 있다',
  tavern: '주막 평상에 앉아 커다란 국밥 그릇을 안고 있다',
  signal: '기와지붕 위에서 폰을 높이 들고 있다',
  boss: '선글라스를 쓰고 커다란 의자에 앉아 있다',
  chef: '앞치마를 두르고 프라이팬 두 개를 들고 있다',
  bowls: '높이 쌓은 빈 그릇 옆에서 숟가락을 들고 있다',
  gossip: '손님 옆에 의자를 끌어다 앉아 이야기하고 있다',
  cashier: '계산대를 두 팔로 끌어안고 있다',
}
/** 그림을 못 보는 사람에게 읽어 주는 설명 */
export const sceneAlt = (scene: SceneId, look: Look) => `${look.glasses ? '안경 쓴 ' : ''}${HAIR_WORD[look.hair]} 캐릭터가 ${SCENE_WORD[scene]}`

export type ErrorIcon = 'door' | 'run' | 'shy' | 'faces' | 'chair' | 'bus' | 'mirror' | 'wifi' | 'stone'
export type ErrorAction = 'start' | 'create' | 'photo' | 'rejoin' | null

export const errors: Record<
  ErrorId,
  { line: string; body: string; button: string | null; action: ErrorAction; icon: ErrorIcon }
> = {
  E1: { line: '문을 잘못 두드렸다.', body: '그런 방이 없어요. 번호를 다시 확인해 주세요.', button: '번호 다시 넣기', action: 'rejoin', icon: 'door' },
  E2: { line: '방이 야반도주했다.', body: '방이 사라졌어요. 새로 만들어 주세요.', button: '방 만들기', action: 'create', icon: 'run' },
  E3: { line: '얼굴이 낯을 가린다.', body: '얼굴이 잘 안 보여요. 앞을 보고 찍은 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'shy' },
  E4: { line: '형이 왜 거기서 나와?', body: '얼굴이 여러 개 보여요. 혼자 나온 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'faces' },
  E5: { line: '의자가 방금 다 찼다.', body: '이미 다 모였어요.', button: '시작으로', action: 'start', icon: 'chair' },
  E6: { line: '버스 떠났다.', body: '이미 공개된 방이에요. 사진을 넣은 사람만 볼 수 있어요.', button: '시작으로', action: 'start', icon: 'bus' },
  E7: { line: '혼자 보는 관상은 거울이다.', body: '두 명이 안 모여서 방을 닫았어요.', button: '방 만들기', action: 'create', icon: 'mirror' },
  E8: { line: '신령님 와이파이가 끊겼다.', body: '연결이 끊겼어요. 다시 연결하고 있어요.', button: null, action: null, icon: 'wifi' },
  E9: { line: '사진이 돌처럼 굳었다.', body: '사진을 열지 못했어요. 다른 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'stone' },
}

export const guestbook = {
  title: '방명록',
  nicknameLabel: '닉네임',
  nicknamePlaceholder: '닉네임 (안 써도 돼요)',
  anonymous: '익명',
  messageLabel: '남길 말',
  messagePlaceholder: '별 안에 남길 말을 적어 주세요',
  notice: '누구나 볼 수 있고 계속 남아요. 남긴 뒤에는 고치거나 지울 수 없으니 개인정보는 쓰지 마세요.',
  submit: '남기기',
  done: '글을 남겼어요.',
  failure: {
    invalid: '글을 남기지 못했어요. 내용을 다시 확인해 주세요.',
    tooMany: '글이 너무 많이 올라왔어요. 10분쯤 뒤에 다시 남겨 주세요.',
    offline: '글을 남겼는지 확인하지 못했어요. 새로고침해서 글이 있는지 봐 주세요.',
  },
  listLabel: '남긴 글',
  empty: '아직 글이 없어요. 첫 글을 남겨 주세요.',
  loading: '글을 불러오고 있어요.',
  loadFailed: '글을 불러오지 못했어요.',
  retry: '다시 불러오기',
  more: '더 보기',
}
