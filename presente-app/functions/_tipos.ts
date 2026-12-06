export interface Env {
  DB: D1Database
  FOTOS: R2Bucket
  MP_ACCESS_TOKEN?: string
  YOUTUBE_API_KEY?: string
  MODO_TESTE?: string
}

export const PRECO = 9.9

export const json = (dados: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } })

export function novoId(n = 10) {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789'
  const b = crypto.getRandomValues(new Uint8Array(n))
  return Array.from(b, x => a[x % a.length]).join('')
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
