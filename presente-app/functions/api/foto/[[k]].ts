import type { Env } from '../../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const key = (params.k as string[] | undefined)?.join('/') || ''
  if (!/^f\/[\w-]+\.jpg$/.test(key)) return new Response('não encontrado', { status: 404 })
  const obj = await env.FOTOS.get(key)
  if (!obj) return new Response('não encontrado', { status: 404 })
  return new Response(obj.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } })
}
