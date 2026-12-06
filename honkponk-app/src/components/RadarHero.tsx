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

export function RadarHero() {
  const box = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const [fase, setFase] = useState<'brasil' | 'cidade'>('brasil')
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    let vivo = true
    let map: any
    let timers: any[] = []
    let marcadores: any[] = []
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
      })

      const pino = (cls: string) => {
        const el = document.createElement('div')
        el.className = cls
        el.innerHTML = cls.startsWith('hp-lp') ? '<b><span></span><i></i></b>' : '<span></span><i></i>'
        return el
      }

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
        CIDADES.forEach(c => marcadores.push(new maplibregl.Marker({ element: pino('hp-cap') }).setLngLat(c.c as any).addTo(map)))
      })

      map.once('idle', () => { if (vivo) setPronto(true) })

      if (reduz) return
      let i = 0
      const limpa = () => { marcadores.filter(m => m._element.classList.contains('hp-lp')).forEach(m => m.remove()); marcadores = marcadores.filter(m => !m._element.classList.contains('hp-lp')) }
      const ciclo = () => {
        if (!vivo) return
        const cid = CIDADES[i % CIDADES.length]
        setIdx(i % CIDADES.length)
        setFase('brasil')
        map.flyTo({ center: cid.c, zoom: 15.6, pitch: 62, bearing: -20 + (i % 3) * 25, duration: 4200, essential: true, curve: 1.5 })
        timers.push(setTimeout(() => {
          if (!vivo) return
          setFase('cidade')
          OFFSETS.forEach(([dx, dy], k) => timers.push(setTimeout(() => {
            if (!vivo) return
            const el = pino('hp-lp' + (k === 0 ? ' hp-lp-on' : ''))
            marcadores.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([cid.c[0] + dx, cid.c[1] + dy]).addTo(map))
          }, k * 160)))
          map.easeTo({ bearing: map.getBearing() + 30, duration: 6500, easing: (t: number) => t })
        }, 4300))
        timers.push(setTimeout(() => {
          if (!vivo) return
          limpa()
          setFase('brasil')
          map.flyTo({ ...BRASIL, center: [-48 + (i % 2) * -4, -14.5], zoom: 2.7, duration: 3200, essential: true })
        }, 11200))
        timers.push(setTimeout(() => { i++; ciclo() }, 15200))
      }
      map.once('idle', () => timers.push(setTimeout(ciclo, 1200)))
    })()

    return () => { vivo = false; timers.forEach(clearTimeout); map?.remove() }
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
        <div ref={box} className={'hp-mapa-gl' + (pronto ? ' on' : '')} />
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
