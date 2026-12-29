import { badRequest, clientIdOf, json } from '@/lib/server/http'
import { createRoomService } from '@/lib/server/room-service'

export async function POST(request: Request) {
  const clientId = clientIdOf(request)
  const body = await request.json().catch(() => null)
  if (!clientId) return badRequest()
  const room = await createRoomService().createRoom(clientId, body?.headcount)
  return room ? json(room, 201) : badRequest()
}
