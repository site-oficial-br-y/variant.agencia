import { type Env, json } from '../_tipos'

const decodifica = (s: string) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const link = url.searchParams.get('id')
  if (link && /^[\w-]{11}$/.test(link)) {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + link)}`)
    if (!r.ok) return json({ erro: 'Esse vídeo não pode tocar fora do YouTube. Escolha outro.' }, 404)
    const o = (await r.json()) as any
    return json({ itens: [{ videoId: link, titulo: o.title, artista: o.author_name, capa: o.thumbnail_url }] })
  }
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80)
  if (q.length < 2) return json({ itens: [] })
  if (!env.YOUTUBE_API_KEY) return json({ erro: 'busca_indisponivel' }, 503)

  const cache = caches.default
  const chave = new Request(`https://cache.retrospectiva/musica?q=${encodeURIComponent(q.toLowerCase())}`)
  const salvo = await cache.match(chave)
  if (salvo) return salvo

  const api = new URL('https://www.googleapis.com/youtube/v3/search')
  Object.entries({ part: 'snippet', type: 'video', videoEmbeddable: 'true', videoCategoryId: '10', maxResults: '8', regionCode: 'BR', q, key: env.YOUTUBE_API_KEY }).forEach(([k, v]) => api.searchParams.set(k, v))
  const r = await fetch(api)
  if (!r.ok) return json({ erro: 'busca_indisponivel' }, 503)
  const d = (await r.json()) as any
  const itens = (d.items || []).map((i: any) => ({
    videoId: i.id.videoId,
    titulo: decodifica(i.snippet.title),
    artista: decodifica(i.snippet.channelTitle).replace(/ - Topic$/, ''),
    capa: i.snippet.thumbnails?.medium?.url,
  }))
  const resp = json({ itens }, 200, { 'cache-control': 'public, max-age=604800' })
  await cache.put(chave, resp.clone())
  return resp
}
