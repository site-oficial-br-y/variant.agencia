'use client'
import { useState, useCallback, useEffect, useRef } from 'react'
import Link from 'next/link'
import { SEGMENT_QUERIES, SERVICE_META, SEGMENT_NAMES } from '@/lib/search'
import { LeadCard, LEAD_CARD_CSS } from '@/components/LeadCard'
import { RadarBusca } from '@/components/RadarBusca'
import type { PlaceResult } from '@/lib/search'
import { PLANS } from '@/lib/plans'
import type { Plan } from '@/lib/plans'

interface SearchParams { service: string; city: string; segment: string; allBrazil: boolean }

/** Erro de infraestrutura (API fora, limite estourado) — precisa aparecer pro usuário
 *  como erro, não como "nenhum resultado". Já enganou usuário em produção. */
class SearchUnavailableError extends Error {}

// A rota de busca agora exige sessão. Sem tratar o 401 aqui, sessão expirada cairia
// nas mensagens genéricas abaixo ("não consegui localizar a cidade"), que mandam o
// usuário procurar erro onde não tem.
const SESSION_EXPIRED = 'Sua sessão expirou. Entre de novo para continuar buscando.'

async function geocodeCity(city: string): Promise<{ lat: number; lng: number }> {
  const res = await fetch(`/api/places?action=geocode&address=${encodeURIComponent(city + ', Brasil')}`)
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) {
    throw new SearchUnavailableError(SESSION_EXPIRED)
  }
  if (res.status === 429) {
    throw new SearchUnavailableError('Muitas buscas em pouco tempo. Espere um minuto e tente de novo.')
  }
  if (data.results?.[0]) return data.results[0].geometry.location
  // Sem coordenada válida, cair no centro do país entregaria lead de outra região sem avisar.
  throw new SearchUnavailableError(`Não consegui localizar "${city}". Confira o nome da cidade e tente de novo.`)
}

async function fetchPlaces(query: string, lat: number, lng: number, radius: number): Promise<any[]> {
  const { results } = await fetchPlacesPage(query, lat, lng, radius)
  return results
}

/** Uma página do Google: até 20 resultados mais o token da próxima, quando existe. */
async function fetchPlacesPage(
  query: string, lat: number, lng: number, radius: number,
  opts: { pageToken?: string; deep?: boolean } = {},
): Promise<{ results: any[]; nextPageToken: string | null }> {
  const extra =
    (opts.pageToken ? `&pagetoken=${encodeURIComponent(opts.pageToken)}` : '') +
    (opts.deep ? '&deep=1' : '')
  const res = await fetch(`/api/places?action=nearby&location=${lat},${lng}&radius=${radius}&keyword=${encodeURIComponent(query)}${extra}`)
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) {
    throw new SearchUnavailableError(SESSION_EXPIRED)
  }
  if (res.status === 429) {
    throw new SearchUnavailableError('Muitas buscas em pouco tempo. Espere um minuto e tente de novo.')
  }
  if (!res.ok || data.status === 'ERROR' || data.error) {
    throw new SearchUnavailableError('A busca está indisponível no momento. Tente de novo em alguns minutos.')
  }
  return { results: data.results || [], nextPageToken: data.nextPageToken || null }
}

async function fetchPlacesCity(query: string, lat: number, lng: number, maxResults: number | null, deep = false): Promise<any[]> {
  // Um único raio amplo cobre a região; raios múltiplos se sobrepõem e desperdiçam chamadas de API
  const radius = maxResults !== null && maxResults <= 20 ? 20000 : 45000
  if (!deep) return fetchPlaces(query, lat, lng, radius)

  // Busca profunda: percorre as páginas seguintes da mesma palavra-chave.
  // O Google entrega no máximo 3 páginas de 20 por consulta.
  const todos: any[] = []
  let token: string | null = null
  for (let pagina = 0; pagina < 3; pagina++) {
    const r: { results: any[]; nextPageToken: string | null } =
      await fetchPlacesPage(query, lat, lng, radius, { pageToken: token || undefined, deep: pagina === 0 })
    todos.push(...r.results)
    if (!r.nextPageToken) break
    token = r.nextPageToken
  }
  return todos
}

