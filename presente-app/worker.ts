import type { Env } from './functions/_tipos'
import * as upload from './functions/api/upload'
import * as foto from './functions/api/foto/[[k]]'
import * as pedido from './functions/api/pedido'
import * as pedidoId from './functions/api/pedido/[id]'
import * as testePagar from './functions/api/pedido/[id]/teste-pagar'
import * as presente from './functions/api/presente/[id]'
import * as webhook from './functions/api/webhook'
import * as musica from './functions/api/musica'
import * as cidade from './functions/api/cidade'
import * as editar from './functions/api/editar'
import * as recuperar from './functions/api/recuperar'

interface EnvWorker extends Env { ASSETS: Fetcher }
type H = (ctx: any) => Promise<Response> | Response

const rotas: [string, RegExp, H, (m: RegExpMatchArray) => Record<string, unknown>][] = [
  ['POST', /^\/api\/upload$/, upload.onRequestPost, () => ({})],
  ['GET', /^\/api\/foto\/(.+)$/, foto.onRequestGet, m => ({ k: m[1].split('/') })],
  ['POST', /^\/api\/pedido$/, pedido.onRequestPost, () => ({})],
  ['GET', /^\/api\/pedido\/(\w+)$/, pedidoId.onRequestGet, m => ({ id: m[1] })],
  ['POST', /^\/api\/pedido\/(\w+)\/teste-pagar$/, testePagar.onRequestPost, m => ({ id: m[1] })],
  ['GET', /^\/api\/presente\/(\w+)$/, presente.onRequestGet, m => ({ id: m[1] })],
  ['PUT', /^\/api\/presente\/(\w+)$/, presente.onRequestPut, m => ({ id: m[1] })],
  ['GET', /^\/api\/editar$/, editar.onRequestGet, () => ({})],
  ['POST', /^\/api\/recuperar$/, recuperar.onRequestPost, () => ({})],
  ['POST', /^\/api\/webhook$/, webhook.onRequestPost, () => ({})],
  ['GET', /^\/api\/musica$/, musica.onRequestGet, () => ({})],
  ['GET', /^\/api\/cidade$/, cidade.onRequestGet, () => ({})],
]

export default {
  async fetch(request: Request, env: EnvWorker, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) {
      for (const [metodo, re, h, params] of rotas) {
        const m = pathname.match(re)
        if (m && request.method === metodo) {
          return h({ request, env, params: params(m), waitUntil: (p: Promise<unknown>) => ctx.waitUntil(p) })
        }
      }
      return new Response('não encontrado', { status: 404 })
    }
    return env.ASSETS.fetch(request)
  },
}
