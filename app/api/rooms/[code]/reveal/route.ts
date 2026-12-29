import { badRequest, clientIdOf, json } from '@/lib/server/http'
import { createRoomService } from '@/lib/server/room-service'

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const clientId = clientIdOf(request)
  if (!clientId) return badRequest()
  const { code } = await params
  const ok = await createRoomService().closeRoom(code, clientId)
  return json({ ok }, ok ? 200 : 403)
}
