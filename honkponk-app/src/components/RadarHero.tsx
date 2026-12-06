'use client'
import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { estiloMapa, MAPA_ESTILO, BRASIL_BBOX } from '@/lib/mapa'
import { iniciais, tom } from '@/components/LeadCard'

const CIDADES = [
  { nome: 'São Paulo, SP', c: [-46.6565, -23.5614], lead: ['Barbearia Navalha', 4.9, 312] },
  { nome: 'Rio de Janeiro, RJ', c: [-43.1808, -22.9083], lead: ['Clínica Sorriso Leme', 4.8, 187] },
  { nome: 'Belo Horizonte, MG', c: [-43.9378, -19.9227], lead: ['Doce Ateliê da Ju', 4.9, 96] },
  { nome: 'Porto Alegre, RS', c: [-51.2287, -30.0318], lead: ['Auto Center Gaúcho', 4.7, 141] },
  { nome: 'Salvador, BA', c: [-38.5108, -12.9714], lead: ['Studio Nail Bahia', 4.9, 88] },
  { nome: 'Fortaleza, CE', c: [-38.5267, -3.7319], lead: ['Churrascaria Fogo Bom', 4.6, 402] },
  { nome: 'Recife, PE', c: [-34.8813, -8.0576], lead: ['Academia Ponto Fit', 4.8, 230] },
  { nome: 'Brasília, DF', c: [-47.8828, -15.7939], lead: ['Pet Shop Amigão', 4.9, 158] },
  { nome: 'Belém, PA', c: [-48.4902, -1.4558], lead: ['Pizzaria Forno Velho', 4.7, 119] },
  { nome: 'Manaus, AM', c: [-60.0217, -3.119], lead: ['Salão Bela Flor', 4.8, 74] },
] as const
type Cidade = typeof CIDADES[number]
const LL = (c: readonly number[]) => [c[0], c[1]] as [number, number]

const OFFSETS = [[0, 0], [.0034, .0021], [.0019, -.0024], [-.0031, -.0017], [.0052, -.0004], [-.0012, .0033], [-.0047, .0016], [.0041, -.0036]]
const ZAP = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 004.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.03c-.25.69-1.44 1.32-2 1.4-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.62-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07s.77-2.18 1.04-2.48c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.6.17.3.77 1.27 1.65 2.06 1.14 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.07.17-.2.74-.87.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.12.07.72-.18 1.41z"/></svg>'
const PINO = '<svg viewBox="0 0 30 40" width="30" height="40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08fb3"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs><path d="M15 39C15 39 2 24.5 2 14.5a13 13 0 0 1 26 0C28 24.5 15 39 15 39z" fill="url(#g)" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><circle cx="15" cy="14.5" r="5" fill="#fff"/></svg>'

