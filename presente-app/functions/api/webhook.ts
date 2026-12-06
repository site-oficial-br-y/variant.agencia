import { type Env, json, consultaPagamento, marcaPago } from '../_tipos'

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const corpo = (await request.json().catch(() => ({}))) as any
  const pagamentoId = url.searchParams.get('data.id') || url.searchParams.get('id') || corpo?.data?.id
  const tipo = url.searchParams.get('type') || url.searchParams.get('topic') || corpo?.type
  if (!pagamentoId || (tipo && tipo !== 'payment') || !env.MP_ACCESS_TOKEN) return json({ ok: true })
  const pg = await consultaPagamento(env, String(pagamentoId))
  if (pg?.status === 'approved' && pg.external_reference) await marcaPago(env, pg.external_reference)
  return json({ ok: true })
}
