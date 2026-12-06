import { type Env, json } from '../_tipos'

const MAX = 1_800_000

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get('content-type') !== 'image/jpeg') return json({ erro: 'Envie uma imagem JPEG.' }, 415)
  if (Number(request.headers.get('content-length') || 0) > MAX) return json({ erro: 'Foto grande demais.' }, 413)
  const corpo = await request.arrayBuffer()
  if (corpo.byteLength > MAX || corpo.byteLength < 500) return json({ erro: 'Foto inválida.' }, 413)
  const key = `f/${crypto.randomUUID()}.jpg`
  await env.DB.prepare('INSERT INTO fotos (key, dados) VALUES (?, ?)').bind(key, corpo).run()
  return json({ key })
}
