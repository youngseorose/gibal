import { ipAddress } from '@vercel/functions'
import { createGuestbookService } from '@/lib/server/guestbook-service'
import { badRequest, clientIdOf, json } from '@/lib/server/http'

export async function GET(request: Request) {
  const before = new URL(request.url).searchParams.get('before') ?? undefined
  if (before !== undefined && !/^\d{1,18}$/.test(before)) return badRequest()
  return json(await createGuestbookService().list(before))
}

export async function POST(request: Request) {
  // 구분 값은 저장하지 않는다. 다른 사이트가 몰래 글을 보내지 못하게 있는지만 본다
  if (!clientIdOf(request)) return badRequest()
  const body = await request.json().catch(() => null)
  return json(await createGuestbookService().write(ipAddress(request) ?? 'local', body))
}
