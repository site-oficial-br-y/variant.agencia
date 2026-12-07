import { type Env, json, marcaPago, pagoNaHonk } from '../../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id)
  const row = await env.DB.prepare('SELECT status FROM presentes WHERE id = ?').bind(id).first<{ status: string }>()
  if (!row) return json({ erro: 'Pedido não encontrado.' }, 404)
  if (row.status !== 'pago' && env.MODO_TESTE !== '1' && (await pagoNaHonk(env, id))) {
    await marcaPago(env, id)
    return json({ status: 'pago' })
  }
  return json({ status: row.status })
}
