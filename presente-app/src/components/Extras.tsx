import { useMemo, useState } from 'react'
import { calculaCeu } from '../lib/ceu'

function semente(txt: string) {
  let h = 2166136261
  for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 }
}

export function CeuReal({ data, rotulo, hora, local }: { data: string; rotulo: string; hora: string; local: { nome: string; lat: number; lon: number } }) {
  const c = useMemo(() => calculaCeu(data, hora, local.lat, local.lon), [data, hora, local.lat, local.lon])
  const lua = c.lua
  const k = 1 - 2 * lua.ilum
  const vb = useMemo(() => {
    const pts = [...c.linhas.flatMap(l => [[l.x1, l.y1], [l.x2, l.y2]]), ...c.estrelas.filter(e => e.mag < 1.6).map(e => [e.x, e.y]), ...(lua.visivel ? [[lua.x, lua.y]] : [])]
    if (!pts.length) return '8 4 84 92'
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const ceuAsp = 0.74
    let w = Math.max(x1 - x0, (y1 - y0) * ceuAsp) * 1.18 + 6
    w = Math.max(w, 34)
    const hCeu = w / ceuAsp
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
    return `${(cx - w / 2).toFixed(2)} ${(cy - hCeu / 2 - 2).toFixed(2)} ${w.toFixed(2)} ${(hCeu / 0.62).toFixed(2)}`
  }, [c, lua])
  const poeira = useMemo(() => {
    const r = semente(data + hora)
    return Array.from({ length: 160 }, () => ({ x: r() * 100, y: r() * 100, s: r() * 0.18 + 0.05 }))
  }, [data, hora])
  return (
    <div className="sl sl-ceureal">
      <svg viewBox={vb} preserveAspectRatio="xMidYMin slice" className="ceur-ceu" aria-hidden>
        <defs>
          <radialGradient id="ceurVia" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#2a2f78" stopOpacity=".5" /><stop offset="1" stopColor="#0a0d2a" stopOpacity="0" /></radialGradient>
          <filter id="ceurBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
          <filter id="ceurBlur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".9" /></filter>
          <radialGradient id="ceurBrilho"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".25" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <radialGradient id="ceurLua" cx="40%" cy="38%" r="70%"><stop offset="0" stopColor="#fffbe9" /><stop offset=".7" stopColor="#e9e1c3" /><stop offset="1" stopColor="#cfc4a2" /></radialGradient>
          <radialGradient id="ceurHalo"><stop offset="0" stopColor="#fff6d8" stopOpacity=".5" /><stop offset="1" stopColor="#fff6d8" stopOpacity="0" /></radialGradient>
          <linearGradient id="ceurLinha" x1="0" x2="1"><stop offset="0" stopColor="var(--acento)" stopOpacity=".25" /><stop offset=".5" stopColor="var(--acento)" stopOpacity=".85" /><stop offset="1" stopColor="var(--acento)" stopOpacity=".25" /></linearGradient>
        </defs>
        <rect x="-50" y="-50" width="200" height="200" fill="url(#ceurVia)" />
        <g className="ceur-via">
          {c.via.map((t, i) => {
            const d = t.map((p, j) => `${j ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ')
            const f = t.reduce((a, p) => a + p.forca, 0) / t.length
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="#5a5fc4" strokeOpacity={0.35 * f} strokeWidth="16" strokeLinecap="round" filter="url(#ceurBlur)" />
                <path d={d} fill="none" stroke="#c9b8ff" strokeOpacity={0.22 * f} strokeWidth="7" strokeLinecap="round" filter="url(#ceurBlur)" />
                <path d={d} fill="none" stroke="#fff3e0" strokeOpacity={0.18 * f} strokeWidth="2.2" strokeLinecap="round" filter="url(#ceurBlur2)" />
              </g>
            )
          })}
        </g>
        {poeira.map((p, i) => <circle key={'p' + i} cx={p.x} cy={p.y} r={p.s} fill="#fff" opacity=".45" className={i % 5 === 0 ? 'ceur-pisca' : undefined} style={i % 5 === 0 ? { animationDelay: `${(i % 17) * 0.3}s` } : undefined} />)}
        {c.linhas.map((l, i) => <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="var(--acento)" strokeOpacity=".7" strokeWidth=".18" strokeLinecap="round" className="ceur-linha" style={{ animationDelay: `${1.4 + i * 0.05}s` }} />)}
        {c.estrelas.map((e, i) => {
          const r = Math.max(0.22, 0.9 - e.mag * 0.22)
          return (
            <g key={e.nome} className="ceur-est" style={{ animationDelay: `${(i % 24) * 0.06}s`, ['--tw' as any]: `${2.5 + (i % 7) * 0.6}s` }}>
              {e.mag < 2.2 && <circle cx={e.x} cy={e.y} r={r * 5} fill={e.cor} opacity={e.mag < 1 ? 0.35 : 0.18} filter="url(#ceurBlur2)" />}
              {e.mag < 1.3 && (
                <g opacity=".85">
                  <path d={`M${e.x - r * 7} ${e.y}L${e.x + r * 7} ${e.y}M${e.x} ${e.y - r * 7}L${e.x} ${e.y + r * 7}`} stroke={e.cor} strokeWidth=".09" strokeLinecap="round" />
                  <path d={`M${e.x - r * 3} ${e.y - r * 3}L${e.x + r * 3} ${e.y + r * 3}M${e.x - r * 3} ${e.y + r * 3}L${e.x + r * 3} ${e.y - r * 3}`} stroke={e.cor} strokeWidth=".05" opacity=".6" strokeLinecap="round" />
                </g>
              )}
              <circle cx={e.x} cy={e.y} r={r} fill={e.cor} />
              <circle cx={e.x} cy={e.y} r={r * 0.45} fill="#fff" />
            </g>
          )
        })}
        {c.rotulos.map(r => <text key={r.nome} x={r.x} y={r.y} textAnchor="middle" fontSize="1.75" fill="rgba(255,236,236,.9)" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" className="ceur-rot">{r.nome}</text>)}
        {lua.visivel && (
          <g transform={`translate(${lua.x} ${lua.y})`} className="ceur-lua">
            <circle r="9" fill="url(#ceurHalo)" />
            <circle r="2.3" fill="#20243a" />
            <path d={`M0 -2.3 A2.3 2.3 0 0 ${lua.crescendo ? 1 : 0} 0 2.3 A${Math.abs(k) * 2.3} 2.3 0 0 ${(k > 0) === lua.crescendo ? 0 : 1} 0 -2.3Z`} fill="url(#ceurLua)" />
            <circle cx=".6" cy="-.5" r=".35" fill="#000" opacity=".08" /><circle cx="-.5" cy=".7" r=".5" fill="#000" opacity=".07" /><circle cx=".9" cy=".9" r=".25" fill="#000" opacity=".08" />
          </g>
        )}
      </svg>
      <i className="ceur-cadente" />
      <svg className="ceur-horizonte" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden>
        <path d="M0 60V38l18-4 10 3 14-9 12 6 20-12 16 10 9-3 18 7 22-14 14 8 12-2 20 9 16-11 24 12 18-5 14 6 22-16 16 10 12-3 18 8 16-6 10 4V60Z" fill="#04050d" />
      </svg>
      <div className="ceur-veu" />
      <div className="ceur-txt">
        <p className="sl-sobre">O céu daquela noite</p>
        <h2 className="ceur-titulo">{local.nome.split(',').slice(0, 2).join(' –')}</h2>
        <p className="sl-de">{rotulo} · {({ '21:00': 'à noite', '18:30': 'no fim da tarde', '01:00': 'de madrugada' } as Record<string, string>)[hora] || `às ${hora}`}{lua.visivel ? ` · ${lua.fase}` : ''}</p>
        <p className="ceur-frase">Foi exatamente esse o céu que estava em cima de vocês.</p>
      </div>
    </div>
  )
}

export function Ceu({ data, rotulo }: { data: string; rotulo: string }) {
  const { estrelas, coracao } = useMemo(() => {
    const r = semente(data || 'ceu')
    const estrelas = Array.from({ length: 140 }, () => ({ x: r() * 100, y: r() * 100, s: r() * 1.6 + 0.3, d: r() * 4 }))
    const coracao = Array.from({ length: 14 }, (_, i) => {
      const t = (i / 14) * Math.PI * 2
      const x = 16 * Math.pow(Math.sin(t), 3)
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
      return { x: 50 + x * 2.2 + (r() - 0.5) * 2.5, y: 48 + y * 2.2 + (r() - 0.5) * 2.5 }
    })
    return { estrelas, coracao }
  }, [data])
  const caminho = coracao.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ') + ' Z'
  return (
    <div className="sl sl-ceu">
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="ceu-svg" aria-hidden>
        {estrelas.map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={e.s * 0.18} fill="#fff" style={{ animationDelay: `${e.d}s` }} className="ceu-est" />)}
      </svg>
      <svg viewBox="0 0 100 100" className="ceu-coracao" aria-hidden>
        <path d={caminho} fill="none" stroke="var(--acento)" strokeWidth=".5" strokeDasharray="300" className="ceu-linha" />
        {coracao.map((p, i) => <circle key={'c' + i} cx={p.x} cy={p.y} r="1.3" fill="#fff" className="ceu-no" style={{ animationDelay: `${0.4 + i * 0.12}s` }} />)}
      </svg>
      <div className="ceu-txt">
        <p className="sl-sobre">O céu de vocês</p>
        <h2 className="sl-data">{rotulo}</h2>
        <p className="sl-de">Entre todas as estrelas, a gente se encontrou.</p>
      </div>
    </div>
  )
}

export function Numeros({ desde }: { desde: string }) {
  const ini = new Date(desde + 'T00:00:00')
  const dias = Math.max(0, Math.floor((Date.now() - ini.getTime()) / 864e5))
  const itens: [string, string][] = [
    [dias.toLocaleString('pt-BR'), 'dias juntos'],
    [Math.floor(dias / 7).toLocaleString('pt-BR'), 'fins de semana'],
    [Math.floor(dias / 29.53).toLocaleString('pt-BR'), 'luas cheias'],
    [(dias * 24).toLocaleString('pt-BR'), 'horas de história'],
  ]
  return (
    <div className="sl sl-num">
      <p className="sl-sobre">A nossa história em números</p>
      <div className="num-lista">
        {itens.map(([v, r], i) => (
          <div key={r} style={{ animationDelay: `${0.4 + i * 0.5}s` }}><b>{v}</b><span>{r}</span></div>
        ))}
      </div>
      <p className="sl-de num-fim">E eu faria tudo de novo.</p>
    </div>
  )
}

export function Motivos({ itens, frase }: { itens: string[]; frase: string }) {
  return (
    <div className="sl sl-motivos">
      <p className="sl-sobre">{itens.length} motivo{itens.length > 1 ? 's' : ''} {frase}</p>
      <ol>
        {itens.map((m, i) => <li key={i} style={{ animationDelay: `${0.5 + i * 1.1}s` }}><em>{i + 1}</em><span>{m}</span></li>)}
      </ol>
    </div>
  )
}

export function Vales({ itens, de }: { itens: string[]; de: string }) {
  const [usados, setUsados] = useState<number[]>([])
  return (
    <div className="sl sl-vales">
      <p className="sl-sobre">Vales-presente · toque pra resgatar</p>
      <div className="vales-lista">
        {itens.map((v, i) => {
          const ok = usados.includes(i)
          return (
            <button key={i} className={'vale' + (ok ? ' ok' : '')} style={{ animationDelay: `${0.3 + i * 0.2}s` }} onClick={() => setUsados(u => (u.includes(i) ? u : [...u, i]))}>
              <small>Vale</small>
              <b>{v}</b>
              <span>assinado: {de}</span>
              {ok && <i className="carimbo">Resgatado</i>}
            </button>
          )
        })}
      </div>
      <p className="sl-de vale-dica">Mostra a tela pra {de} na hora de cobrar 😉</p>
    </div>
  )
}

export function Roleta({ opcoes }: { opcoes: string[] }) {
  const [giro, setGiro] = useState(0)
  const [resultado, setResultado] = useState<number | null>(null)
  const [girando, setGirando] = useState(false)
  const n = opcoes.length
  const fatia = 360 / n
  function girar() {
    if (girando) return
    const alvo = Math.floor(Math.random() * n)
    const volta = 360 * 5 + (360 - (alvo * fatia + fatia / 2))
    const base = giro - (giro % 360)
    setResultado(null)
    setGirando(true)
    setGiro(base + volta)
    setTimeout(() => { setResultado(alvo); setGirando(false) }, 4200)
  }
  const cores = ['var(--acento)', 'rgba(255,255,255,.14)']
  return (
    <div className="sl sl-roleta">
      <p className="sl-sobre">Pra onde a gente vai da próxima vez?</p>
      <div className="roleta">
        <i className="roleta-seta" />
        <svg viewBox="-50 -50 100 100" style={{ transform: `rotate(${giro}deg)` }} className="roleta-disco">
          {opcoes.map((o, i) => {
            const a0 = (i * fatia - 90) * Math.PI / 180, a1 = ((i + 1) * fatia - 90) * Math.PI / 180
            const meio = ((i + 0.5) * fatia - 90)
            return (
              <g key={i}>
                <path d={`M0 0 L${48 * Math.cos(a0)} ${48 * Math.sin(a0)} A48 48 0 ${fatia > 180 ? 1 : 0} 1 ${48 * Math.cos(a1)} ${48 * Math.sin(a1)} Z`} fill={cores[i % 2]} stroke="rgba(0,0,0,.25)" strokeWidth=".4" />
                <text transform={`rotate(${meio}) translate(27 0)`} textAnchor="middle" dominantBaseline="middle" fontSize={n > 6 ? 4 : 5} fontWeight="700" fill="#fff" fontFamily="Inter">{o.slice(0, 14)}</text>
              </g>
            )
          })}
          <circle r="7" fill="var(--fundo)" stroke="var(--tinta)" strokeWidth="1" />
        </svg>
      </div>
      <div className="roleta-res">{resultado !== null ? <>Deu <b>{opcoes[resultado]}</b>! Combinado? 💌</> : ' '}</div>
      <button className="sl-acao" onClick={girar} disabled={girando}>{girando ? 'Girando…' : resultado !== null ? 'Girar de novo' : 'Girar a roleta'}</button>
    </div>
  )
}

export function Quiz({ q, para }: { q: { pergunta: string; opcoes: string[]; certa: number }; para: string }) {
  const [escolha, setEscolha] = useState<number | null>(null)
  return (
    <div className="sl sl-quiz">
      <p className="sl-sobre">Quanto você me conhece, {para}?</p>
      <h2 className="quiz-p">{q.pergunta}</h2>
      <div className="quiz-ops">
        {q.opcoes.map((o, i) => {
          const est = escolha === null ? '' : i === q.certa ? ' certa' : i === escolha ? ' errada' : ' apagada'
          return <button key={i} className={'quiz-op' + est} onClick={() => escolha === null && setEscolha(i)}>{o}</button>
        })}
      </div>
      <div className="quiz-res">{escolha === null ? ' ' : escolha === q.certa ? 'Acertou! Sabia que você me conhecia. 🥹' : 'Errou! Mas eu te perdoo. 😂'}</div>
    </div>
  )
}
