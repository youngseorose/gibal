import { CLIENT_HEADER } from '@/lib/room-types'

/** 브라우저 구분 값. 없거나 이상하면 null */
export function clientIdOf(request: Request) {
  const id = request.headers.get(CLIENT_HEADER)
  return id && /^[\w-]{16,64}$/.test(id) ? id : null
}

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
export const badRequest = () => json({ error: 'bad request' }, 400)
