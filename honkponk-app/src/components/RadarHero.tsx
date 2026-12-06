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

const OFFSETS = [[0, 0], [.0016, .0012], [.0009, -.0011], [-.0014, -.0008], [.0024, -.0001], [-.0006, .0016], [-.0022, .0009]]
const BRASIL = { center: [-50.5, -14.5] as [number, number], zoom: 2.6, pitch: 0, bearing: 0 }
const PINO = '<svg viewBox="0 0 30 40" width="30" height="40"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08fb3"/><stop offset="1" stop-color="#c2185b"/></linearGradient></defs><path d="M15 39C15 39 2 24.5 2 14.5a13 13 0 0 1 26 0C28 24.5 15 39 15 39z" fill="url(#g)" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><circle cx="15" cy="14.5" r="5" fill="#fff"/></svg>'

function estilo(map: any) {
  const pinta = (id: string, prop: string, v: any) => { try { map.setPaintProperty(id, prop, v) } catch {} }
  const some = (id: string) => { try { map.setLayoutProperty(id, 'visibility', 'none') } catch {} }
  pinta('background', 'background-color', '#14111f')
  pinta('water', 'fill-color', '#0e1830')
  pinta('landuse_residential', 'fill-color', '#1a1625')
  pinta('landuse_park', 'fill-color', '#16201f')
  pinta('landcover_wood', 'fill-color', '#151d1c')
  ;['highway_minor', 'highway_path'].forEach(id => pinta(id, 'line-color', '#352a42'))
  ;['highway_major_inner', 'highway_major_subtle', 'highway_major_casing'].forEach(id => pinta(id, 'line-color', '#6e3558'))
  ;['highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing'].forEach(id => pinta(id, 'line-color', '#b0275f'))
  ;['boundary_state', 'boundary_country_z0-4', 'boundary_country_z5-'].forEach(id => pinta(id, 'line-color', 'rgba(232,121,160,.35)'))
  ;['road_oneway', 'road_oneway_opposite', 'highway_name_other', 'highway_name_motorway', 'place_other', 'place_village', 'place_suburb', 'water_name', 'place_country_other', 'place_country_minor', 'place_country_major', 'place_state'].forEach(some)
  ;['place_city', 'place_city_large', 'place_town'].forEach(id => { pinta(id, 'text-color', 'rgba(255,255,255,.6)'); pinta(id, 'text-halo-color', '#14111f') })
  some('building')
  try {
    map.addLayer({
      id: 'predios-3d', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 13,
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, '#221c2e', 30, '#2c2238', 80, '#3e2844', 160, '#5a2c52'],
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': .9,
        'fill-extrusion-vertical-gradient': true,
      },
    })
  } catch {}
  map.addSource('capitais', { type: 'geojson', data: { type: 'FeatureCollection', features: CIDADES.map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c.c } })) } })
  map.addLayer({ id: 'cap-halo', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 13, 'circle-color': '#e879a0', 'circle-opacity': .2, 'circle-blur': .7 } })
  map.addLayer({ id: 'cap-ponto', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 4.5, 'circle-color': '#e879a0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } })
}

export function RadarHero() {
  const boxA = useRef<HTMLDivElement>(null)
  const boxB = useRef<HTMLDivElement>(null)
  const [frente, setFrente] = useState<'A' | 'B'>('A')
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
    const movimento = (map: any, fn: () => void) => new Promise<void>(r => { map.once('moveend', () => r()); fn() })

    ;(async () => {
      const maplibregl = (await import('maplibre-gl')).default
      if (!vivo || !boxA.current || !boxB.current) return
      const cria = (el: HTMLDivElement, opts: any) => {
        const m = new maplibregl.Map({ container: el, style: 'https://tiles.openfreemap.org/styles/dark', interactive: false, attributionControl: false, fadeDuration: 0, maxTileCacheSize: 300, ...opts })
        m.on('style.load', () => estilo(m))
        maps.push(m)
        return m
      }
      const A = cria(boxA.current, BRASIL)
      const B = cria(boxB.current, { center: LL(CIDADES[0].c), zoom: 15, pitch: 60, bearing: -20 })

      const limpa = () => { marcadores.forEach(m => m.remove()); marcadores = [] }
      const solta = (cid: Cidade) => {
        OFFSETS.forEach(([dx, dy], k) => setTimeout(() => {
          if (!vivo) return
          const el = document.createElement('div')
          el.className = 'hp-pino' + (k === 0 ? ' hp-pino-on' : '')
          el.style.setProperty('--d', `${k * 0.14}s`)
          el.innerHTML = (k === 0
            ? `<div class="hp-balao"><b>${cid.lead[0]}</b><span>sem site · ★ ${cid.lead[1]} (${cid.lead[2]})</span><i>WhatsApp</i></div>`
            : '') + `<div class="hp-pino-svg">${PINO}</div><div class="hp-pino-sombra"></div>`
          marcadores.push(new maplibregl.Marker({ element: el, anchor: 'bottom', pitchAlignment: 'viewport', rotationAlignment: 'viewport' }).setLngLat([cid.c[0] + dx, cid.c[1] + dy]).addTo(B))
        }, k === 0 ? 900 : k * 140))
      }

      await new Promise<void>(r => A.once('load', () => r()))
      await carregado(A)
      if (!vivo) return
      setPronto(true)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      for (let i = 0; vivo; i++) {
        const cid = CIDADES[i % CIDADES.length]
        const rumo = -30 + (i % 4) * 20

        B.jumpTo({ center: LL(cid.c), zoom: 14.6, pitch: 58, bearing: rumo })
        const [pre] = await Promise.all([carregado(B), espera(2600)])
        if (!vivo) return
        if (!pre) await carregado(B, 20000)

        setCidade(cid.nome)
        setBuscando(true)
        await movimento(A, () => A.flyTo({ center: LL(cid.c), zoom: 6.5, pitch: 25, bearing: 0, duration: 2200, curve: 1.2, essential: true }))
        if (!vivo) return

        setFrente('B')
        B.easeTo({ zoom: 15.6, pitch: 62, bearing: rumo + 10, duration: 2600, easing: (t: number) => 1 - Math.pow(1 - t, 3) })
        await espera(1700)
        setBuscando(false)
        solta(cid)
        await espera(900)
        await movimento(B, () => B.easeTo({ bearing: B.getBearing() + 22, duration: 6500, easing: (t: number) => t }))
        if (!vivo) return

        A.jumpTo({ center: LL(cid.c), zoom: 6.5, pitch: 25, bearing: 0 })
        await carregado(A, 8000)
        if (!vivo) return
        setFrente('A')
        setCidade('Brasil')
        await espera(500)
        limpa()
        await movimento(A, () => A.flyTo({ ...BRASIL, duration: 2200, essential: true }))
      }
    })()

    return () => { vivo = false; marcadores.forEach(m => m.remove()); maps.forEach(m => m.remove()) }
  }, [])

  return (
    <div className={'hp-radar' + (pronto ? ' pronto' : '')}>
      <div ref={boxA} className={'hp-radar-map' + (frente === 'A' ? ' frente' : ' sai-a')} />
      <div ref={boxB} className={'hp-radar-map' + (frente === 'B' ? ' frente' : ' sai-b')} />
      <div className="hp-radar-vinheta" />
      <div className="hp-radar-chip"><span className="hp-dot" />{buscando ? `Buscando em ${cidade}…` : cidade === 'Brasil' ? 'Radar Brasil' : cidade}</div>
      <div className="hp-radar-cred">OpenFreeMap © OpenMapTiles © OpenStreetMap</div>
    </div>
  )
}
