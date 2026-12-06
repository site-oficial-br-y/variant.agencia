'use client'
import { useEffect, useRef, useState } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import { estiloMapa, MAPA_ESTILO, BRASIL_BBOX } from '@/lib/mapa'

interface Cidade { lat: number; lng: number; name: string }

const BLIPS = [[22, 30], [64, 22], [74, 58], [35, 70], [52, 44], [18, 55], [80, 36], [44, 18], [60, 78], [28, 44], [70, 70], [48, 62]]

export function RadarBusca({ centro, todoBrasil, cidades, feitas, etapa, local, segmento, servico }: {
  centro: { lat: number; lng: number } | null
  todoBrasil: boolean
  cidades: Cidade[]
  feitas: number
  etapa: 'localizando' | 'varrendo' | 'filtrando'
  local: string
  segmento: string
  servico: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const mapa = useRef<any>(null)
  const marcas = useRef<HTMLDivElement[]>([])
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    if (!todoBrasil && !centro) return
    let vivo = true
    ;(async () => {
      const maplibregl = (await import('maplibre-gl')).default
      if (!vivo || !box.current) return
      const pontos = cidades.map(c => [c.lng, c.lat])
      const m = new maplibregl.Map({
        container: box.current, style: MAPA_ESTILO, interactive: false, attributionControl: false, fadeDuration: 0,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), renderWorldCopies: false, antialias: false,
        ...(todoBrasil ? { bounds: BRASIL_BBOX, fitBoundsOptions: { padding: 30 } } : { center: [centro!.lng, centro!.lat] as [number, number], zoom: 12.4 }),
      })
      mapa.current = m
      m.on('style.load', () => estiloMapa(m, todoBrasil, []))
      if (todoBrasil) {
        marcas.current = pontos.map(p => {
          const el = document.createElement('div')
          el.className = 'hp-rb-cid'
          el.innerHTML = '<span></span><i></i>'
          new maplibregl.Marker({ element: el }).setLngLat(p as [number, number]).addTo(m)
          return el
        })
      }
      m.once('idle', () => { if (vivo) setPronto(true) })
      if (!todoBrasil) m.once('idle', () => m.easeTo({ zoom: 12.9, duration: 30000, easing: (t: number) => t }))
    })()
    return () => { vivo = false; mapa.current?.remove(); mapa.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todoBrasil, centro?.lat, centro?.lng])

  useEffect(() => {
    marcas.current.forEach((el, i) => el.classList.toggle('feita', i < feitas))
  }, [feitas, pronto])

  const passos = [
    { k: 'localizando', t: todoBrasil ? 'Preparando a varredura' : `Localizando ${local}`, d: todoBrasil ? `${cidades.length} capitais, uma por região` : 'Centro da busca definido' },
    { k: 'varrendo', t: `Varrendo ${segmento.toLowerCase()}`, d: todoBrasil ? `${Math.min(feitas, cidades.length)} de ${cidades.length} capitais` : 'Empresas num raio de até 45 km' },
    { k: 'filtrando', t: `Filtrando para ${servico}`, d: 'Separando quem tem mais chance de fechar' },
  ]
  const atual = passos.findIndex(p => p.k === etapa)

  return (
    <div className="hp-rb">
      <div className="hp-rb-mapa">
        <div ref={box} className={'hp-rb-gl' + (pronto ? ' on' : '')} />
        <div className="hp-rb-radar" aria-hidden>
          <div className="hp-rb-aneis"><span /><span /><span /></div>
          <div className="hp-rb-varre" />
          {!todoBrasil && BLIPS.map(([x, y], i) => <b key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 4}s` }} />)}
          <div className="hp-rb-centro" />
        </div>
        <div className="hp-rb-tag"><span className="hp-rb-dot" />{todoBrasil ? 'Todo o Brasil' : local}</div>
      </div>
      <div className="hp-rb-lado">
        <small>Busca em andamento</small>
        <h3>{etapa === 'filtrando' ? 'Quase lá…' : 'Farejando clientes…'}</h3>
        <ol>
          {passos.map((p, i) => (
            <li key={p.k} className={i < atual ? 'ok' : i === atual ? 'agora' : ''}>
              <span className="hp-rb-ic">{i < atual ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : i === atual ? <i /> : null}</span>
              <div><b>{p.t}</b><em>{p.d}</em></div>
            </li>
          ))}
        </ol>
        {todoBrasil && (
          <div className="hp-rb-chips">
            {cidades.map((c, i) => <span key={c.name} className={i < feitas ? 'ok' : ''}>{c.name}</span>)}
          </div>
        )}
      </div>
      <style>{`
        .hp-rb{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);border-radius:20px;overflow:hidden;background:#14111d;border:1px solid rgba(255,255,255,.08);animation:fadeUp .4s ease both}
        .hp-rb-mapa{position:relative;min-height:340px;background:radial-gradient(ellipse 70% 70% at 50% 50%,rgba(232,121,160,.12),transparent 70%),#121019;overflow:hidden}
        .hp-rb-gl{position:absolute;inset:0;opacity:0;transition:opacity .8s}
        .hp-rb-gl.on{opacity:1}
        .hp-rb-radar{position:absolute;left:50%;top:50%;width:min(84%,300px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none}
        .hp-rb-aneis span{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(232,121,160,.35)}
        .hp-rb-aneis span:nth-child(2){inset:18%;border-color:rgba(232,121,160,.25)}
        .hp-rb-aneis span:nth-child(3){inset:36%;border-color:rgba(232,121,160,.2)}
        .hp-rb-varre{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(232,121,160,0) 0deg,rgba(232,121,160,0) 290deg,rgba(232,121,160,.08) 320deg,rgba(232,121,160,.42) 359deg,rgba(232,121,160,0) 360deg);animation:hpGira 2.8s linear infinite;will-change:transform}
        .hp-rb-centro{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(232,121,160,.5),0 0 18px #e879a0}
        .hp-rb-radar b{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#f08fb3;box-shadow:0 0 10px #e879a0;opacity:0;animation:hpBlip 4s ease-out infinite}
        @keyframes hpGira{to{transform:rotate(360deg)}}
        @keyframes hpBlip{0%{opacity:0;transform:scale(.3)}8%{opacity:1;transform:scale(1.3)}20%{transform:scale(1)}70%{opacity:.8}100%{opacity:0}}
        .hp-rb-tag{position:absolute;left:14px;top:14px;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:99px;background:rgba(18,16,25,.9);border:1px solid rgba(255,255,255,.1);font-size:.76rem;font-weight:700}
        .hp-rb-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 0 3px rgba(74,222,128,.18);animation:blink 1.6s ease-in-out infinite}
        .hp-rb-cid{width:12px;height:12px}
        .hp-rb-cid i{position:absolute;inset:2px;border-radius:50%;background:rgba(255,255,255,.35);transition:background .4s}
        .hp-rb-cid span{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(232,121,160,.6);animation:hpRbCid 1.8s ease-out infinite}
        .hp-rb-cid.feita i{background:#4ade80;box-shadow:0 0 10px #4ade80}
        .hp-rb-cid.feita span{border-color:rgba(74,222,128,.6);animation:none;opacity:0}
        @keyframes hpRbCid{from{transform:scale(1);opacity:1}to{transform:scale(3.4);opacity:0}}
        .hp-rb-lado{padding:26px 24px;display:flex;flex-direction:column;justify-content:center;border-left:1px solid rgba(255,255,255,.06)}
        .hp-rb-lado>small{font-size:.66rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#e879a0}
        .hp-rb-lado h3{font-size:1.35rem;font-weight:900;letter-spacing:-.03em;margin:6px 0 20px}
        .hp-rb-lado ol{list-style:none;display:flex;flex-direction:column;gap:16px;margin:0;padding:0}
        .hp-rb-lado li{display:flex;gap:12px;align-items:flex-start;opacity:.38;transition:opacity .3s}
        .hp-rb-lado li.ok,.hp-rb-lado li.agora{opacity:1}
        .hp-rb-ic{width:22px;height:22px;flex:none;border-radius:50%;border:1.5px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;color:#0f0f1a}
        .hp-rb-lado li.ok .hp-rb-ic{background:#4ade80;border-color:#4ade80}
        .hp-rb-lado li.agora .hp-rb-ic{border-color:#e879a0}
        .hp-rb-ic i{width:12px;height:12px;border-radius:50%;border:2px solid #e879a0;border-right-color:transparent;animation:hpGira .8s linear infinite}
        .hp-rb-lado li b{display:block;font-size:.88rem;font-weight:700}
        .hp-rb-lado li em{display:block;font-style:normal;font-size:.74rem;color:rgba(255,255,255,.42);margin-top:2px}
        .hp-rb-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:20px}
        .hp-rb-chips span{font-size:.7rem;font-weight:700;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.05);color:rgba(255,255,255,.45);border:1px solid rgba(255,255,255,.08);transition:all .3s}
        .hp-rb-chips span.ok{color:#4ade80;border-color:rgba(74,222,128,.35);background:rgba(74,222,128,.08)}
        @media (max-width:720px){
          .hp-rb{grid-template-columns:minmax(0,1fr)}
          .hp-rb-mapa{min-height:280px}
          .hp-rb-lado{border-left:none;border-top:1px solid rgba(255,255,255,.06);padding:22px 20px}
        }
      `}</style>
    </div>
  )
}
