'use client'
import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'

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
const BRASIL_BBOX: [[number, number], [number, number]] = [[-73.5, -33.5], [-34.8, 5]]
const PINO = '<svg viewBox="0 0 30 40" width="30" height="40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08fb3"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs><path d="M15 39C15 39 2 24.5 2 14.5a13 13 0 0 1 26 0C28 24.5 15 39 15 39z" fill="url(#g)" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><circle cx="15" cy="14.5" r="5" fill="#fff"/></svg>'

function estilo(map: any, brasil: boolean) {
  const pinta = (id: string, prop: string, v: any) => { try { map.setPaintProperty(id, prop, v) } catch {} }
  const some = (id: string) => { try { map.setLayoutProperty(id, 'visibility', 'none') } catch {} }
  pinta('background', 'background-color', '#121019')
  pinta('water', 'fill-color', '#0c1222')
  pinta('landuse_residential', 'fill-color', '#15121d')
  pinta('landuse_park', 'fill-color', '#141a1b')
  pinta('landcover_wood', 'fill-color', '#151d1c')
  ;['highway_minor', 'highway_path'].forEach(id => { pinta(id, 'line-color', '#2a2334'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 12, .4, 15, 1.4, 17, 3]) })
  ;['highway_major_inner', 'highway_major_subtle', 'highway_major_casing'].forEach(id => { pinta(id, 'line-color', '#5c2b4d'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 8, .5, 12, 1, 15, 2.4, 17, 5]) })
  ;['highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing'].forEach(id => { pinta(id, 'line-color', '#d0578a'); pinta(id, 'line-width', ['interpolate', ['exponential', 1.5], ['zoom'], 5, .6, 9, 1.2, 15, 3, 17, 6]) })
  pinta('boundary_state', 'line-color', 'rgba(232,121,160,.16)')
  ;['boundary_country_z0-4', 'boundary_country_z5-'].forEach(id => pinta(id, 'line-color', 'rgba(232,121,160,.6)'))
  ;['road_oneway', 'road_oneway_opposite', 'highway_name_other', 'highway_name_motorway', 'place_other', 'place_village', 'place_suburb', 'water_name', 'place_country_other', 'place_country_minor', 'place_country_major', 'place_state', 'place_town', 'place_city', 'railway', 'railway_dashline', 'railway_transit', 'railway_transit_dashline', 'railway_minor', 'railway_minor_dashline'].forEach(some)
  ;['place_city_large'].forEach(id => { pinta(id, 'text-color', 'rgba(255,255,255,.6)'); pinta(id, 'text-halo-color', '#14111f') })
  if (brasil) ['place_city_large', 'highway_minor', 'highway_path', 'highway_major_inner', 'highway_major_subtle', 'highway_major_casing', 'highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing', 'building', 'aeroway-taxiway', 'aeroway-runway-casing', 'aeroway-area', 'aeroway-runway', 'road_area_pier', 'road_pier', 'waterway'].forEach(some)
  else ['place_city_large', 'boundary_state', 'boundary_country_z0-4', 'boundary_country_z5-'].forEach(some)
  pinta('building', 'fill-color', '#1d1828')
  pinta('building', 'fill-outline-color', '#2a2236')
  if (!brasil) return
  map.addSource('capitais', { type: 'geojson', data: { type: 'FeatureCollection', features: CIDADES.map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c.c } })) } })
  map.addLayer({ id: 'cap-halo', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 13, 'circle-color': '#e879a0', 'circle-opacity': .2, 'circle-blur': .7 } })
  map.addLayer({ id: 'cap-ponto', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 4.5, 'circle-color': '#e879a0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } })
}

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
        const m = new maplibregl.Map({ container: el, style: 'https://tiles.openfreemap.org/styles/dark', interactive: false, attributionControl: false, fadeDuration: 0, maxTileCacheSize: 300, pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), renderWorldCopies: false, antialias: false, ...opts })
        m.on('style.load', () => estilo(m, brasil))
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
          el.innerHTML = (k === 0
            ? `<div class="hp-balao"><b>${cid.lead[0]}</b><span>sem site · ★ ${cid.lead[1]} (${cid.lead[2]})</span><i>WhatsApp</i></div>`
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
