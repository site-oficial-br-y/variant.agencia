import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Presente } from '../lib/tipos'
import { TEMAS } from '../lib/tipos'
import { carregarYT } from '../lib/youtube'
import { Ceu, CeuReal, Numeros, Motivos, Vales, Roleta, Quiz } from './Extras'

type Slide =
  | { tipo: 'abertura'; dur: number }
  | { tipo: 'contador'; dur: number }
  | { tipo: 'foto'; dur: number; i: number }
  | { tipo: 'musica'; dur: number }
  | { tipo: 'mensagem'; dur: number }
  | { tipo: 'ceu'; dur: number }
  | { tipo: 'numeros'; dur: number }
  | { tipo: 'motivos'; dur: number }
  | { tipo: 'vales'; dur: number }
  | { tipo: 'roleta'; dur: number }
  | { tipo: 'quiz'; dur: number }
  | { tipo: 'linha'; dur: number }
  | { tipo: 'fim'; dur: number }

function tempoDesde(iso: string, agora: Date) {
  const ini = new Date(iso + 'T00:00:00')
  if (isNaN(ini.getTime()) || ini > agora) return null
  let anos = agora.getFullYear() - ini.getFullYear()
  let meses = agora.getMonth() - ini.getMonth()
  let dias = agora.getDate() - ini.getDate()
  if (dias < 0) { meses--; dias += new Date(agora.getFullYear(), agora.getMonth(), 0).getDate() }
  if (meses < 0) { anos--; meses += 12 }
  return { anos, meses, dias, horas: agora.getHours(), min: agora.getMinutes(), seg: agora.getSeconds() }
}

function mesAno(ym: string) {
  const [a, m] = ym.split('-').map(Number)
  return new Date(a, (m || 1) - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' ')
}