export function RadarHero() {
  const boxA = useRef<HTMLDivElement>(null)
  const boxB = useRef<HTMLDivElement>(null)
  const [frente, setFrente] = useState<'A' | 'B'>('A')
  const [origem, setOrigem] = useState('50% 50%')
  const [pronto, setPronto] = useState(false)
  const [cidade, setCidade] = useState<string>('Brasil')
  const [buscando, setBuscando] = useState(false)

  useEffect(() => {
    let vivo = true
    const maps: any[] = []
    let marcadores: any[] = []

    const espera = (ms: number) => new Promise(r => setTimeout(r, ms))
    const carregado = async (map: any, max = 15000) => {
      const t0 = Date.now()
      while (vivo && Date.now() - t0 < max) {
        if (map.loaded() && map.areTilesLoaded()) { await espera(150); if (map.areTilesLoaded()) return true }
        await new Promise<void>(r => { const t = setTimeout(r, 400); map.once('idle', () => { clearTimeout(t); r() }) })
      }
      return false
    }
    const linear = (t: number) => t

    ;(async () => {
      const maplibregl = (await import('maplibre-gl')).default
      if (!vivo || !boxA.current || !boxB.current) return
      const cria = (el: HTMLDivElement, brasil: boolean, opts: any) => {
        const m = new maplibregl.Map({ container: el, style: MAPA_ESTILO, interactive: false, attributionControl: false, fadeDuration: 0, maxTileCacheSize: 300, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), renderWorldCopies: false, antialias: false, ...opts })
        m.on('style.load', () => estiloMapa(m, brasil, brasil ? CIDADES.map(c => c.c) : []))
        maps.push(m)
        return m
      }
      const A = cria(boxA.current, true, { bounds: BRASIL_BBOX, fitBoundsOptions: { padding: 24 } })
      const B = cria(boxB.current, false, { center: LL(CIDADES[0].c), zoom: 14.3 })
      let base = { center: A.getCenter(), zoom: A.getZoom() }
      const enquadra = () => {
        A.resize(); B.resize()
        const cam = A.cameraForBounds(BRASIL_BBOX, { padding: 28 })
        if (!cam) return
        const z = cam.zoom as number
        base = { center: cam.center as any, zoom: Math.floor(z) + Math.min(z % 1, .78) }
      }

      const alvo = document.createElement('div')
      alvo.className = 'hp-alvo'
      alvo.innerHTML = '<span></span><span></span>'
      const marcaAlvo = new maplibregl.Marker({ element: alvo }).setLngLat(LL(CIDADES[0].c)).addTo(A)

      const limpa = () => { marcadores.forEach(m => m.remove()); marcadores = [] }
      const solta = (cid: Cidade) => {
        OFFSETS.forEach(([dx, dy], k) => setTimeout(() => {
          if (!vivo) return
          const el = document.createElement('div')
          el.className = 'hp-pino' + (k === 0 ? ' hp-pino-on' : '')
          el.style.setProperty('--d', `${k * 0.12}s`)
          if (k === 0) el.style.zIndex = '5'
          el.innerHTML = (k === 0
            ? `<div class="hp-balao"><div class="hp-balao-av" style="color:${tom(cid.lead[0])};background:${tom(cid.lead[0])}1f;border-color:${tom(cid.lead[0])}40">${iniciais(cid.lead[0])}</div><div class="hp-balao-txt"><b>${cid.lead[0]}</b><span><em>★ ${cid.lead[1]}</em><small>(${cid.lead[2]})</small><u></u><strong>Sem site</strong></span></div><i>${ZAP}</i></div>`
            : '') + `<div class="hp-pino-svg">${PINO}</div><div class="hp-pino-sombra"></div>`
          marcadores.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([cid.c[0] + dx, cid.c[1] + dy]).addTo(B))
        }, k === 0 ? 900 : k * 130))
      }

      await new Promise<void>(r => A.once('load', () => r()))
      enquadra()
      A.jumpTo(base)
      await carregado(A)
      if (!vivo) return
      setPronto(true)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      for (let i = 0; vivo; i++) {
        const cid = CIDADES[i % CIDADES.length]
        if (i === 0) A.jumpTo(base)
        marcaAlvo.setLngLat(LL(cid.c))
        B.jumpTo({ center: LL(cid.c), zoom: 14.3 })
        setCidade(cid.nome)
        setBuscando(true)
        A.easeTo({ zoom: base.zoom + .18, duration: 3600, easing: linear })
        await Promise.all([carregado(B, 20000), espera(3200)])
        if (!vivo) return

        const box = boxA.current!.getBoundingClientRect()
        const pt = A.project(LL(cid.c))
        setOrigem(`${(pt.x / box.width) * 100}% ${(pt.y / box.height) * 100}%`)
        await espera(50)
        setFrente('B')
        B.easeTo({ zoom: 14.75, duration: 9500, easing: linear })
        await espera(1100)
        setBuscando(false)
        solta(cid)
        await espera(7400)
        if (!vivo) return

        enquadra()
        A.jumpTo(base)
        await carregado(A, 4000)
        setFrente('A')
        setCidade('Brasil')
        await espera(1300)
        limpa()
      }
    })()

    return () => { vivo = false; marcadores.forEach(m => m.remove()); maps.forEach(m => m.remove()) }
  }, [])

  return (
    <div className={'hp-radar' + (pronto ? ' pronto' : '')}>
      <div ref={boxA} style={{ transformOrigin: origem }} className={'hp-radar-map hp-radar-a' + (frente === 'A' ? ' frente' : '')} />
      <div ref={boxB} className={'hp-radar-map hp-radar-b' + (frente === 'B' ? ' frente' : '')} />
      <div className="hp-radar-vinheta" />
      <div className="hp-radar-chip"><span className="hp-dot" />{buscando ? `Buscando em ${cidade}…` : cidade === 'Brasil' ? 'Radar Brasil' : cidade}</div>
      <div className="hp-radar-cred">OpenFreeMap © OpenMapTiles © OpenStreetMap</div>
    </div>
  )
}
