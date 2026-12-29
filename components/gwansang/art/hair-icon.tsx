import type { HairStyle } from '@/lib/copy'

/** 머리 모양 칩 속 단순한 선 아이콘 */
export function HairIcon({ hair, className }: { hair: HairStyle; className?: string }) {
  const face = <circle cx="12" cy="13" r="6" />
  const paths: Record<HairStyle, React.ReactNode> = {
    short: (
      <>
        {face}
        <path d="M6 12 Q6 5 12 5 Q18 5 18 12" />
      </>
    ),
    bob: (
      <>
        {face}
        <path d="M5 17 L5 11 Q5 4 12 4 Q19 4 19 11 L19 17" />
      </>
    ),
    long: (
      <>
        {face}
        <path d="M4 21 L5 11 Q5 4 12 4 Q19 4 19 11 L20 21" />
      </>
    ),
    tied: (
      <>
        {face}
        <path d="M6 12 Q6 5 12 5 Q18 5 18 12 M16 6 Q22 5 21 12" />
      </>
    ),
    curly: (
      <>
        {face}
        <path d="M5 12 Q3 9 6 7 Q6 4 9 4 Q12 2 15 4 Q18 4 18 7 Q21 9 19 12" />
      </>
    ),
    hat: (
      <>
        {face}
        <path d="M6 10 Q6 4 12 4 Q18 4 18 10 Z M4 10 L21 10" />
      </>
    ),
  }
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[hair]}
    </svg>
  )
}
