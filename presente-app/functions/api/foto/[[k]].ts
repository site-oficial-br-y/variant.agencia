import type { Env } from '../../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ params, env, request, waitUntil }) => {
  const key = (params.k as string[] | undefined)?.join('/') || ''
  if (!/^f\/[\w-]+\.jpg$/.test(key)) return new Response('não encontrado', { status: 404 })
  const cache = caches.default
  const salvo = await cache.match(request)
  if (salvo) return salvo
  const row = await env.DB.prepare('SELECT dados FROM fotos WHERE key = ?').bind(key).first<{ dados: ArrayBuffer | number[] }>()
  if (!row) return new Response('não encontrado', { status: 404 })
  const bytes = row.dados instanceof ArrayBuffer ? row.dados : new Uint8Array(row.dados)
  const resp = new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } })
  waitUntil(cache.put(request, resp.clone()))
  return resp
}
