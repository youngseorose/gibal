import { badRequest, clientIdOf, json } from '@/lib/server/http'
import { createRoomService } from '@/lib/server/room-service'

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const clientId = clientIdOf(request)
  const body = await request.json().catch(() => null)
  if (!clientId || typeof body?.copy !== 'string') return badRequest()
  const { code } = await params
  return json({ ok: await createRoomService().restoreSeat(code, clientId, body.copy) })
}
