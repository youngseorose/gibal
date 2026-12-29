import { badRequest, clientIdOf, json } from '@/lib/server/http'
import { createRoomService } from '@/lib/server/room-service'

/** Gemini를 기다리는 시간까지 넉넉히 잡는다 */
export const maxDuration = 180

const MAX_PHOTO_BYTES = 4 * 1024 * 1024

export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const clientId = clientIdOf(request)
  const form = await request.formData().catch(() => null)
  const photo = form?.get('photo')
  if (!clientId || !form || !(photo instanceof File) || photo.type !== 'image/jpeg' || photo.size > MAX_PHOTO_BYTES) return badRequest()

  const { code } = await params
  return json(
    await createRoomService().takeSeat(code, clientId, {
      name: String(form.get('name') ?? ''),
      consents: ['self', 'adult', 'send'].map((id) => form.get(id) === 'true'),
      photo: new Uint8Array(await photo.arrayBuffer()),
    }),
  )
}
