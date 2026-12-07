import { type Env, json } from '../_tipos'

const decodifica = (s: string) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

async function embedOk(id: string) {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}`)
  if (!r.ok) return null
  return (await r.json()) as { title: string; author_name: string; thumbnail_url: string }
}

async function achaNoYoutube(q: string): Promise<string | null> {
  const r = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=pt-BR&gl=BR`, {
    headers: { 'accept-language': 'pt-BR,pt;q=0.9', cookie: 'CONSENT=YES+1', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36' },
  })
  if (!r.ok) return null
  const html = await r.text()
  const ids: string[] = []
  for (const m of html.matchAll(/"videoRenderer":\{"videoId":"([\w-]{11})"/g)) if (!ids.includes(m[1])) ids.push(m[1])
  for (const id of ids.slice(0, 4)) if (await embedOk(id)) return id
  return null
}

export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  const url = new URL(request.url)
  const cache = caches.default
  const salvo = await cache.match(request)
  if (salvo) return salvo
  let resp: Response

  const link = url.searchParams.get('id')
  const yt = url.searchParams.get('yt')
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80)

  if (link && /^[\w-]{11}$/.test(link)) {
    const o = await embedOk(link)
    if (!o) return json({ erro: 'Esse vídeo não pode tocar fora do YouTube. Escolha outro.' }, 404)
    return json({ itens: [{ videoId: link, titulo: o.title, artista: o.author_name, capa: o.thumbnail_url }] })
  } else if (yt) {
    const id = await achaNoYoutube(yt.slice(0, 120)).catch(() => null)
    resp = json({ videoId: id }, 200, { 'cache-control': `public, max-age=${id ? 604800 : 300}` })
  } else {
    if (q.length < 2) return json({ itens: [] })
    const r = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=8`)
    if (!r.ok) return json({ erro: 'busca_indisponivel' }, 503)
    const d = (await r.json()) as any
    const itens = (d.data || []).map((t: any) => ({
      titulo: decodifica(String(t.title_short || t.title || '')),
      artista: decodifica(String(t.artist?.name || '')),
      capa: t.album?.cover_medium || '',
      preview: t.preview || '',
    }))
    resp = json({ itens }, 200, { 'cache-control': 'public, max-age=86400' })
  }
  await cache.put(request, resp.clone())
  return resp
}
