import { type Env, json, consultaPagamento, marcaPago } from '../../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id)
  const row = await env.DB.prepare('SELECT status, pagamento_id FROM presentes WHERE id = ?').bind(id).first<{ status: string; pagamento_id: string | null }>()
  if (!row) return json({ erro: 'Pedido não encontrado.' }, 404)
  if (row.status !== 'pago' && row.pagamento_id && env.MP_ACCESS_TOKEN) {
    const pg = await consultaPagamento(env, row.pagamento_id)
    if (pg?.status === 'approved' && pg.external_reference === id) { await marcaPago(env, id); return json({ status: 'pago' }) }
  }
  return json({ status: row.status })
}
