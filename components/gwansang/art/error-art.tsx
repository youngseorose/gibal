import type { ErrorIcon } from '@/lib/copy'
import { DEFAULT_LOOK, type Look } from '@/lib/room-types'
import { cn } from '@/lib/utils'
import { CharacterHead, headLayers } from '../character'

/** 그림 부품의 먹선 색 */
const INK = '#1a1a1a'
const YELLOW = '#ffd76e'
const CREAM = '#fff6e3'
const STONE = '#cdd1dd'
const SKIN = '#ffdfc4'

const look = (over: Partial<Look>): Look => ({ ...DEFAULT_LOOK, ...over })
const FRIENDS = {
  long: look({ hair: 'long', hairColor: 'brown', brow: 'up', eyes: 'round', mouth: 'open' }),
  glasses: look({ hair: 'bob', glasses: true, brow: 'straight', mouth: 'tight' }),
  curly: look({ hair: 'curly', hairColor: 'brown', eyes: 'long', mouth: 'smirk' }),
  hat: look({ hair: 'hat', eyes: 'round', mouth: 'smile' }),
  tied: look({ hair: 'tied', hairColor: 'light', eyes: 'side', mouth: 'open' }),
}

/** 친구 얼굴. x, y는 얼굴 한가운데, size는 머리카락까지 합친 그림의 너비다. */
function Head({ x, y, size, look, blank = false }: { x: number; y: number; size: number; look: Look; blank?: boolean }) {
  return headLayers(look, blank).map((href) => <image key={href} href={href} x={x - size / 2} y={y - size * 0.52} width={size} height={size} />)
}
/** x는 한가운데, bottom은 발끝 */
const Monkey = ({ x, bottom, height }: { x: number; bottom: number; height: number }) => (
  <image href="/mascot.png" x={x - height * 0.346} y={bottom - height} width={height * 0.692} height={height} />
)
const Ground = ({ d = 'M22 203 Q90 199 164 202 T306 201' }: { d?: string }) => <path d={d} />

/** E1. 엉뚱한 문을 두드렸다 */
const Door = () => (
  <>
    <Ground />
    <path d="M176 202 L178 35 Q221 30 265 34 L267 202 Z" fill={YELLOW} />
    <path d="M190 201 L191 49 Q221 45 252 48 L253 201 Z" fill="#fff" />
    <path d="M204 66 Q221 63 239 66 L239 112 Q221 115 205 112 Z" fill="var(--sky-soft)" strokeWidth="4" />
    <circle cx="203" cy="135" r="5.5" fill="var(--pink)" strokeWidth="4" />
    <Monkey x={100} bottom={206} height={150} />
    <path d="M154 104 L166 96 M157 120 L170 121 M153 136 L164 145" strokeWidth="4" />
  </>
)

/** E2. 방이 밤에 도망간다 */
const RunningHouse = () => (
  <>
    <path d="M281 27 Q258 33 262 53 Q267 70 288 65 Q270 57 281 27 Z" fill={YELLOW} strokeWidth="4" />
    <path d="M44 40 v10 M39 45 h10 M226 26 v8 M222 30 h8" strokeWidth="3.5" />
    <Ground />
    <path d="M150 158 Q140 176 118 177 L111 190" />
    <path d="M196 157 Q214 167 211 184 L228 187" />
    <path d="M104 181 Q97 192 105 199 L121 196 Q124 189 116 186 Z" fill="#fff" strokeWidth="4" />
    <path d="M209 181 Q205 193 211 197 L235 196 Q239 187 226 185 Z" fill="#fff" strokeWidth="4" />
    <path d="M119 85 L122 160 Q172 165 224 158 L226 82 Z" fill="#fff" />
    <path d="M99 91 Q136 58 173 34 Q212 57 247 86 Q172 96 99 91 Z" fill="var(--pink)" />
    <path d="M196 114 v9 M216 113 v9" strokeWidth="6" />
    <path d="M200 134 Q207 140 214 133" strokeWidth="4" />
    <path d="M137 159 L137 117 Q151 110 165 117 L166 161" fill={YELLOW} strokeWidth="4" />
    <circle cx="158" cy="140" r="2.5" fill={INK} stroke="none" />
    <path d="M40 109 h43 M27 131 h50 M46 153 h36" strokeWidth="4" />
    <path d="M44 199 Q34 184 50 181 Q56 168 68 178 Q84 177 80 199 Z" fill={CREAM} strokeWidth="4" />
  </>
)