// Reduzido de 10 pra 5 cidades: cada cidade é uma chamada paga ao Google, e o
// raio de 30 km já pega a região metropolitana. Cinco grandes (uma por região)
// dão variedade de sobra sem dobrar o custo do "Todo o Brasil".
const BRAZIL_CITIES = [
  { lat: -23.55, lng: -46.63, name: 'São Paulo' },
  { lat: -22.91, lng: -43.17, name: 'Rio de Janeiro' },
  { lat: -12.97, lng: -38.50, name: 'Salvador' },
  { lat: -15.78, lng: -47.93, name: 'Brasília' },
  { lat: -3.10,  lng: -60.02, name: 'Manaus' },
]

async function fetchPlacesBrazil(
  query: string,
  onProgress: (city: string, done: number) => void
): Promise<any[]> {
  const results: any[][] = new Array(BRAZIL_CITIES.length).fill([])
  let done = 0
  await Promise.all(
    BRAZIL_CITIES.map(async (c, i) => {
      const batch = await fetchPlaces(query, c.lat, c.lng, 30000)
      results[i] = batch
      done++
      onProgress(c.name, done)
    })
  )
  // Intercala os resultados das cidades (em vez de concatenar) para variar as regiões do Brasil
  const seen = new Set<string>()
  const merged: any[] = []
  const maxLen = Math.max(0, ...results.map(r => r.length))
  for (let i = 0; i < maxLen; i++) {
    for (const batch of results) {
      const p = batch[i]
      if (!p) continue
      const key = p.name + (p.vicinity || '')
      if (!seen.has(key)) { seen.add(key); merged.push(p) }
    }
  }
  return merged
}

function generateWaMsg(place: PlaceResult, service: string): string {
  const meta = SERVICE_META[service] || SERVICE_META.outros
  return encodeURIComponent(meta.waMsg(place.name))
}

function isHotLead(place: PlaceResult): boolean {
  return place.rating >= 4.5 && place.reviews >= 30
}

function useCountUp(target: number, duration = 800) {
  const [count, setCount] = useState(0)
  const raf = useRef<number>(0)
  useEffect(() => {
    if (target === 0) { setCount(0); return }
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(ease * target))
      if (progress < 1) raf.current = requestAnimationFrame(step)
      else setCount(target)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [target, duration])
  return count
}

