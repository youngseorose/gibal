import { RoomPage } from '@/components/gwansang/room-page'

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <RoomPage key={code} code={code} />
}