function dataLonga(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function Story({ presente, previa = false, autoAbrir = false, aoFim }: { presente: Presente; previa?: boolean; autoAbrir?: boolean; som?: boolean; aoFim?: () => void }) {
  const tema = TEMAS[presente.ocasiao]
  const [aberto, setAberto] = useState(false)
  useEffect(() => { if (!autoAbrir) return; const t = setTimeout(() => setAberto(true), 2200); return () => clearTimeout(t) }, [autoAbrir])
  const [idx, setIdx] = useState(0)
  const [prog, setProg] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [mudo, setMudo] = useState(false)
  const [agora, setAgora] = useState(() => new Date())
  const player = useRef<any>(null)
  const querTocar = useRef(false)
  const caixaYT = useRef<HTMLDivElement>(null)

  const palavras = presente.mensagem.trim().split(/\s+/).filter(Boolean)
  const slides = useMemo<Slide[]>(() => {
    const temData = !!presente.desde && !!tempoDesde(presente.desde, new Date())
    const s: Slide[] = [{ tipo: 'abertura', dur: 5200 }]
    if (temData && presente.ceu) s.push({ tipo: 'ceu', dur: presente.ceuLocal ? 9000 : 7000 })
    if (temData) s.push({ tipo: 'contador', dur: 6500 })
    if (temData && presente.numeros) s.push({ tipo: 'numeros', dur: 6500 })
    const fotos = presente.fotos.map((_, i) => ({ tipo: 'foto' as const, dur: 5200, i }))
    const meio = Math.ceil(fotos.length / 2)
    s.push(...fotos.slice(0, meio))
    if (presente.musica) s.push({ tipo: 'musica', dur: 6500 })
    s.push(...fotos.slice(meio))
    const datadas = presente.fotos.filter(f => f.data).length
    if (datadas >= 2) s.push({ tipo: 'linha', dur: 3000 + datadas * 900 })
    if (presente.motivos?.length) s.push({ tipo: 'motivos', dur: 2500 + presente.motivos.length * 1500 })
    if (presente.quiz) s.push({ tipo: 'quiz', dur: 0 })
    if (palavras.length) s.push({ tipo: 'mensagem', dur: Math.max(6500, palavras.length * 280 + 3000) })
    if (presente.vales?.length) s.push({ tipo: 'vales', dur: 0 })
    if ((presente.roleta?.length || 0) >= 2) s.push({ tipo: 'roleta', dur: 0 })
    s.push({ tipo: 'fim', dur: 0 })
    return s
  }, [presente, palavras.length])

  const audio = useRef<HTMLAudioElement | null>(null)
  const semSom = false
  useEffect(() => {
    if (!presente.musica || presente.musica.videoId || !presente.musica.preview || semSom) return
    const a = new Audio(presente.musica.preview)
    a.loop = true
    audio.current = a
    return () => { a.pause(); audio.current = null }
  }, [presente.musica, semSom, previa])

  useEffect(() => {
    if (!presente.musica?.videoId || semSom) return
    let vivo = true
    carregarYT().then(YT => {
      if (!vivo || !caixaYT.current) return
      player.current = new YT.Player(caixaYT.current, {
        videoId: presente.musica!.videoId,
        playerVars: { playsinline: 1, controls: 0, rel: 0, loop: 1, playlist: presente.musica!.videoId },
        events: { onReady: (e: any) => { if (querTocar.current) e.target.playVideo() } },
      })
    })
    return () => { vivo = false; try { player.current?.destroy() } catch { /* */ } }
  }, [presente.musica, semSom, previa])

  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const atual = slides[Math.min(idx, slides.length - 1)]

  useEffect(() => {
    if (!aberto || pausado || atual.tipo === 'fim' || atual.dur === 0) return
    let raf = 0
    const ini = performance.now() - prog * atual.dur
    const passo = (t: number) => {
      const p = (t - ini) / atual.dur
      if (p >= 1) { setProg(0); setIdx(i => Math.min(i + 1, slides.length - 1)); return }
      setProg(p)
      raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, pausado, idx, atual])

  useEffect(() => { if (atual.tipo === 'fim') aoFim?.() }, [atual.tipo, aoFim])

  const vai = useCallback((d: number) => { setProg(0); setIdx(i => Math.max(0, Math.min(slides.length - 1, i + d))) }, [slides.length])

  function abrir() {
    querTocar.current = true
    setAberto(true)
    try { player.current?.playVideo?.() } catch { /* */ }
    audio.current?.play().catch(() => {})
  }
  function alternaSom() {
    if (audio.current) { if (mudo) audio.current.play().catch(() => {}); else audio.current.pause(); setMudo(!mudo); return }
    const p = player.current
    if (!p) return
    if (mudo) { p.unMute?.(); p.playVideo?.() } else p.mute?.()
    setMudo(!mudo)
  }
  function rebobinar() { setIdx(0); setProg(0); try { player.current?.seekTo?.(0, true); player.current?.playVideo?.() } catch { /* */ } if (audio.current) { audio.current.currentTime = 0; audio.current.play().catch(() => {}) } }

  const t = tempoDesde(presente.desde, agora)
  const capaUrl = presente.fotos[presente.capa ?? 0]?.url || presente.fotos[0]?.url
  const totalSeg = Math.round(slides.reduce((a, x) => a + (x.dur || 12000), 0) / 1000)
  const duracaoTxt = `${Math.floor(totalSeg / 60)}:${String(totalSeg % 60).padStart(2, '0')}`
  const vars = { ['--fundo' as any]: tema.fundo, ['--fundo2' as any]: tema.fundo2, ['--tinta' as any]: tema.tinta, ['--acento' as any]: tema.acento }

  return (
    <div className="st" style={vars}>
      <div ref={caixaYT} className="st-yt" />
      {!aberto && (
        <div className="pl">
          <div className="pl-topo"><span>⌄</span><div><small>Tocando agora</small><b>Pra {presente.para || '…'}</b></div><span>⋯</span></div>
          <div className="pl-capa">
            {capaUrl ? <img src={capaUrl} alt="" /> : <div className="pl-capa-vazia"><Fita /></div>}
          </div>
          <div className="pl-info">
            <div><b>{presente.musica?.titulo || `Retrospectiva de ${presente.para || '…'}`}</b><span>{presente.musica?.artista || `com amor, ${presente.de || '…'}`}</span></div>
            <i className="pl-check">✓</i>
          </div>
          <div className="pl-barra"><i /></div>
          <div className="pl-tempo"><span>0:00</span><span>-{duracaoTxt}</span></div>
          <div className="pl-ctrl">
            <svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
            <svg viewBox="0 0 24 24" className="cheio"><path d="M6 5h2v14H6zM20 5v14L9 12z" /></svg>
            <button className="pl-play" onClick={abrir} aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></button>
            <svg viewBox="0 0 24 24" className="cheio"><path d="M16 5h2v14h-2zM4 5v14l11-7z" /></svg>
            <svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3" /></svg>
          </div>
          <p className="pl-dica">Aperta o play ▶</p>
        </div>
      )}
      {aberto && (
        <>
          <div className="st-barras">
            {slides.slice(0, -1).map((_, i) => (
              <i key={i}><b style={{ transform: `scaleX(${i < idx ? 1 : i === idx ? (slides[i].dur === 0 ? 1 : prog) : 0})` }} /></i>
            ))}
          </div>
          {presente.musica && (
            <button className="st-mini" onClick={alternaSom} aria-label={mudo ? 'Ligar som' : 'Desligar som'}>
              <span className={'st-eq' + (mudo ? ' parado' : '')}><i /><i /><i /></span>
              <b>{presente.musica.titulo}</b><em>· {presente.musica.artista}</em>
            </button>
          )}
          {atual.tipo !== 'foto' && atual.tipo !== 'ceu' && <Fundo key={'f' + idx} variante={idx} ocasiao={presente.ocasiao} />}
          <div className="st-palco" key={idx}>
            {atual.tipo === 'abertura' && (
              <div className="sl sl-abertura">
                {presente.fotos[0]?.url && <div className="sl-ab-foto" style={{ backgroundImage: `url(${presente.fotos[0].url})` }} />}
                {presente.fotos[0]?.url && <div className="sl-ab-veu" />}
                <p className="sl-sobre">{tema.abertura}</p>
                <h1 className="sl-nome">{presente.para}</h1>
                <p className="sl-de">com amor, {presente.de}</p>
              </div>
            )}
            {atual.tipo === 'contador' && t && (
              <div className="sl sl-contador">
                <p className="sl-sobre">Tudo começou em</p>
                <h2 className="sl-data">{dataLonga(presente.desde)}</h2>
                <p className="sl-rotulo">{tema.contador}</p>
                <div className="sl-grade">
                  {([['anos', t.anos], ['meses', t.meses], ['dias', t.dias], ['horas', t.horas], ['min', t.min], ['seg', t.seg]] as const).map(([r, v], i) => (
                    <div key={r} style={{ animationDelay: `${0.5 + i * 0.08}s` }}><b>{v}</b><span>{r}</span></div>
                  ))}
                </div>
              </div>
            )}
            {atual.tipo === 'foto' && (() => {
              const f = presente.fotos[atual.i]
              return (
                <div className="sl sl-foto">
                  <div className="sl-foto-img" style={{ backgroundImage: `url(${f.url})`, animationName: atual.i % 2 ? 'kbA' : 'kbB' }} />
                  <div className="sl-foto-veu" />
                  <div className="sl-foto-txt">
                    <span>{f.data ? mesAno(f.data) : `Capítulo ${String(atual.i + 1).padStart(2, '0')}`}</span>
                    {f.legenda && <p>{f.legenda}</p>}
                  </div>
                </div>
              )
            })()}
            {atual.tipo === 'musica' && presente.musica && (
              <div className="sl sl-musica">
                <p className="sl-sobre">A trilha sonora da nossa história</p>
                <div className="sl-fita"><Fita girando titulo={presente.musica.titulo} artista={presente.musica.artista} /></div>
                <h2 className="sl-musica-t">{presente.musica.titulo}</h2>
                <p className="sl-de">{presente.musica.artista}</p>
              </div>
            )}
            {atual.tipo === 'mensagem' && (
              <div className="sl sl-msg">
                <p className="sl-sobre">Uma coisa que eu queria te dizer</p>
                <p className="sl-msg-txt">
                  {palavras.map((p, i) => <span key={i} style={{ animationDelay: `${0.4 + i * 0.11}s` }}>{p} </span>)}
                </p>
              </div>
            )}
            {atual.tipo === 'linha' && (() => {
              const todas = presente.fotos.filter(f => f.data).sort((a, b) => a.data!.localeCompare(b.data!))
              const itens = todas.length > 6 ? [...todas.slice(0, 5), todas[todas.length - 1]] : todas
              return (
                <div className="sl sl-linha">
                  <p className="sl-sobre">A nossa linha do tempo</p>
                  <ol className="linha-lista">
                    {itens.map((f, i) => (
                      <li key={i} style={{ animationDelay: `${0.4 + i * 0.75}s` }}>
                        <i style={{ backgroundImage: `url(${f.url})` }} />
                        <div><b>{mesAno(f.data!)}</b>{f.legenda && <span>{f.legenda}</span>}</div>
                      </li>
                    ))}
                    <li className="linha-hoje" style={{ animationDelay: `${0.4 + itens.length * 0.75}s` }}><i /><div><b>Hoje</b><span>e a história continua…</span></div></li>
                  </ol>
                </div>
              )
            })()}
            {atual.tipo === 'ceu' && (presente.ceuLocal ? <CeuReal data={presente.desde} rotulo={dataLonga(presente.desde)} hora={presente.ceuHora || '21:00'} local={presente.ceuLocal} /> : <Ceu data={presente.desde} rotulo={dataLonga(presente.desde)} />)}
            {atual.tipo === 'numeros' && <Numeros desde={presente.desde} />}
            {atual.tipo === 'motivos' && presente.motivos && <Motivos itens={presente.motivos} frase={tema.motivos} />}
            {atual.tipo === 'vales' && presente.vales && <Vales itens={presente.vales} de={presente.de} />}
            {atual.tipo === 'roleta' && presente.roleta && <Roleta opcoes={presente.roleta} />}
            {atual.tipo === 'quiz' && presente.quiz && <Quiz q={presente.quiz} para={presente.para} />}
            {atual.tipo === 'fim' && (
              <div className="sl sl-fim">
                <h2 className="sl-nome menor">{tema.fim.replace('{nome}', presente.para)}</h2>
                <p className="sl-de">— {presente.de}</p>
                <button className="sl-rebobinar" onClick={rebobinar}>↺ Ver de novo</button>
                {!previa && <a className="sl-marca" href="/">Feito com <b>For You</b> · Crie o seu ↗</a>}
              </div>
            )}
          </div>
          {atual.dur === 0 && atual.tipo !== 'fim' && (
            <div className="st-manual">
              <button className="st-voltar" onClick={() => vai(-1)} aria-label="Voltar">‹</button>
              <button className="st-continuar" onClick={() => vai(1)}>Continuar →</button>
            </div>
          )}
          {atual.tipo !== 'fim' && atual.dur > 0 && (
            <div className="st-toques">
              <button aria-label="Anterior" onClick={() => vai(-1)} />
              <button aria-label="Pausar" onPointerDown={() => setPausado(true)} onPointerUp={() => setPausado(false)} onPointerLeave={() => setPausado(false)} />
              <button aria-label="Próximo" onClick={() => vai(1)} />
            </div>
          )}
        </>
      )}
    </div>
  )
}

type Particula = 'coracao' | 'neve' | 'confete' | 'petala' | 'estrela' | 'balao'
const MOTIVO: Record<Presente['ocasiao'], Particula[]> = {
  namoro: ['coracao', 'estrela'],
  natal: ['neve', 'estrela'],
  amizade: ['confete', 'estrela'],
  mae: ['petala', 'coracao'],
  pai: ['estrela', 'confete'],
  aniversario: ['balao', 'confete'],
}
const BASES = ['bolhas', 'ondas', 'aneis', 'listras'] as const
const CORES_CONFETE = ['var(--acento)', '#ffd65a', '#7fd0ff', '#ff8fb1', '#b8e07a', '#ffffff']

function formaSvg(t: Particula, cor: string) {
  if (t === 'coracao') return <svg viewBox="0 0 24 22"><path d="M12 21.5S1 14.6 1 7.4A5.9 5.9 0 0112 4.1a5.9 5.9 0 0111 3.3c0 7.2-11 14.1-11 14.1z" fill={cor} /></svg>
  if (t === 'neve') return <svg viewBox="0 0 24 24"><g stroke={cor} strokeWidth="2" strokeLinecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" /></g></svg>
  if (t === 'petala') return <svg viewBox="0 0 20 30"><path d="M10 0C17 8 18 20 10 30 2 20 3 8 10 0z" fill={cor} /></svg>
  if (t === 'estrela') return <svg viewBox="0 0 24 24"><path d="M12 1l2.6 7.9H23l-6.8 4.9 2.6 8L12 16.9 5.2 21.8l2.6-8L1 8.9h8.4z" fill={cor} /></svg>
  if (t === 'balao') return <svg viewBox="0 0 30 44"><ellipse cx="15" cy="15" rx="13" ry="15" fill={cor} /><path d="M15 30l-2 3h4z" fill={cor} /><path d="M15 33c-3 4 3 6 0 11" stroke="rgba(255,255,255,.5)" fill="none" /></svg>
  return <svg viewBox="0 0 10 16"><rect width="10" height="16" rx="2" fill={cor} /></svg>
}

function Fundo({ variante, ocasiao }: { variante: number; ocasiao: Presente['ocasiao'] }) {
  const base = BASES[variante % BASES.length]
  const tipo = MOTIVO[ocasiao][variante % 2]
  const sobe = tipo === 'balao' || (tipo === 'coracao' && ocasiao === 'namoro')
  const parts = useMemo(() => Array.from({ length: tipo === 'neve' ? 26 : 16 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * 9301 + n * 49297 + variante * 233) * 233280; return x - Math.floor(x) }
    return { x: r(1) * 100, tam: tipo === 'balao' ? 28 + r(2) * 26 : tipo === 'neve' ? 8 + r(2) * 12 : 10 + r(2) * 16, dur: 7 + r(3) * 7, atraso: -r(4) * 14, gira: (r(5) - 0.5) * 720, balanco: (r(6) - 0.5) * 60, cor: tipo === 'confete' || tipo === 'balao' ? CORES_CONFETE[Math.floor(r(7) * CORES_CONFETE.length)] : tipo === 'neve' ? '#ffffff' : tipo === 'estrela' ? (r(7) > 0.5 ? 'var(--acento)' : '#ffffff') : 'var(--acento)', opa: tipo === 'neve' ? 0.5 + r(8) * 0.5 : 0.35 + r(8) * 0.4 }
  }), [tipo, variante])
  return (
    <div className={'fd fd-' + base} aria-hidden>
      {base === 'bolhas' && <><i /><i /><i /></>}
      {base === 'listras' && <i />}
      {base === 'aneis' && <><i /><i /></>}
      {base === 'ondas' && (
        <svg viewBox="0 0 400 800" preserveAspectRatio="none">
          {[0, 1, 2].map(k => (
            <path key={k} className={'onda o' + k} d={`M0 ${560 + k * 70} C 100 ${510 + k * 70}, 200 ${630 + k * 70}, 400 ${560 + k * 70} L400 800 L0 800Z`} />
          ))}
        </svg>
      )}
      <div className={'fd-parts' + (sobe ? ' sobe' : '') + (tipo === 'estrela' ? ' brilha' : '')}>
        {parts.map((p, i) => (
          <span key={i} style={{ left: `${p.x}%`, width: p.tam, height: p.tam * (tipo === 'balao' ? 1.45 : tipo === 'petala' ? 1.5 : tipo === 'confete' ? 1.6 : 1), animationDuration: `${p.dur}s`, animationDelay: `${p.atraso}s`, opacity: p.opa, ['--gira' as any]: `${p.gira}deg`, ['--bal' as any]: `${p.balanco}px` }}>
            {formaSvg(tipo, p.cor)}
          </span>
        ))}
      </div>
      <div className="fd-leitura" />
    </div>
  )
}