export function SearchResults({ params, userId, plan = 'free', onLimitReached }: { params: SearchParams; userId: string | null; plan?: Plan; onLimitReached: () => void }) {
  const [results, setResults] = useState<PlaceResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [exported, setExported] = useState(false)
  const [progressCity, setProgressCity] = useState('')
  const [progressDone, setProgressDone] = useState(0)
  const [aiFiltering, setAiFiltering] = useState(false)
  // true quando nada bateu no filtro do serviço e a lista mostra a região inteira
  const [showingOutsideFilter, setShowingOutsideFilter] = useState(false)
  // true depois de uma busca profunda: evita oferecer o botão de novo, já que o
  // Google não entrega mais que três páginas por palavra-chave.
  const [deepUsed, setDeepUsed] = useState(false)
  const [area, setArea] = useState<{ lat: number; lng: number } | null>(null)
  const [vista, setVista] = useState<'todos' | 'semSite' | 'zap' | 'quentes'>('todos')
  const [ordem, setOrdem] = useState<'relevancia' | 'nota'>('relevancia')

  const meta = SERVICE_META[params.service] || SERVICE_META.outros
  const segQueries: string[] = Array.isArray(SEGMENT_QUERIES[params.segment])
    ? SEGMENT_QUERIES[params.segment] as string[]
    : [params.segment]
  // `maxResults` é null de propósito nos planos pagos: quer dizer ilimitado.
  // Escrito como `PLANS[plan]?.maxResults ?? 5`, o `??` tratava esse null como
  // ausente e trocava por 5, então todo assinante via o mesmo teto do grátis,
  // mesmo a página de planos prometendo resultado ilimitado. O padrão tem que
  // ser o plano inteiro, não o campo.
  const planConfig = PLANS[plan] ?? PLANS.free
  const maxResults = planConfig.maxResults
  const canExport = planConfig.exportExcel
  const displayCount = useCountUp(results.length, 900)

  // `deep` só chega por clique no botão de busca profunda. Os outros botões
  // chamam runSearch() sem argumento, por isso estão envolvidos em arrow: passar
  // a função direta no onClick mandaria o evento do clique como `deep`.
  const runSearch = useCallback(async (deep = false) => {
    setDeepUsed(deep)
    setLoading(true)
    setError('')
    setSearched(false)
    setResults([])
    setProgressCity('')
    setProgressDone(0)
    setAiFiltering(false)
    setShowingOutsideFilter(false)
    setArea(null)
    setVista('todos')

    try {
      const limitRes = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkOnly: true, ...params }),
      })
      if (limitRes.status === 403) { onLimitReached(); setLoading(false); return }
      if (limitRes.status === 429) {
        const data = await limitRes.json().catch(() => ({}))
        setError(data.error || 'Aguarde alguns segundos antes de fazer outra busca.')
        setLoading(false)
        return
      }

      let lat = -15.8, lng = -47.9
      if (!params.allBrazil && params.city) {
        const loc = await geocodeCity(params.city)
        lat = loc.lat; lng = loc.lng
        setArea({ lat, lng })
      }

      // Ilimitado usa até 3 palavras-chave (variedade); planos limitados usam 1 (economia de API)
      // Busca profunda usa todas as palavras-chave do segmento; a normal usa 3.
      const queries = maxResults === null
        ? segQueries.slice(0, deep ? segQueries.length : 3)
        : segQueries.slice(0, 1)
      let raw: any[] = []
      if (params.allBrazil) {
        raw = await fetchPlacesBrazil(queries[0], (city, done) => {
          setProgressCity(city)
          setProgressDone(done)
        })
      } else {
        const batches = await Promise.all(queries.map(q => fetchPlacesCity(q, lat, lng, maxResults, deep)))
        const seen = new Set<string>()
        for (const batch of batches) {
          for (const p of batch) {
            const key = p.name + (p.vicinity || '')
            if (!seen.has(key)) { seen.add(key); raw.push(p) }
          }
        }
      }

      if (!raw.length) { setResults([]); setSearched(true); setLoading(false); return }

      setAiFiltering(true)
      await new Promise(r => setTimeout(r, 900))

      const isIdealFilter = !!meta.filterFn && !meta.filterFn({ website: 'http://example.com', reviews: 999 })
      const detailed: PlaceResult[] = raw.map((p: any) => ({
        name: p.name,
        address: p.vicinity || '',
        rating: p.rating || 0,
        reviews: p.user_ratings_total || 0,
        website: p.website || '',
        phone: p.formatted_phone_number || '',
        isOpen: p.opening_hours?.open_now ?? null,
        idealMatch: isIdealFilter && (meta.filterFn ? meta.filterFn({ website: p.website || undefined, reviews: p.user_ratings_total || 0 }) : true),
      }))

      let filtered = meta.filterFn ? detailed.filter(p => meta.filterFn({ website: p.website || undefined, reviews: p.reviews || 0 })) : detailed
      const limit = maxResults === null ? filtered.length : maxResults
      const minGuarantee = maxResults !== null ? maxResults : 0

      // Antes, quando faltava resultado, o código completava a lista com QUALQUER negócio
      // (inclusive quem já tem site), mesmo pra quem escolheu "Criação de Sites" — bug real
      // reportado por usuário: "coloquei que queria vender site mas tá aparecendo uns que já
      // tem site". Agora, em vez de preencher com resultado errado, primeiro tenta achar mais
      // gente de verdade que bate no filtro — busca de novo na mesma palavra-chave só que num
      // raio bem maior (até o teto da API) — antes de qualquer preenchimento genérico.
      if (filtered.length < minGuarantee && !params.allBrazil) {
        const wider = await fetchPlaces(queries[0], lat, lng, 50000)
        const seen = new Set(detailed.map(p => p.name + p.address))
        const widerDetailed: PlaceResult[] = wider
          .filter((p: any) => !seen.has(p.name + (p.vicinity || '')))
          .map((p: any) => ({
            name: p.name, address: p.vicinity || '', rating: p.rating || 0,
            reviews: p.user_ratings_total || 0, website: p.website || '',
            phone: p.formatted_phone_number || '', isOpen: p.opening_hours?.open_now ?? null,
            idealMatch: isIdealFilter && (meta.filterFn ? meta.filterFn({ website: p.website || undefined, reviews: p.user_ratings_total || 0 }) : true),
          }))
        const widerFiltered = meta.filterFn
          ? widerDetailed.filter(p => meta.filterFn({ website: p.website || undefined, reviews: p.reviews || 0 }))
          : widerDetailed
        filtered = [...filtered, ...widerFiltered]
      }

      let final = filtered.slice(0, limit)
      if (final.length < minGuarantee && !params.allBrazil) {
        const fallback = await fetchPlaces('negócios locais', lat, lng, 20000)
        const fallbackMapped: PlaceResult[] = fallback.map((p: any) => ({
          name: p.name, address: p.vicinity || '', rating: p.rating || 0,
          reviews: p.user_ratings_total || 0, website: p.website || '',
          phone: p.formatted_phone_number || '', isOpen: p.opening_hours?.open_now ?? null,
        }))
        const fallbackFiltered = meta.filterFn
          ? fallbackMapped.filter(p => meta.filterFn({ website: p.website || undefined, reviews: p.reviews || 0 }))
          : fallbackMapped
        const existing = new Set(final.map(p => p.name))
        const extra2 = fallbackFiltered.filter(p => !existing.has(p.name)).slice(0, minGuarantee - final.length)
        final = [...final, ...extra2]
      }
      // Nenhum lead bate no filtro: em vez de devolver tela vazia (que o usuário lê como
      // "quebrou"), mostra o que existe na região avisando que está fora do critério. O badge
      // "cliente ideal" continua separando os dois — sem misturar sem aviso, que foi a
      // reclamação anterior.
      const noIdealMatch = final.length === 0 && detailed.length > 0
      if (noIdealMatch) {
        final = detailed.slice(0, limit || detailed.length)
      }
      setShowingOutsideFilter(noIdealMatch)
      setResults(final)

      // Busca sem nenhum resultado não consome a busca do dia nem Honk Coin. Cobrar por tela
      // vazia gerou reclamação de quem pagou ("comprei créditos e não aparece as pesquisas").
      if (userId && final.length > 0) {
        fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ countOnly: true, ...params }),
        }).catch(() => {})
      }
    } catch (e) {
      setError(e instanceof SearchUnavailableError ? e.message : 'Erro na busca. Verifique sua conexão.')
    } finally {
      setLoading(false)
      setSearched(true)
    }
  }, [params, meta, segQueries, userId, onLimitReached])

  async function handleExport() {
    const { utils, writeFile } = await import('xlsx')
    const rows = results.map(r => ({
      Nome: r.name,
      Endereço: r.address || '',
      Avaliação: r.rating || '',
      Avaliações: r.reviews || '',
      Site: r.website || 'SEM SITE',
      Telefone: r.phone || '',
    }))
    const ws = utils.json_to_sheet(rows)
    const wb = utils.book_new()
    utils.book_append_sheet(wb, ws, 'Leads')
    writeFile(wb, `leads-honkponk-${params.segment}-${params.city || 'brasil'}.xlsx`)
    setExported(true)
  }

  const segmentoNome = SEGMENT_NAMES[params.segment] || params.segment
  const localNome = params.allBrazil || !params.city ? 'Todo o Brasil' : params.city
  const resumo = (
    <div className="hp-sr-resumo">
      <div><small>Serviço</small><b>{meta.name}</b></div>
      <div><small>Segmento</small><b>{segmentoNome}</b></div>
      <div><small>Onde</small><b>{localNome}</b></div>
      <div><small>Filtro</small><b>{meta.filterLabel}</b></div>
    </div>
  )

  if (!searched && !loading) {
    return (
      <div className="hp-sr-pronta">
        {resumo}
        <div className="hp-sr-pronta-acao">
          <p>Tudo certo. A busca roda na hora e traz os contatos prontos pra abordar.</p>
          <button onClick={() => runSearch()} className="hp-sr-btn">Iniciar busca <span aria-hidden>→</span></button>
        </div>
        <style>{SR_CSS}</style>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ padding: '8px 0 20px' }}>
        <RadarBusca
          centro={area}
          todoBrasil={params.allBrazil}
          cidades={BRAZIL_CITIES}
          feitas={progressDone}
          etapa={aiFiltering ? 'filtrando' : (!params.allBrazil && !area) || (params.allBrazil && progressDone === 0) ? 'localizando' : 'varrendo'}
          local={localNome}
          segmento={segmentoNome}
          servico={meta.name}
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="hp-sr-erro">
        <div className="hp-sr-erro-ic">!</div>
        <p>{error}</p>
        <button onClick={() => runSearch()} className="hp-sr-btn-sec">Tentar novamente</button>
        <style>{SR_CSS}</style>
      </div>
    )
  }

  const semSite = results.filter(r => !r.website).length
  const comZap = results.filter(r => r.phone).length
  const quentes = results.filter(isHotLead).length
  const FILTROS: { k: typeof vista; t: string; n: number }[] = [
    { k: 'todos', t: 'Todos', n: results.length },
    { k: 'semSite', t: 'Sem site', n: semSite },
    { k: 'zap', t: 'Com telefone', n: comZap },
    { k: 'quentes', t: 'Leads quentes', n: quentes },
  ]
  const visiveis = results
    .map((place, i) => ({ place, i }))
    .filter(({ place }) => vista === 'todos' || (vista === 'semSite' ? !place.website : vista === 'zap' ? !!place.phone : isHotLead(place)))
    .sort((a, b) => ordem === 'nota' ? (b.place.rating - a.place.rating) || (b.place.reviews - a.place.reviews) : a.i - b.i)

  return (
    <div>
      <div className="hp-sr-stats">
        <div className="destaque"><b>{displayCount}</b><span>leads encontrados</span></div>
        <div><b>{semSite}</b><span>sem site</span></div>
        <div><b>{comZap}</b><span>com telefone</span></div>
        <div><b>{quentes}</b><span>leads quentes</span></div>
      </div>

      <div className="hp-sr-barra">
        <div className="hp-sr-filtros">
          {FILTROS.map(f => (
            <button key={f.k} onClick={() => setVista(f.k)} className={vista === f.k ? 'on' : ''}>{f.t}<em>{f.n}</em></button>
          ))}
        </div>
        <div className="hp-sr-acoes">
          <select value={ordem} onChange={e => setOrdem(e.target.value as typeof ordem)} aria-label="Ordenar">
            <option value="relevancia">Mais relevantes</option>
            <option value="nota">Melhor avaliados</option>
          </select>
          <button onClick={() => runSearch()} className="hp-sr-btn-sec quadrado" title="Atualizar busca" aria-label="Atualizar busca"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7" /></svg></button>
          {results.length > 0 && canExport && (
            <button onClick={handleExport} className={'hp-sr-btn-sec' + (exported ? ' ok' : '')}>{exported ? 'Exportado ✓' : 'Excel'}</button>
          )}
          {results.length > 0 && !canExport && (
            <Link href="/#precos" className="hp-sr-btn-sec travado">Excel · Agência</Link>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="hp-sr-vazio">
          <b>Nenhum lead encontrado</b>
          <p>
            Nenhuma empresa dessa região bate com o filtro <strong>{meta.filterLabel.toLowerCase()}</strong>.
            {' '}Tente outra cidade, outro segmento ou outro tipo de serviço.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {showingOutsideFilter && (
            <div className="hp-sr-aviso">
              Nenhuma empresa dessa região bate com o filtro <strong>{meta.filterLabel.toLowerCase()}</strong>.
              {' '}Mostrando os outros negócios da região. Eles <strong>não</strong> têm o perfil ideal pro seu serviço, mas o contato está aqui caso queira abordar mesmo assim.
            </div>
          )}
          {visiveis.length === 0 && <div className="hp-sr-vazio pequeno"><p>Nenhum lead nesse filtro.</p></div>}
          {visiveis.map(({ place, i }, n) => (
            <LeadCard
              key={i}
              lead={place}
              indice={i + 1}
              quente={isHotLead(place)}
              ideal={place.idealMatch}
              waLink={place.phone ? `https://wa.me/55${place.phone.replace(/\D/g, '')}?text=${generateWaMsg(place, params.service)}` : undefined}
              style={{ animation: `fadeUp .4s ease ${Math.min(n * 0.05, 0.4)}s both` }}
            />
          ))}
        </div>
      )}

      {searched && !loading && !error && results.length > 0 && !params.allBrazil && maxResults === null && !deepUsed && (
        <div className="hp-sr-fundo">
          <button onClick={() => runSearch(true)} className="hp-sr-btn-sec grande">Pesquisar mais nesta cidade</button>
          <span>Procura mais fundo na mesma região e traz empresas que não vieram na primeira busca</span>
        </div>
      )}

      {searched && !loading && deepUsed && (
        <div className="hp-sr-fundo"><span>Essa é a lista completa que encontramos para esta cidade.</span></div>
      )}

      <style>{SR_CSS + LEAD_CARD_CSS}</style>
    </div>
  )
}

