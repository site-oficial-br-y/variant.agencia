'use client'
import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'

const CIDADES = [
  { nome: 'São Paulo, SP', c: [-46.6565, -23.5614], n: 214, lead: ['💈', 'Barbearia Navalha', 4.9] },
  { nome: 'Rio de Janeiro, RJ', c: [-43.1808, -22.9083], n: 187, lead: ['🦷', 'Clínica Sorriso Leme', 4.8] },
  { nome: 'Belo Horizonte, MG', c: [-43.9378, -19.9227], n: 96, lead: ['🍰', 'Doce Ateliê da Ju', 4.9] },
  { nome: 'Porto Alegre, RS', c: [-51.2287, -30.0318], n: 71, lead: ['🚗', 'Auto Center Gaúcho', 4.7] },
  { nome: 'Salvador, BA', c: [-38.5108, -12.9714], n: 88, lead: ['💅', 'Studio Nail Bahia', 4.9] },
  { nome: 'Fortaleza, CE', c: [-38.5267, -3.7319], n: 64, lead: ['🥩', 'Churrascaria Fogo Bom', 4.6] },
  { nome: 'Recife, PE', c: [-34.8813, -8.0576], n: 59, lead: ['🏋️', 'Academia Ponto Fit', 4.8] },
  { nome: 'Brasília, DF', c: [-47.8828, -15.7939], n: 73, lead: ['🐶', 'Pet Shop Amigão', 4.9] },
  { nome: 'Belém, PA', c: [-48.4902, -1.4558], n: 42, lead: ['🍕', 'Pizzaria Forno Velho', 4.7] },
  { nome: 'Manaus, AM', c: [-60.0217, -3.119], n: 47, lead: ['✂️', 'Salão Bela Flor', 4.8] },
] as const

const OFFSETS = [[-.0019, .0004], [.0016, .0012], [.0007, -.0011], [-.0012, -.0007], [.0024, -.0002], [-.0004, .0017], [.0019, .0021], [-.0023, .0013]]
const BRASIL = { center: [-50.5, -14.5] as [number, number], zoom: 2.55, pitch: 0, bearing: 0 }
const VAZIO = { type: 'FeatureCollection', features: [] as any[] }

function circulo(lng: number, lat: number, metros: number, props: any) {
  const pts: number[][] = []
  const dLat = metros / 111320
  const dLng = metros / (111320 * Math.cos(lat * Math.PI / 180))
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([lng + Math.cos(a) * dLng, lat + Math.sin(a) * dLat]) }
  return { type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [pts] } }
}

