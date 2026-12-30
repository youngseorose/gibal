import { redirect } from 'next/navigation'

/** 방명록은 시작 화면 아래로 옮겼다. 예전 주소로 와도 그 자리로 보낸다. */
export default function Page() {
  redirect('/#guestbook')
}
