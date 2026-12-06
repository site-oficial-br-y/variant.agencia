import { type Env, json } from '../../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const row = await env.DB.prepare('SELECT dados, status FROM presentes WHERE id = ?').bind(String(params.id)).first<{ dados: string; status: string }>()
  if (!row) return json({ erro: 'Presente não encontrado.' }, 404)
  if (row.status !== 'pago') return json({ erro: 'Esse presente ainda não foi liberado.' }, 402)
  return json(JSON.parse(row.dados), 200, { 'cache-control': 'public, max-age=60' })
}