export function RadarHero() {
  const box = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const [fase, setFase] = useState<'brasil' | 'cidade'>('brasil')
  const [pronto, setPronto] = useState(false)
  const [veu, setVeu] = useState(false)

  useEffect(() => {
    let vivo = true
    let map: any
    let raf = 0

    const espera = (ms: number) => new Promise(r => setTimeout(r, ms))
    const ocioso = (max = 6000) => new Promise<void>(r => {
      if (!map || (map.loaded() && map.areTilesLoaded())) return r()
      const t = setTimeout(r, max)
      map.once('idle', () => { clearTimeout(t); r() })
    })
    const movimento = (fn: () => void) => new Promise<void>(r => { map.once('moveend', () => r()); fn() })

    ;(async () => {
      const maplibregl = (await import('maplibre-gl')).default
      if (!vivo || !box.current) return
      map = new maplibregl.Map({
        container: box.current,
        style: 'https://tiles.openfreemap.org/styles/dark',
        ...BRASIL,
        interactive: false,
        attributionControl: { compact: true },
        fadeDuration: 0,
        maxTileCacheSize: 400,
      })

      map.on('style.load', () => {
        const pinta = (id: string, prop: string, v: any) => { try { map.setPaintProperty(id, prop, v) } catch {} }
        const some = (id: string) => { try { map.setLayoutProperty(id, 'visibility', 'none') } catch {} }
        pinta('background', 'background-color', '#100e19')
        pinta('water', 'fill-color', '#0b1326')
        pinta('landuse_residential', 'fill-color', '#16131f')
        pinta('landuse_park', 'fill-color', '#141a1a')
        pinta('landcover_wood', 'fill-color', '#131817')
        ;['highway_minor', 'highway_path'].forEach(id => pinta(id, 'line-color', '#3a2a44'))
        ;['highway_major_inner', 'highway_major_subtle', 'highway_major_casing'].forEach(id => pinta(id, 'line-color', '#8a3a68'))
        ;['highway_motorway_inner', 'highway_motorway_subtle', 'highway_motorway_casing'].forEach(id => pinta(id, 'line-color', '#c2185b'))
        ;['boundary_state', 'boundary_country_z0-4', 'boundary_country_z5-'].forEach(id => pinta(id, 'line-color', 'rgba(232,121,160,.35)'))
        ;['road_oneway', 'road_oneway_opposite', 'highway_name_other', 'highway_name_motorway', 'place_other', 'place_village', 'place_suburb', 'water_name', 'place_country_other', 'place_country_minor', 'place_country_major', 'place_state'].forEach(some)
        ;['place_city', 'place_city_large', 'place_town'].forEach(id => { pinta(id, 'text-color', 'rgba(255,255,255,.55)'); pinta(id, 'text-halo-color', '#100e19') })
        some('building')
        try {
          map.addLayer({
            id: 'predios-3d', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building', minzoom: 13,
            paint: {
              'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, '#17131f', 30, '#221a2c', 80, '#3a2140', 160, '#6a2450'],
              'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6],
              'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
              'fill-extrusion-opacity': .88,
            },
          })
        } catch {}

        map.addSource('capitais', { type: 'geojson', data: { type: 'FeatureCollection', features: CIDADES.map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c.c } })) } })
        map.addLayer({ id: 'cap-halo', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 14, 'circle-color': '#e879a0', 'circle-opacity': .18, 'circle-blur': .6 } })
        map.addLayer({ id: 'cap-ponto', type: 'circle', source: 'capitais', maxzoom: 9, paint: { 'circle-radius': 5, 'circle-color': '#e879a0', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } })

        map.addSource('chao', { type: 'geojson', data: VAZIO })
        map.addSource('pinos', { type: 'geojson', data: VAZIO })
        map.addLayer({ id: 'chao-onda', type: 'circle', source: 'chao', paint: { 'circle-pitch-alignment': 'map', 'circle-radius': ['get', 'r'], 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-width': 2, 'circle-stroke-color': ['case', ['get', 'on'], '#4ade80', '#e879a0'], 'circle-stroke-opacity': ['get', 'o'] } })
        map.addLayer({ id: 'chao-base', type: 'circle', source: 'chao', paint: { 'circle-pitch-alignment': 'map', 'circle-radius': 9, 'circle-color': ['case', ['get', 'on'], '#4ade80', '#e879a0'], 'circle-opacity': .55, 'circle-blur': .5 } })
        map.addLayer({
          id: 'pinos-3d', type: 'fill-extrusion', source: 'pinos',
          paint: {
            'fill-extrusion-color': ['case', ['get', 'on'], '#4ade80', ['get', 'topo'], '#ffd1e0', '#e879a0'],
            'fill-extrusion-height': ['get', 'h'],
            'fill-extrusion-base': ['get', 'b'],
            'fill-extrusion-opacity': .95,
          },
        })
      })

      const pinos = (cid: typeof CIDADES[number], cresc: number[], onda: number) => {
        const feats: any[] = []
        const chao: any[] = []
        OFFSETS.forEach(([dx, dy], k) => {
          const g = cresc[k] ?? 0
          if (g <= 0) return
          const on = k === 0
          const lng = cid.c[0] + dx, lat = cid.c[1] + dy
          const alto = (on ? 210 : 150) * g
          feats.push(circulo(lng, lat, on ? 7 : 5, { h: alto, b: 0, on, topo: false }))
          feats.push(circulo(lng, lat, on ? 17 : 13, { h: alto + 22 * g, b: alto, on, topo: true }))
          const fasek = (onda + k * .13) % 1
          chao.push({ type: 'Feature', properties: { on, r: 8 + fasek * 46, o: (1 - fasek) * g }, geometry: { type: 'Point', coordinates: [lng, lat] } })
        })
        map.getSource('pinos')?.setData({ type: 'FeatureCollection', features: feats })
        map.getSource('chao')?.setData({ type: 'FeatureCollection', features: chao })
      }

      let cidadeAtual: typeof CIDADES[number] | null = null
      let inicioPinos = 0
      const anima = (agora: number) => {
        if (!vivo) return
        if (cidadeAtual && map.getSource('pinos')) {
          const t = (agora - inicioPinos) / 1000
          const cresc = OFFSETS.map((_, k) => { const x = Math.min(1, Math.max(0, (t - k * .18) / .55)); return 1 - Math.pow(1 - x, 3) })
          pinos(cidadeAtual, cresc, (agora / 2200) % 1)
        }
        raf = requestAnimationFrame(anima)
      }

      await new Promise<void>(r => map.once('load', () => r()))
      await ocioso(8000)
      if (!vivo) return
      setPronto(true)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      raf = requestAnimationFrame(anima)
      await espera(1500)

      for (let i = 0; vivo; i++) {
        const cid = CIDADES[i % CIDADES.length]
        setIdx(i % CIDADES.length)
        setFase('brasil')

        await movimento(() => map.flyTo({ center: cid.c, zoom: 8, pitch: 20, bearing: 0, duration: 2600, essential: true, curve: 1.3 }))
        if (!vivo) return
        setVeu(true)
        await espera(350)
        map.jumpTo({ center: cid.c, zoom: 14.2, pitch: 52, bearing: -25 + (i % 3) * 25 })
        await ocioso(7000)
        if (!vivo) return
        setVeu(false)
        await movimento(() => map.easeTo({ zoom: 15.4, pitch: 62, bearing: map.getBearing() + 12, duration: 2200, easing: (t: number) => 1 - Math.pow(1 - t, 3) }))
        if (!vivo) return

        setFase('cidade')
        cidadeAtual = cid
        inicioPinos = performance.now()
        await movimento(() => map.easeTo({ bearing: map.getBearing() + 30, duration: 6000, easing: (t: number) => t }))
        if (!vivo) return

        setFase('brasil')
        cidadeAtual = null
        pinos(cid, [], 0)
        setVeu(true)
        await espera(350)
        map.jumpTo({ center: cid.c, zoom: 7.5, pitch: 20, bearing: 0 })
        await ocioso(4000)
        if (!vivo) return
        setVeu(false)
        await movimento(() => map.flyTo({ ...BRASIL, zoom: 2.8, duration: 2400, essential: true }))
        await ocioso(3000)
        await espera(1200)
      }
    })()

    return () => { vivo = false; cancelAnimationFrame(raf); map?.remove() }
  }, [])

  const cid = CIDADES[idx]
  return (
    <div className="hp-painel-body">
      <div className="hp-steps">
        {[['01', 'Serviço', 'Criação de sites'], ['02', 'Cidade', cid.nome], ['03', 'Filtro', 'Só quem não tem site']].map(([n, t, v]) => (
          <div key={n} className="hp-step"><em>{n}</em><div><small>{t}</small><b key={v}>{v}</b></div></div>
        ))}
        <div className="hp-step-cta">Farejar clientes →</div>
      </div>
      <div className="hp-mapa">
        <div ref={box} className={'hp-mapa-gl' + (pronto ? ' on' : '') + (veu ? ' veu' : '')} />
        <div className="hp-mapa-vinheta" />
        <div className={'hp-count' + (fase === 'cidade' ? ' on' : '')}><b>{fase === 'cidade' ? cid.n : '10'}</b><span>{fase === 'cidade' ? 'empresas sem site' : 'capitais no radar'}</span></div>
        <div className={'hp-lead-card' + (fase === 'cidade' ? ' on' : '')}>
          <span className="hp-ic">{cid.lead[0]}</span>
          <div><b>{cid.lead[1]}</b><small>sem site · ⭐ {cid.lead[2]}</small></div>
          <i>WhatsApp</i>
        </div>
      </div>
    </div>
  )
}
