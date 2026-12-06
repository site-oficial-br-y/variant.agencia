import { type Env, json } from '../_tipos'

const MAX = 2_500_000

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get('content-type') !== 'image/jpeg') return json({ erro: 'Envie uma imagem JPEG.' }, 415)
  const tam = Number(request.headers.get('content-length') || 0)
  if (tam > MAX) return json({ erro: 'Foto grande demais.' }, 413)
  const corpo = await request.arrayBuffer()
  if (corpo.byteLength > MAX || corpo.byteLength < 500) return json({ erro: 'Foto inválida.' }, 413)
  const key = `f/${crypto.randomUUID()}.jpg`
  await env.FOTOS.put(key, corpo, { httpMetadata: { contentType: 'image/jpeg' } })
  return json({ key })
}