/** E3. 얼굴을 가렸다 */
const ShyFace = () => (
  <>
    <path d="M98 270 Q102 178 164 177 Q225 178 231 270 Z" fill="var(--sky-deep)" />
    <Head x={164} y={104} size={208} look={DEFAULT_LOOK} blank />
    <path d="M106 270 Q86 172 126 134 M222 270 Q242 172 202 134" strokeWidth="29" />
    <path d="M106 270 Q86 172 126 134 M222 270 Q242 172 202 134" stroke="var(--sky-deep)" strokeWidth="19" />
    <path d="M112 128 Q105 101 126 92 Q149 85 157 103 Q163 128 146 139 Q121 146 112 128 Z" fill={SKIN} />
    <path d="M216 128 Q223 101 202 92 Q179 85 171 103 Q165 128 182 139 Q207 146 216 128 Z" fill={SKIN} />
    <path d="M128 93 L131 109 M143 91 L144 107 M200 93 L197 109 M185 91 L184 107" strokeWidth="4" />
    <path d="M257 70 q10 12 1 19 q-11 -4 -1 -19 Z" fill="#fff" strokeWidth="3.5" />
  </>
)

/** E4. 얼굴이 너무 많다 */
const ManyFaces = () => (
  <>
    <Head x={62} y={92} size={122} look={FRIENDS.long} />
    <Head x={266} y={92} size={122} look={FRIENDS.curly} />
    <Head x={164} y={74} size={122} look={FRIENDS.glasses} />
    <Head x={108} y={154} size={130} look={FRIENDS.tied} />
    <Head x={220} y={154} size={130} look={FRIENDS.hat} />
  </>
)

/** E5. 의자가 다 찼다 */
const FullChairs = () => (
  <>
    <Ground />
    {[
      { x: 64, seat: 'var(--pink)', shirt: 'var(--sky-deep)', who: FRIENDS.curly },
      { x: 164, seat: YELLOW, shirt: '#fff', who: FRIENDS.long },
      { x: 264, seat: 'var(--pink)', shirt: YELLOW, who: FRIENDS.glasses },
    ].map(({ x, seat, shirt, who }) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M-31 160 L-33 202 M31 160 L33 202" strokeWidth="6" />
        <path d="M-32 158 L-34 72 Q0 62 34 72 L32 158 Z" fill={seat} />
        <path d="M-11 162 L-12 190 M11 162 L12 190" strokeWidth="13" />
        <path d="M-24 190 q12 -7 19 1 l-1 9 h-18 Z M24 190 q-12 -7 -19 1 l1 9 h18 Z" fill="#fff" strokeWidth="4" />
        <path d="M-21 160 Q-22 122 0 121 Q22 122 21 160 Z" fill={shirt} />
        <path d="M-39 157 Q0 153 39 157 L38 170 Q0 173 -38 170 Z" fill={seat} />
        <Head x={0} y={92} size={98} look={who} />
      </g>
    ))}
  </>
)

/** E6. 버스는 떠났다 */
const LeavingBus = () => (
  <>
    <Ground />
    <Monkey x={44} bottom={206} height={104} />
    <path d="M124 186 L122 77 Q123 62 140 61 L280 59 Q303 60 306 84 L309 186 Z" fill={YELLOW} />
    <path d="M123 151 Q216 148 308 151" strokeWidth="4" />
    {[
      { x: 137, who: FRIENDS.tied },
      { x: 192, who: FRIENDS.hat },
    ].map(({ x, who }) => (
      <g key={x}>
        <clipPath id={`bus-${x}`}>
          <path d={`M${x} 78 h46 v54 h-46 Z`} />
        </clipPath>
        <path d={`M${x} 78 h46 v54 h-46 Z`} fill="var(--sky-soft)" stroke="none" />
        <g clipPath={`url(#bus-${x})`}>
          <Head x={x + 23} y={111} size={60} look={who} />
        </g>
        <path d={`M${x} 78 h46 v54 h-46 Z`} strokeWidth="4" />
      </g>
    ))}
    <path d="M251 185 L251 78 L292 79 Q297 82 298 92 L300 132 L278 133 L278 185" fill="var(--sky-soft)" strokeWidth="4" />
    <path d="M278 80 L278 133" strokeWidth="4" />
    {[161, 268].map((x) => (
      <g key={x}>
        <circle cx={x} cy="187" r="17" fill="#454854" />
        <circle cx={x} cy="187" r="5.5" fill="#fff" stroke="none" />
      </g>
    ))}
    <path d="M84 187 Q77 175 90 172 Q97 161 107 171 Q118 175 111 187 Z" fill={CREAM} strokeWidth="4" />
    <path d="M85 92 h23 M77 111 h29" strokeWidth="4" />
  </>
)

