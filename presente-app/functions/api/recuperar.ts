import { type Env, json } from '../_tipos'

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

// Recupera os presentes pagos de um e-mail. Pede também o nome de quem recebeu,
// pra ninguém listar os presentes de outra pessoa só sabendo o e-mail.
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const corpo = (await request.json().catch(() => null)) as any
  const email = String(corpo?.email || '').trim().toLowerCase()
  const para = norm(String(corpo?.para || ''))
  if (!email || !para) return json({ itens: [] })
  const r = await env.DB.prepare("SELECT id, dados, criado_em FROM presentes WHERE email = ? AND status = 'pago' ORDER BY criado_em DESC LIMIT 20").bind(email).all<{ id: string; dados: string; criado_em: string }>()
  const itens = (r.results || []).map(x => ({ ...x, d: JSON.parse(x.dados) })).filter(x => norm(x.d.para || '') === para).map(x => ({ id: x.id, para: x.d.para, ocasiao: x.d.ocasiao, criado_em: x.criado_em, chave: x.d._chave }))
  return json({ itens })
}
