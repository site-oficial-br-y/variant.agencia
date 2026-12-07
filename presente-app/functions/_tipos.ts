export interface Env {
  DB: D1Database
  MP_ACCESS_TOKEN?: string
  YOUTUBE_API_KEY?: string
  MODO_TESTE?: string
  HONK_API?: string
}

export const PRECO = 9.9

export const json = (dados: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } })

export function novoId(n = 10) {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789'
  const b = crypto.getRandomValues(new Uint8Array(n))
  return Array.from(b, x => a[x % a.length]).join('')
}

export const honk = (env: Env) => env.HONK_API || 'https://honkponk.com.br'

export async function pagoNaHonk(env: Env, id: string): Promise<boolean> {
  try {
    const r = await fetch(`${honk(env)}/api/retro/status?ref=${id}`)
    if (!r.ok) return false
    const d = (await r.json()) as { status?: string }
    return d.status === 'pago'
  } catch { return false }
}

export async function consultaPagamento(env: Env, pagamentoId: string) {
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${pagamentoId}`, {
    headers: { authorization: `Bearer ${env.MP_ACCESS_TOKEN}` },
  })
  if (!r.ok) return null
  return (await r.json()) as { status: string; external_reference?: string }
}

export async function marcaPago(env: Env, id: string) {
  await env.DB.prepare("UPDATE presentes SET status = 'pago', pago_em = datetime('now') WHERE id = ? AND status != 'pago'").bind(id).run()
}