/** E7. 거울하고 둘이 있다 */
const LonelyMirror = () => (
  <>
    <Ground />
    <path d="M190 202 L204 176 M268 202 L254 176" strokeWidth="6" />
    <clipPath id="mirror-glass">
      <ellipse cx="229" cy="105" rx="47" ry="75" />
    </clipPath>
    <ellipse cx="229" cy="105" rx="57" ry="86" fill={YELLOW} />
    <ellipse cx="229" cy="105" rx="47" ry="75" fill="var(--sky-soft)" stroke="none" />
    <g clipPath="url(#mirror-glass)">
      <g transform="translate(458 0) scale(-1 1)">
        <Monkey x={229} bottom={194} height={138} />
      </g>
      <path d="M190 78 L232 24 M193 95 L213 70" stroke="#fff" strokeWidth="6" />
    </g>
    <ellipse cx="229" cy="105" rx="47" ry="75" strokeWidth="4" />
    <Monkey x={92} bottom={206} height={158} />
  </>
)

/** E8. 와이파이가 끊겼다 */
const LostWifi = () => (
  <>
    <image href="/mascot-sleep.png" x="28" y="76" width="198" height="139" />
    <path d="M213 63 Q251 30 289 63" strokeWidth="17" />
    <path d="M229 84 Q251 65 273 84" strokeWidth="17" />
    <path d="M213 63 Q251 30 289 63" stroke="#fff" strokeWidth="8" />
    <path d="M229 84 Q251 65 273 84" stroke="#fff" strokeWidth="8" />
    <circle cx="251" cy="105" r="8" fill="#fff" />
    <path d="M271 89 L297 115 M297 89 L271 115" strokeWidth="17" />
    <path d="M271 89 L297 115 M297 89 L271 115" stroke="var(--pink)" strokeWidth="8" />
  </>
)

/** E9. 얼굴 위에 얹는 금과 받침돌. 얼굴은 HTML로 그려 회색으로 바꾼다 (사파리는 SVG 안의 그림에 필터를 못 쓴다) */
const StoneCracks = () => (
  <>
    <path d="M94 216 L101 179 Q164 171 227 179 L234 216 Z" fill={STONE} />
    <path d="M122 197 l13 3 M192 201 l15 -4" strokeWidth="4" />
    <path d="M186 45 l-9 13 l12 7 l-8 14 M112 141 l14 5 l-3 12 l11 6" strokeWidth="4" />
    <path d="M72 72 l-11 -8 M66 96 l-15 0 M257 72 l11 -8 M263 96 l15 0" strokeWidth="4" />
  </>
)

const SCENES: Record<ErrorIcon, () => React.ReactNode> = {
  door: Door,
  run: RunningHouse,
  shy: ShyFace,
  faces: ManyFaces,
  chair: FullChairs,
  bus: LeavingBus,
  mirror: LonelyMirror,
  wifi: LostWifi,
  stone: StoneCracks,
}

/** 안내 화면 E1~E9의 그림. 뜻은 옆의 글이 말해 주므로 읽어 주지 않는다. */
export function ErrorArt({ icon, className }: { icon: ErrorIcon; className?: string }) {
  const Scene = SCENES[icon]
  return (
    <div aria-hidden="true" className={cn('relative aspect-[328/220] select-none', className)}>
      {icon === 'stone' && (
        <CharacterHead look={{ ...DEFAULT_LOOK, brow: 'straight', mouth: 'tight' }} className="absolute top-[1%] left-[18%] w-[64%] brightness-105 contrast-75 grayscale" />
      )}
      <svg viewBox="0 0 328 220" className="absolute inset-0 size-full overflow-visible" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <Scene />
      </svg>
    </div>
  )
}
