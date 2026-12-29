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

export type HairStyle = 'short' | 'bob' | 'long' | 'tied' | 'curly' | 'hat'
export type HairColor = 'black' | 'brown' | 'light'

/** 캐릭터 한 명의 생김새. 값마다 public/friends 안의 그림 부품과 짝이 맞는다. */
export type Look = {
  hair: HairStyle
  hairColor: HairColor
  glasses: boolean
  brow: 'up' | 'straight' | 'round'
  eyes: 'dot' | 'round' | 'long' | 'side'
  mouth: 'open' | 'smile' | 'smirk' | 'tight'
}

/** 사진 넣기 화면에서 적은 것. 생김새는 AI가 사진에서 본다. */
export type Player = { name: string }

export type ConsentId = 'self' | 'adult' | 'send'
/** 화면을 오가도 남아 있어야 하는 입력값 */
export type PhotoDraft = { name: string; consents: Record<ConsentId, boolean> }
export const EMPTY_DRAFT: PhotoDraft = { name: '', consents: { self: false, adult: false, send: false } }

export const ROOM_CODE = '4827'
export const MIN_PEOPLE = 2
export const MAX_PEOPLE = 10
export const DEFAULT_PEOPLE = 4
export const NAME_MAX = 8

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
  durationMs: 3000,
}

export type SeatStatus = 'ready' | 'drawing' | 'empty'

export const waiting = {
  roomTag: (code: string) => `방 ${code}`,
  progress: (done: number, total: number) => `${total}명 중 ${done}명이 넣었어요`,
  bubble: '한 명이 안 왔다. 누군지는 다들 안다.',
  copyInvite: '초대 문구 복사',
  copied: '복사 딸깍. 단톡방에 붙여넣으면 끝.',
  revealPartial: '사진 안 넣은 사람 빼고 공개',
  status: {
    ready: '준비됐어요',
    drawing: '관상가가 그리는 중',
    empty: '한 자리 남았어요',
  } satisfies Record<SeatStatus, string>,
  emptyName: '빈자리',
}

export type Seat = { name: string; status: SeatStatus; look?: Look }

export const seats: Seat[] = [
  { name: '민수', status: 'ready', look: { hair: 'short', hairColor: 'black', glasses: false, brow: 'round', eyes: 'dot', mouth: 'smile' } },
  { name: '지영', status: 'ready', look: { hair: 'long', hairColor: 'black', glasses: false, brow: 'round', eyes: 'dot', mouth: 'smile' } },
  { name: '현우', status: 'drawing', look: { hair: 'short', hairColor: 'brown', glasses: true, brow: 'straight', eyes: 'dot', mouth: 'tight' } },
  { name: '빈자리', status: 'empty' },
]

export const revealConfirm = {
  title: (n: number) => `지금 넣은 ${n}명만 공개할까요?`,
  body: '늦는 친구는 이번 판에 못 들어와요.',
  confirm: (n: number) => `${n}명만 공개`,
  cancel: '더 기다리기',
}

export const gathered = {
  bubble: '무야~호~! 그만큼 다 모였다는 거지.',
  status: '마지막 그림을 그리고 있어요.',
  bubble2: '눈 감아라. 아직 보지 마라.',
  durationMs: 3000,
}

export const readerIntro = {
  label: '오늘의 관상가',
  situationLabel: '상황',
  situation: '우리가 무인도에 떨어진다면?',
  durationMs: 2000,
}

export type ReaderId = 'dosa' | 'granny' | 'mudang' | 'eunuch' | 'caster'

export type Reader = {
  id: ReaderId
  name: string
  /** public/readers 안의 그림. 얼굴을 바꾸려면 이 파일만 교체하면 된다. */
  image: string
  greeting: string
  stamp: string
  /** AI를 붙이기 전까지 쓰는 결과 대사 */
  say: (card: ResultCard) => string
}

export const readers: Reader[] = [
  {
    id: 'dosa',
    name: '독설 도사',
    image: '/readers/dosa.png',
    greeting: '다들 앉아라. 할 말이 많다.',
    stamp: '뻔하다',
    say: (c) => c.quote,
  },
  {
    id: 'granny',
    name: '칭찬 할머니',
    image: '/readers/granny.png',
    greeting: '아이고, 우리 강아지들 다 왔네.',
    stamp: '내 새끼 최고',
    say: (c) => `아이고, ${c.trait} 걸 보니 할미는 딱 알겠네. ${c.role}이야. 어디 가서도 잘할 거야.`,
  },
  {
    id: 'mudang',
    name: 'MZ 무당',
    image: '/readers/mudang.png',
    greeting: '올해 제일 영크크한 무당 등장.',
    stamp: '야르',
    say: (c) => `${c.trait} 거 실화? 이건 ${c.role} 확정. 신령님도 인정하심.`,
  },
  {
    id: 'eunuch',
    name: '아부 내관',
    image: '/readers/eunuch.png',
    greeting: '귀한 분들을 한자리에서 뵙다니요.',
    stamp: '지당하옵니다',
    say: (c) => `${c.trait} 것을 뵈오니 알겠사옵니다. ${c.role}이시옵니다. 소신은 끝까지 따르겠사옵니다.`,
  },
  {
    id: 'caster',
    name: '흥분한 해설위원',
    image: '/readers/caster.png',
    greeting: '네! 선수들 입장합니다!',
    stamp: '히트다 히트',
    say: (c) => `${c.trait} 게 보입니다! 이건 ${c.role}이에요! 이견이 없습니다!`,
  },
]

