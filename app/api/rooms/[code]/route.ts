import { NEED_COPY_HEADER, SEATED_HEADER } from '@/lib/room-types'
import { badRequest, clientIdOf, json } from '@/lib/server/http'
import { createRoomService } from '@/lib/server/room-service'

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const clientId = clientIdOf(request)
  if (!clientId) return badRequest()
  const { code } = await params
  return json(await createRoomService().getRoom(code, clientId, { needCopy: request.headers.has(NEED_COPY_HEADER), seated: request.headers.has(SEATED_HEADER) }))
}
