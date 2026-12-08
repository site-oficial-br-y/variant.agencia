import { type Env, json } from '../_tipos'

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const u = new URL(request.url)
  const id = u.searchParams.get('id') || '', chave = u.searchParams.get('chave') || ''
  const row = await env.DB.prepare('SELECT dados FROM presentes WHERE id = ?').bind(id).first<{ dados: string }>()
  if (!row) return json({ erro: 'Presente não encontrado.' }, 404)
  const { _chave, ...dados } = JSON.parse(row.dados)
  if (!_chave || chave !== _chave) return json({ erro: 'Link de edição inválido.' }, 403)
  return json(dados, 200, { 'cache-control': 'no-store' })
}