export type SceneId = 'leader' | 'snacker' | 'fire' | 'rescue'

export type ResultCard = {
  caption: string
  name: string
  /** AI가 지은 캐릭터 이름. 대신 쓰는 결과에서는 비운다. */
  nickname?: string
  role: string
  basis: string
  /** 대사 안에 넣는 꼴 */
  trait: string
  quote: string
  scene: SceneId
  sceneAlt: string
  look: Look
}

export const results = {
  newRoom: '새 방 만들기',
  heading: '관상 결과',
}

export const resultCards: ResultCard[] = [
  {
    caption: '길은 모르는데 앞장은 선다',
    name: '민수',
    nickname: '섬마을 고집왕',
    role: '첫날부터 대장 행세할 상',
    basis: '눈썹 끝이 올라감',
    trait: '눈썹 끝이 올라간',
    quote: '눈썹 끝이 올라갔구나. 첫날부터 대장 행세를 하다가 길을 잃어도 끝까지 우길 상이다.',
    scene: 'leader',
    sceneAlt: '나뭇잎 왕관을 쓴 캐릭터가 바위 위에서 팔을 뻗고 있다',
    look: { hair: 'short', hairColor: 'black', glasses: false, brow: 'up', eyes: 'dot', mouth: 'open' },
  },
  {
    caption: '식량이 왜 줄었을까요? (먹은 사람)',
    name: '지영',
    nickname: '통조림 파수꾼',
    role: '비상식량을 몰래 먹을 상',
    basis: '입꼬리가 올라감',
    trait: '입꼬리가 올라간',
    quote: '입꼬리가 올라갔구나. 식량이 줄었다고 제일 크게 놀라는 척할 상이다.',
    scene: 'snacker',
    sceneAlt: '긴 머리 캐릭터가 바위 뒤에서 통조림을 안고 있다',
    look: { hair: 'long', hairColor: 'black', glasses: false, brow: 'round', eyes: 'side', mouth: 'smirk' },
  },
  {
    caption: '불 붙이기 8시간째',
    name: '현우',
    nickname: '장작 외길인생',
    role: '불 피우다 하루 다 보낼 상',
    basis: '눈썹이 곧음',
    trait: '눈썹이 곧은',
    quote: '눈썹이 곧구나. 불 하나 붙이겠다고 해가 질 때까지 비비고 있을 상이다.',
    scene: 'fire',
    sceneAlt: '안경 쓴 캐릭터가 연기도 안 나는 장작에 나뭇가지를 비비고 있다',
    look: { hair: 'short', hairColor: 'brown', glasses: true, brow: 'straight', eyes: 'dot', mouth: 'tight' },
  },
  {
    caption: '여기요!!! (갈매기였음)',
    name: '수진',
    nickname: '갈매기 통신병',
    role: '종일 구조 신호만 보낼 상',
    basis: '눈이 동그람',
    trait: '눈이 동그란',
    quote: '눈이 동그랗구나. 갈매기만 지나가도 구조대라며 손을 흔들 상이다.',
    scene: 'rescue',
    sceneAlt: '묶은 머리 캐릭터가 양손에 깃발을 들고 있고 머리 위로 갈매기가 날아간다',
    look: { hair: 'tied', hairColor: 'black', glasses: false, brow: 'round', eyes: 'round', mouth: 'open' },
  },
]

export type ErrorIcon = 'door' | 'run' | 'face' | 'faces' | 'chair' | 'bus' | 'mirror' | 'wifi'
export type ErrorAction = 'start' | 'create' | 'photo' | 'rejoin' | null

export const errors: Record<
  ErrorId,
  { line: string; body: string; button: string | null; action: ErrorAction; icon: ErrorIcon }
> = {
  E1: { line: '문을 잘못 두드렸다.', body: '그런 방이 없어요. 번호를 다시 확인해 주세요.', button: '번호 다시 넣기', action: 'rejoin', icon: 'door' },
  E2: { line: '방이 야반도주했다.', body: '방이 사라졌어요. 새로 만들어 주세요.', button: '방 만들기', action: 'create', icon: 'run' },
  E3: { line: '얼굴이 낯을 가린다.', body: '얼굴이 잘 안 보여요. 앞을 보고 찍은 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'face' },
  E4: { line: '형이 왜 거기서 나와?', body: '얼굴이 여러 개 보여요. 혼자 나온 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'faces' },
  E5: { line: '의자가 방금 다 찼다.', body: '이미 다 모였어요.', button: '시작으로', action: 'start', icon: 'chair' },
  E6: { line: '버스 떠났다.', body: '이미 공개된 방이에요. 사진을 넣은 사람만 볼 수 있어요.', button: '시작으로', action: 'start', icon: 'bus' },
  E7: { line: '혼자 보는 관상은 거울이다.', body: '두 명이 안 모여서 방을 닫았어요.', button: '방 만들기', action: 'create', icon: 'mirror' },
  E8: { line: '신령님 와이파이가 끊겼다.', body: '연결이 끊겼어요. 다시 연결하고 있어요.', button: null, action: null, icon: 'wifi' },
  E9: { line: '사진이 돌처럼 굳었다.', body: '사진을 열지 못했어요. 다른 사진으로 골라 주세요.', button: '사진 다시 고르기', action: 'photo', icon: 'face' },
}
