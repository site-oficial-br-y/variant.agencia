import { type Env, json } from '../_tipos'

// Busca de cidade (grátis, sem chave) pra calcular o céu real.
export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  const q = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 60)
  if (q.length < 2) return json({ itens: [] })
  const cache = caches.default
  const salvo = await cache.match(request)
  if (salvo) return salvo
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=pt&format=json`)
  if (!r.ok) return json({ itens: [] })
  const d = (await r.json()) as any
  const itens = (d.results || []).map((c: any) => ({
    nome: [c.name, c.admin1, c.country_code !== 'BR' ? c.country : ''].filter(Boolean).join(', '),
    lat: Math.round(c.latitude * 1000) / 1000,
    lon: Math.round(c.longitude * 1000) / 1000,
  }))
  const resp = json({ itens }, 200, { 'cache-control': 'public, max-age=604800' })
  await cache.put(request, resp.clone())
  return resp
}
