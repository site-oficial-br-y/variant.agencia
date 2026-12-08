import { type Env, json, marcaPago, pagoNaHonk } from '../../_tipos'
import { limpa } from '../pedido'

export const onRequestGet: PagesFunction<Env> = async ({ params, env }) => {
  const id = String(params.id)
  const row = await env.DB.prepare('SELECT dados, status FROM presentes WHERE id = ?').bind(id).first<{ dados: string; status: string }>()
  if (!row) return json({ erro: 'Presente não encontrado.' }, 404)
  if (row.status !== 'pago') {
    if (env.MODO_TESTE !== '1' && (await pagoNaHonk(env, id))) await marcaPago(env, id)
    else return json({ erro: 'Esse presente ainda não foi liberado.' }, 402)
  }
  const { _chave, ...dados } = JSON.parse(row.dados)
  return json(dados, 200, { 'cache-control': 'no-store' })
}

// Editar: precisa da chave que o comprador recebeu na compra.
export const onRequestPut: PagesFunction<Env> = async ({ params, env, request }) => {
  const id = String(params.id)
  const corpo = (await request.json().catch(() => null)) as any
  const row = await env.DB.prepare('SELECT dados FROM presentes WHERE id = ?').bind(id).first<{ dados: string }>()
  if (!row) return json({ erro: 'Presente não encontrado.' }, 404)
  const atual = JSON.parse(row.dados)
  if (!atual._chave || corpo?.chave !== atual._chave) return json({ erro: 'Link de edição inválido.' }, 403)
  const novo = limpa(corpo?.presente)
  if (!novo) return json({ erro: 'Preencha os nomes e mantenha pelo menos uma foto.' }, 400)
  await env.DB.prepare('UPDATE presentes SET dados = ? WHERE id = ?').bind(JSON.stringify({ ...novo, _chave: atual._chave }), id).run()
  return json({ ok: true })
}
