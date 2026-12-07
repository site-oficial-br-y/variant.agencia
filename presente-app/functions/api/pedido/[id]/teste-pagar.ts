import { type Env, json, marcaPago } from '../../../_tipos'

export const onRequestPost: PagesFunction<Env> = async ({ params, env }) => {
  if (env.MODO_TESTE !== '1' || env.MP_ACCESS_TOKEN) return json({ erro: 'indisponível' }, 404)
  await marcaPago(env, String(params.id))
  return json({ status: 'pago' })
}
