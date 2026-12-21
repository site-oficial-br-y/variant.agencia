import { type Env, json } from '../_tipos'

const MAX = 1_800_000
const LIMITE = 30
const JANELA_MIN = 10

async function quem(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'desconhecido'
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fy-upload:' + ip))
  return Array.from(new Uint8Array(h).slice(0, 12), b => b.toString(16).padStart(2, '0')).join('')
}

async function passouDoLimite(env: Env, id: string) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS upload_log (quem TEXT NOT NULL, em INTEGER NOT NULL)').run()
  const agora = Date.now(), desde = agora - JANELA_MIN * 60_000
  await env.DB.prepare('DELETE FROM upload_log WHERE em < ?').bind(desde).run()
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM upload_log WHERE quem = ? AND em >= ?').bind(id, desde).first<{ n: number }>()
  if ((r?.n || 0) >= LIMITE) return true
  await env.DB.prepare('INSERT INTO upload_log (quem, em) VALUES (?, ?)').bind(id, agora).run()
  return false
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.headers.get('content-type') !== 'image/jpeg') return json({ erro: 'Envie uma imagem JPEG.' }, 415)
  if (Number(request.headers.get('content-length') || 0) > MAX) return json({ erro: 'Foto grande demais.' }, 413)
  if (await passouDoLimite(env, await quem(request))) return json({ erro: 'Muitas fotos em pouco tempo. Espere alguns minutos e tente de novo.' }, 429)
  const corpo = await request.arrayBuffer()
  if (corpo.byteLength > MAX || corpo.byteLength < 500) return json({ erro: 'Foto inválida.' }, 413)
  const b = new Uint8Array(corpo, 0, 3)
  if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return json({ erro: 'Envie uma imagem JPEG.' }, 415)
  const key = `f/${crypto.randomUUID()}.jpg`
  await env.DB.prepare('INSERT INTO fotos (key, dados) VALUES (?, ?)').bind(key, corpo).run()
  return json({ key })
}
