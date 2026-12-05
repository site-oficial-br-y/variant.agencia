import { NextRequest, NextResponse } from 'next/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { SEGMENT_QUERIES, SERVICE_META } from '@/lib/search'

// Amostra grátis: devolve empresas reais que já estão no cache de buscas de
// "Todo o Brasil". Nunca chama o Google, então não custa nada por busca.
const CIDADES = [
  { lat: -23.55, lng: -46.63, nome: 'São Paulo' },
  { lat: -22.91, lng: -43.17, nome: 'Rio de Janeiro' },
  { lat: -12.97, lng: -38.50, nome: 'Salvador' },
  { lat: -15.78, lng: -47.93, nome: 'Brasília' },
  { lat: -3.10, lng: -60.02, nome: 'Manaus' },
]
const LIBERADOS = 5
const BLOQUEADOS = 15
const BRASILIA_OFFSET_MS = 3 * 60 * 60 * 1000

function inicioDoDiaBrasilia(): string {
  const br = new Date(Date.now() - BRASILIA_OFFSET_MS)
  return new Date(Date.UTC(br.getUTCFullYear(), br.getUTCMonth(), br.getUTCDate()) + BRASILIA_OFFSET_MS).toISOString()
}

const cache = (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
  ? createServiceClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  : null

export async function POST(req: NextRequest) {
  const { segment, service } = await req.json().catch(() => ({}))
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!cache) return NextResponse.json({ error: 'indisponivel' }, { status: 404 })
  const hoje = inicioDoDiaBrasilia()

  // Visitante sem conta também vê a amostra (vem do cache, custo zero). O limite
  // diário dele é por cookie; quem tem conta continua limitado pelo histórico.
  if (user) {
    const { count } = await supabase.from('search_logs').select('id', { count: 'exact', head: true })
      .eq('user_id', user.id).eq('location', 'Amostra grátis').gte('created_at', hoje)
    if ((count ?? 0) >= 1) return NextResponse.json({ error: 'amostra_usada' }, { status: 429 })
  } else if (req.cookies.get('hp_amostra')?.value === hoje) {
    return NextResponse.json({ error: 'amostra_usada' }, { status: 429 })
  }

  const termos = SEGMENT_QUERIES[segment]
  if (!Array.isArray(termos) || !termos.length) return NextResponse.json({ error: 'sem_cache' }, { status: 404 })
  const termo = termos[0].toLowerCase()
  const chaves = CIDADES.map(c => `nearby:${termo}:${c.lat.toFixed(2)}:${c.lng.toFixed(2)}:30000`)
  const { data: linhas } = await cache.from('places_cache').select('cache_key, results').in('cache_key', chaves)
  if (!linhas?.length) return NextResponse.json({ error: 'sem_cache' }, { status: 404 })

  const meta = SERVICE_META[service] || SERVICE_META.outros
  const porCidade = CIDADES.map((c, i) => {
    const linha = linhas.find(l => l.cache_key === chaves[i])
    const lista: any[] = Array.isArray(linha?.results) ? linha!.results : []
    return lista
      .filter(p => meta.filterFn({ website: p.website || undefined, reviews: p.user_ratings_total || 0 }))
      .map(p => ({
        name: p.name as string, address: (p.vicinity || '') as string, cidade: c.nome,
        rating: p.rating || 0, reviews: p.user_ratings_total || 0,
        website: (p.website || '') as string, phone: (p.formatted_phone_number || '') as string,
      }))
  })
  // intercala as cidades e embaralha pelo dia, pra amostra mudar de um dia pro outro
  const dia = Math.floor(Date.now() / 86400000)
  const todos: any[] = []
  const girados = porCidade.map(l => l.length ? [...l.slice(dia % l.length), ...l.slice(0, dia % l.length)] : l)
  const max = Math.max(0, ...girados.map(l => l.length))
  for (let i = 0; i < max; i++) for (const l of girados) if (l[i]) todos.push(l[i])
  const vistos = new Set<string>()
  const unicos = todos.filter(p => { const k = p.name + p.address; if (vistos.has(k)) return false; vistos.add(k); return true })
  const comContato = unicos.filter(p => p.phone)
  const liberados = (comContato.length >= LIBERADOS ? comContato : unicos).slice(0, LIBERADOS)
  const resto = unicos.filter(p => !liberados.includes(p))
  if (!liberados.length) return NextResponse.json({ error: 'sem_cache' }, { status: 404 })

  if (user) {
    await supabase.from('search_logs').insert({
      user_id: user.id, email: user.email, segment, service: service || null,
      all_brazil: true, location: 'Amostra grátis',
    })
  } else {
    await cache.from('search_logs').insert({
      user_id: null, email: null, segment, service: service || null,
      all_brazil: true, location: 'Amostra grátis (visitante)',
    })
  }

  const resposta = NextResponse.json({
    total: unicos.length,
    leads: liberados,
    bloqueados: resto.slice(0, BLOQUEADOS).map(p => ({ name: p.name, cidade: p.cidade, rating: p.rating, reviews: p.reviews })),
  })
  if (!user) resposta.cookies.set('hp_amostra', hoje, { maxAge: 60 * 60 * 24, path: '/', sameSite: 'lax', httpOnly: true })
  return resposta
}