const SR_CSS = `
.hp-sr-resumo{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.07);border-radius:16px;overflow:hidden}
.hp-sr-resumo div{background:#15121e;padding:14px 16px;min-width:0}
.hp-sr-resumo small{display:block;font-size:.62rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.38);margin-bottom:5px}
.hp-sr-resumo b{display:block;font-size:.88rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hp-sr-pronta{display:flex;flex-direction:column;gap:16px;animation:fadeUp .35s ease both}
.hp-sr-pronta-acao{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:20px 22px;border-radius:16px;background:linear-gradient(135deg,rgba(232,121,160,.1),rgba(255,255,255,.02));border:1px solid rgba(232,121,160,.22)}
.hp-sr-pronta-acao p{font-size:.88rem;color:rgba(255,255,255,.6);max-width:420px;margin:0}
.hp-sr-btn{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff;border:none;border-radius:12px;padding:14px 26px;font-size:.95rem;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 10px 30px rgba(232,121,160,.3),inset 0 1px 0 rgba(255,255,255,.2)}
.hp-sr-btn-sec{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:10px;background:rgba(255,255,255,.04);color:rgba(255,255,255,.75);border:1px solid rgba(255,255,255,.1);font-size:.78rem;font-weight:700;cursor:pointer;font-family:inherit;text-decoration:none;white-space:nowrap;transition:border-color .2s,color .2s}
.hp-sr-btn-sec:hover{border-color:rgba(232,121,160,.4);color:#fff}
.hp-sr-btn-sec.quadrado{width:34px;padding:0;justify-content:center}
.hp-sr-btn-sec.ok{color:#4ade80;border-color:rgba(74,222,128,.35)}
.hp-sr-btn-sec.travado{color:rgba(255,255,255,.35)}
.hp-sr-btn-sec.grande{height:46px;padding:0 24px;font-size:.88rem;border-color:rgba(232,121,160,.35)}
.hp-sr-erro{text-align:center;padding:48px 24px;border-radius:18px;background:rgba(251,146,60,.05);border:1px solid rgba(251,146,60,.2)}
.hp-sr-erro-ic{width:40px;height:40px;margin:0 auto 14px;border-radius:50%;background:rgba(251,146,60,.15);color:#fb923c;display:flex;align-items:center;justify-content:center;font-weight:900}
.hp-sr-erro p{color:#fdba74;font-weight:600;margin-bottom:18px}
.hp-sr-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.hp-sr-stats div{padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}
.hp-sr-stats div.destaque{background:linear-gradient(135deg,rgba(232,121,160,.16),rgba(194,24,91,.06));border-color:rgba(232,121,160,.3)}
.hp-sr-stats b{display:block;font-size:1.5rem;font-weight:900;letter-spacing:-.03em;line-height:1.1}
.hp-sr-stats span{font-size:.72rem;color:rgba(255,255,255,.45)}
.hp-sr-barra{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px}
.hp-sr-filtros{display:flex;gap:5px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;min-width:0}
.hp-sr-filtros button{flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 10px;border-radius:99px;background:transparent;border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.6);font-size:.76rem;font-weight:700;cursor:pointer;font-family:inherit;transition:all .2s}
.hp-sr-filtros button em{font-style:normal;font-size:.66rem;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.07);color:rgba(255,255,255,.5)}
.hp-sr-filtros button.on{background:#fff;color:#14111d;border-color:#fff}
.hp-sr-filtros button.on em{background:#14111d;color:#fff}
.hp-sr-acoes{display:flex;gap:5px;align-items:center;flex:none}
.hp-sr-acoes select{height:34px;padding:0 10px;border-radius:10px;background:#15121e;color:rgba(255,255,255,.75);border:1px solid rgba(255,255,255,.1);font-size:.78rem;font-weight:600;font-family:inherit}
.hp-sr-vazio{text-align:center;padding:48px 24px;border-radius:16px;border:1px dashed rgba(255,255,255,.12);color:rgba(255,255,255,.45)}
.hp-sr-vazio.pequeno{padding:22px}
.hp-sr-vazio b{display:block;color:#fff;margin-bottom:6px}
.hp-sr-vazio p{font-size:.82rem;max-width:440px;margin:0 auto;line-height:1.6}
.hp-sr-aviso{background:rgba(251,191,36,.07);border:1px solid rgba(251,191,36,.25);border-radius:12px;padding:12px 16px;margin-bottom:6px;font-size:.82rem;color:rgba(255,255,255,.65);line-height:1.6}
.hp-sr-aviso strong{color:#fbbf24}
.hp-sr-fundo{display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:26px;text-align:center}
.hp-sr-fundo span{font-size:.78rem;color:rgba(255,255,255,.4)}
@media (max-width:720px){
  .hp-sr-resumo{grid-template-columns:repeat(2,minmax(0,1fr))}
  .hp-sr-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .hp-sr-barra{flex-direction:column;align-items:stretch}
  .hp-sr-acoes{justify-content:flex-end}
}
`