export function Fita({ girando, titulo, artista }: { girando?: boolean; titulo?: string; artista?: string }) {
  return (
    <svg viewBox="0 0 300 190" className={'fita' + (girando ? ' gira' : '')} aria-hidden>
      <rect x="4" y="4" width="292" height="182" rx="16" fill="var(--tinta)" opacity=".96" />
      <rect x="22" y="20" width="256" height="104" rx="8" fill="var(--acento)" />
      <rect x="22" y="20" width="256" height="26" rx="8" fill="rgba(0,0,0,.12)" />
      {titulo && <text x="34" y="38" fontSize="13" fontWeight="700" fill="rgba(0,0,0,.65)" fontFamily="Inter">{(titulo + (artista ? ' — ' + artista : '')).slice(0, 34)}</text>}
      <rect x="70" y="58" width="160" height="52" rx="26" fill="rgba(0,0,0,.78)" />
      <g className="rolo" style={{ transformOrigin: '100px 84px' }}>
        <circle cx="100" cy="84" r="20" fill="var(--tinta)" />
        {[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="98" y="66" width="4" height="9" rx="2" fill="rgba(0,0,0,.6)" transform={`rotate(${a} 100 84)`} />)}
      </g>
      <g className="rolo" style={{ transformOrigin: '200px 84px' }}>
        <circle cx="200" cy="84" r="20" fill="var(--tinta)" />
        {[0, 60, 120, 180, 240, 300].map(a => <rect key={a} x="198" y="66" width="4" height="9" rx="2" fill="rgba(0,0,0,.6)" transform={`rotate(${a} 200 84)`} />)}
      </g>
      <path d="M60 186 L78 140 H222 L240 186" fill="rgba(0,0,0,.12)" />
      {[110, 150, 190].map(x => <circle key={x} cx={x} cy="166" r="5" fill="rgba(0,0,0,.25)" />)}
    </svg>
  )
}
