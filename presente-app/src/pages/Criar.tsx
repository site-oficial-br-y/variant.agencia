import { useEffect, useMemo, useRef, useState } from 'react'
import { Story, Fita } from '../components/Story'
import { TEMAS, PRECO } from '../lib/tipos'
import type { Musica, Ocasiao, Presente } from '../lib/tipos'
import { comprimir } from '../lib/imagem'
import { idDoLink } from '../lib/youtube'
import { navega } from '../App'
import { IconeOcasiao } from '../components/Icones'

interface FotoLocal { id: string; url: string; key?: string; estado: 'enviando' | 'ok' | 'erro'; legenda: string; data?: string; blob?: Blob }

const RASCUNHO = 'retrospectiva-rascunho'
const MAX_FOTOS = 10

export function Criar() {
  const salvo = useMemo(() => { try { return JSON.parse(localStorage.getItem(RASCUNHO) || '{}') } catch { return {} } }, [])
  const ocInicial = (new URLSearchParams(location.search).get('ocasiao') as Ocasiao) || salvo.ocasiao || 'namoro'
  const [ocasiao, setOcasiao] = useState<Ocasiao>(TEMAS[ocInicial] ? ocInicial : 'namoro')
  const [para, setPara] = useState<string>(salvo.para || '')
  const [de, setDe] = useState<string>(salvo.de || '')
  const [desde, setDesde] = useState<string>(salvo.desde || '')
  const [mensagem, setMensagem] = useState<string>(salvo.mensagem || '')
  const [musica, setMusica] = useState<Musica | null>(salvo.musica || null)
  const [email, setEmail] = useState<string>(salvo.email || '')
  const [ceu, setCeu] = useState<boolean>(salvo.ceu ?? (ocInicial === 'namoro'))
  const [capa, setCapa] = useState<number>(0)
  const [ceuLocal, setCeuLocal] = useState<{ nome: string; lat: number; lon: number } | null>(salvo.ceuLocal || null)
  const [ceuHora, setCeuHora] = useState<string>(salvo.ceuHora || '21:00')
  const [numeros, setNumeros] = useState<boolean>(salvo.numeros ?? true)
  const [motivos, setMotivos] = useState<string[]>(salvo.motivos || [])
  const [vales, setVales] = useState<string[]>(salvo.vales || [])
  const [roleta, setRoleta] = useState<string[]>(salvo.roleta || [])
  const [quiz, setQuiz] = useState<{ pergunta: string; opcoes: string[]; certa: number }>(salvo.quiz || { pergunta: '', opcoes: ['', '', ''], certa: 0 })
  const [aba, setAba] = useState<'motivos' | 'vales' | 'roleta' | 'quiz'>('motivos')
  const [fotos, setFotos] = useState<FotoLocal[]>([])
  const [previaAberta, setPreviaAberta] = useState(false)
  const [aberturas, setAberturas] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const tema = TEMAS[ocasiao]

  useEffect(() => {
    try { localStorage.setItem(RASCUNHO, JSON.stringify({ ocasiao, para, de, desde, mensagem, musica, email, ceu, numeros, motivos, vales, roleta, quiz, ceuLocal, ceuHora })) } catch { /* */ }
  }, [ocasiao, para, de, desde, mensagem, musica, email, ceu, numeros, motivos, vales, roleta, quiz, ceuLocal, ceuHora])

  async function enviaFoto(f: FotoLocal) {
    setFotos(l => l.map(x => x.id === f.id ? { ...x, estado: 'enviando' } : x))
    try {
      const r = await fetch('/api/upload', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: f.blob })
      const d = await r.json()
      if (!r.ok) throw new Error(d.erro)
      setFotos(l => l.map(x => x.id === f.id ? { ...x, key: d.key, estado: 'ok' } : x))
    } catch {
      setFotos(l => l.map(x => x.id === f.id ? { ...x, estado: 'erro' } : x))
    }
  }

  async function adicionaFotos(lista: FileList | null) {
    if (!lista) return
    const livres = MAX_FOTOS - fotos.length
    for (const arq of Array.from(lista).slice(0, livres)) {
      if (!arq.type.startsWith('image/')) continue
      try {
        const blob = await comprimir(arq)
        const f: FotoLocal = { id: crypto.randomUUID(), url: URL.createObjectURL(blob), estado: 'enviando', legenda: '', blob }
        setFotos(l => [...l, f])
        enviaFoto(f)
      } catch { setErro('Uma das fotos não abriu. Tente outra.') }
    }
  }

  const move = (i: number, d: number) => setFotos(l => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n })

  const presente: Presente = {
    ocasiao, para: para || 'Seu amor', de: de || 'Você', desde, mensagem, musica,
    fotos: fotos.map(f => ({ key: f.key || '', legenda: f.legenda, url: f.url, data: f.data || '' })),
    ceu, numeros, ceuLocal, ceuHora, capa: Math.min(capa, Math.max(0, fotos.length - 1)),
    motivos: motivos.map(x => x.trim()).filter(Boolean),
    vales: vales.map(x => x.trim()).filter(Boolean),
    roleta: roleta.map(x => x.trim()).filter(Boolean),
    quiz: quiz.pergunta.trim() && quiz.opcoes.filter(o => o.trim()).length >= 2 && quiz.opcoes[quiz.certa]?.trim() ? { pergunta: quiz.pergunta.trim(), opcoes: quiz.opcoes.map(o => o.trim()).filter(Boolean), certa: quiz.opcoes.slice(0, quiz.certa).filter(o => o.trim()).length } : null,
  }

  const pronto = para.trim() && de.trim() && fotos.length > 0 && fotos.every(f => f.estado === 'ok')
  const falta = !para.trim() ? 'o nome de quem vai receber' : !de.trim() ? 'o seu nome' : !fotos.length ? 'pelo menos uma foto' : fotos.some(f => f.estado === 'enviando') ? '' : fotos.some(f => f.estado === 'erro') ? 'reenviar as fotos com erro' : ''

  async function pagar() {
    setErro('')
    if (!pronto) { setErro(falta ? `Falta ${falta}.` : 'Espere as fotos terminarem de subir.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErro('Coloque um e-mail válido pra receber o link.'); return }
    setEnviando(true)
    try {
      const r = await fetch('/api/pedido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, presente: { ...presente, para: para.trim(), de: de.trim(), fotos: fotos.map(f => ({ key: f.key, legenda: f.legenda, data: f.data || '' })) } }) })
      const d = await r.json()
      if (!r.ok) throw new Error(d.erro || 'Não deu pra criar o pedido.')
      try {
        sessionStorage.setItem('pedido-' + d.id, JSON.stringify(d))
        const meus = JSON.parse(localStorage.getItem('foryou-meus') || '[]')
        localStorage.setItem('foryou-meus', JSON.stringify([{ id: d.id, chave: d.chave, para: para.trim(), em: new Date().toISOString() }, ...meus.filter((m: any) => m.id !== d.id)].slice(0, 30)))
      } catch { /* */ }
      try { (window as any).gtag?.('event', 'begin_checkout', { value: 9.9, currency: 'BRL' }) } catch { /* */ }
      if (d.checkout) { setTimeout(() => { location.href = d.checkout }, 250); return }
      navega('/pedido/' + d.id)
    } catch (e: any) {
      setErro(e.message || 'Sem conexão. Tente de novo.')
      setEnviando(false)
    }
  }

  return (
    <div className="cr" style={{ ['--acento' as any]: tema.acento, ['--fundo' as any]: tema.fundo }}>
      <header className="cr-topo"><a href="/" className="logo"><img src="/logo.png" alt="For You" /></a><span>Monte o presente · a prévia atualiza na hora</span></header>
      <div className="cr-grade">
        <main className="cr-form">
          <Secao n="1" t="Qual a ocasião?">
            <div className="cr-ocasioes">
              {(Object.keys(TEMAS) as Ocasiao[]).map(k => (
                <button key={k} className={'cr-oc' + (k === ocasiao ? ' on' : '')} onClick={() => { setOcasiao(k); setCeu(k === 'namoro') }}>
                  <i style={{ background: `linear-gradient(135deg, ${TEMAS[k].fundo2}, ${TEMAS[k].fundo})`, color: TEMAS[k].acento }}><IconeOcasiao o={k} /></i>
                  {TEMAS[k].nome}
                </button>
              ))}
            </div>
          </Secao>

          <Secao n="2" t="Quem dá e quem recebe">
            <div className="cr-duplo">
              <label className="cr-campo"><span>Pra quem é</span><input value={para} onChange={e => setPara(e.target.value)} maxLength={40} placeholder="Ex: Ana" /></label>
              <label className="cr-campo"><span>De quem</span><input value={de} onChange={e => setDe(e.target.value)} maxLength={40} placeholder="Ex: Lucas" /></label>
            </div>
          </Secao>

          <Secao n="3" t={tema.desdeRotulo} opcional>
            <label className="cr-campo"><input type="date" value={desde} onChange={e => setDesde(e.target.value)} max={new Date().toISOString().slice(0, 10)} /></label>
            <p className="cr-dica">Vira um contador ao vivo: anos, meses, dias e segundos.</p>
          </Secao>

          <Secao n="4" t={`Fotos (${fotos.length}/${MAX_FOTOS})`}>
            <p className="cr-dica" style={{ marginTop: -8, marginBottom: 6 }}>Coloque o mês e o ano em cada foto pra montar a <b>linha do tempo</b> de vocês.</p>
            <p className="cr-dica" style={{ marginTop: -8, marginBottom: 12 }}>A foto marcada com ★ vira a <b>capa do álbum</b>: é a primeira coisa que a pessoa vê, antes de apertar o play.</p>
            <div className="cr-fotos">
              {fotos.map((f, i) => (
                <div key={f.id} className="cr-foto">
                  <div className="cr-foto-img" style={{ backgroundImage: `url(${f.url})` }}>
                    {f.estado === 'enviando' && <span className="giro" />}
                    {f.estado === 'erro' && <button className="cr-reenviar" onClick={() => enviaFoto(f)}>Reenviar</button>}
                    <button className={'cr-capa-btn' + (capa === i ? ' on' : '')} onClick={() => setCapa(i)}>{capa === i ? '★ Capa do álbum' : '☆ Usar de capa'}</button>
                    <div className="cr-foto-acoes">
                      <button onClick={() => move(i, -1)} aria-label="Mover pra esquerda">←</button>
                      <button onClick={() => move(i, 1)} aria-label="Mover pra direita">→</button>
                      <button onClick={() => setFotos(l => l.filter(x => x.id !== f.id))} aria-label="Remover">✕</button>
                    </div>
                  </div>
                  <input value={f.legenda} maxLength={90} placeholder="Legenda (opcional)" onChange={e => setFotos(l => l.map(x => x.id === f.id ? { ...x, legenda: e.target.value } : x))} />
                  <input type="month" className="cr-foto-data" value={f.data || ''} max={new Date().toISOString().slice(0, 7)} onChange={e => setFotos(l => l.map(x => x.id === f.id ? { ...x, data: e.target.value } : x))} aria-label="Mês e ano da foto" />
                </div>
              ))}
              {fotos.length < MAX_FOTOS && (
                <label className="cr-add">
                  <input type="file" accept="image/*" multiple hidden onChange={e => { adicionaFotos(e.target.files); e.target.value = '' }} />
                  <b>+</b><span>Adicionar fotos</span>
                </label>
              )}
            </div>
          </Secao>

          <Secao n="5" t="A música de vocês" opcional>
            <BuscaMusica musica={musica} onEscolhe={setMusica} />
          </Secao>

          <Secao n="6" t="Uma mensagem" opcional>
            <label className="cr-campo"><textarea value={mensagem} onChange={e => setMensagem(e.target.value)} maxLength={900} rows={5} placeholder="Escreve do seu jeito. Ela aparece palavra por palavra, no ritmo da leitura." /></label>
            <p className="cr-dica">{mensagem.length}/900</p>
          </Secao>

          <Secao n="7" t="Deixa o presente inesquecível" opcional>
            <div className="cr-toggles">
              <label className={'cr-toggle' + (desde ? '' : ' off')}><input type="checkbox" disabled={!desde} checked={ceu && !!desde} onChange={e => setCeu(e.target.checked)} /><span><b>O céu daquela noite</b><em>{desde ? 'O mapa real das estrelas e da Lua na cidade e na hora em que tudo começou' : 'Precisa da data do passo 3'}</em></span></label>
              {ceu && desde && (
                <div className="cr-ceu">
                  <BuscaCidade local={ceuLocal} onEscolhe={setCeuLocal} />
                  <div className="cr-periodo">
                    <span>Que horas, mais ou menos?</span>
                    <div>
                      {PERIODOS.map(([rot, h]) => (
                        <button key={rot} className={ceuHora === h ? 'on' : ''} onClick={() => setCeuHora(h)}>{rot}</button>
                      ))}
                      <button className={!PERIODOS.some(([, h]) => h === ceuHora) ? 'on' : ''} onClick={() => setCeuHora('21:01')}>Sei a hora</button>
                    </div>
                    {!PERIODOS.some(([, h]) => h === ceuHora) && <input type="time" value={ceuHora} onChange={e => setCeuHora(e.target.value || '21:00')} />}
                  </div>
                </div>
              )}
              <label className={'cr-toggle' + (desde ? '' : ' off')}><input type="checkbox" disabled={!desde} checked={numeros && !!desde} onChange={e => setNumeros(e.target.checked)} /><span><b>Em números</b><em>{desde ? 'Dias juntos, fins de semana, luas cheias…' : 'Precisa da data do passo 3'}</em></span></label>
            </div>
            <div className="cr-abas">
              {([['motivos', 'Motivos', motivos], ['vales', 'Vales', vales], ['roleta', 'Roleta', roleta], ['quiz', 'Quiz', quiz.pergunta ? [1] : []]] as const).map(([k, t, l]) => (
                <button key={k} className={'cr-aba' + (aba === k ? ' on' : '')} onClick={() => setAba(k)}>{t}{(l as unknown[]).filter(Boolean).length > 0 && <i />}</button>
              ))}
            </div>
            {aba === 'motivos' && <ListaEditavel titulo={`Motivos ${tema.motivos}`} dica="Eles aparecem um por um, numerados." itens={motivos} setItens={setMotivos} max={5} exemplo={['Seu abraço resolve qualquer dia ruim', 'Você ri das minhas piadas sem graça', 'Você me faz querer ser melhor']} />}
            {aba === 'vales' && <ListaEditavel titulo="Vales-presente" dica="A pessoa toca pra resgatar e aparece um carimbo. Depois é só cobrar 😉" itens={vales} setItens={setVales} max={4} exemplo={['Um jantar onde você quiser', 'Uma massagem de 30 min', 'Um dia sem reclamar de nada']} />}
            {aba === 'roleta' && <ListaEditavel titulo="Roleta: pra onde a gente vai?" dica="A pessoa gira e descobre o próximo encontro. Coloque de 2 a 8 opções." itens={roleta} setItens={setRoleta} max={8} exemplo={['Cinema', 'Praia', 'Pizza', 'Sorvete', 'Rodízio', 'Piquenique']} />}
            {aba === 'quiz' && (
              <div className="cr-quiz">
                <p className="cr-dica">Uma pergunta sobre vocês. Marque a resposta certa.</p>
                <label className="cr-campo"><input value={quiz.pergunta} maxLength={120} onChange={e => setQuiz({ ...quiz, pergunta: e.target.value })} placeholder="Ex: Onde foi nosso primeiro beijo?" /></label>
                {quiz.opcoes.map((o, i) => (
                  <div key={i} className="cr-quiz-op">
                    <button className={'cr-certa' + (quiz.certa === i ? ' on' : '')} onClick={() => setQuiz({ ...quiz, certa: i })} aria-label="Marcar como certa">✓</button>
                    <input value={o} maxLength={60} placeholder={`Opção ${i + 1}`} onChange={e => setQuiz({ ...quiz, opcoes: quiz.opcoes.map((x, j) => j === i ? e.target.value : x) })} />
                  </div>
                ))}
              </div>
            )}
          </Secao>

          <Secao n="8" t="Seu e-mail">
            <label className="cr-campo"><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" /></label>
            <p className="cr-dica">Mandamos o link do presente pra cá, caso você feche a página.</p>
          </Secao>

          <div className="cr-pagar">
            <button className="cr-ver" onClick={() => { setAberturas(n => n + 1); setPreviaAberta(true) }}>Ver prévia</button>
            <button className="cr-btn" disabled={enviando} onClick={pagar}>{enviando ? 'Preparando pagamento…' : `Finalizar · R$ ${PRECO.toFixed(2).replace('.', ',')}`}</button>
            {erro && <p className="cr-erro">{erro}</p>}
            <p className="cr-dica">Pagamento único. O link fica no ar pra sempre. Ao finalizar você aceita os <a href="/termos" target="_blank">termos</a> e a <a href="/privacidade" target="_blank">privacidade</a>.</p>
          </div>
        </main>

        <aside className={'cr-previa' + (previaAberta ? ' aberta' : '')}>
          <div className="cr-celular"><Story key={[aberturas, ocasiao, fotos.length, desde ? 1 : 0, musica ? 1 : 0, mensagem ? 1 : 0, ceu, numeros, ceuLocal?.nome, ceuHora, presente.motivos?.length, presente.vales?.length, presente.roleta?.length, presente.quiz ? 1 : 0].join('-')} presente={presente} previa /></div>
          <button className="cr-fechar" onClick={() => setPreviaAberta(false)}>Fechar prévia</button>
        </aside>
      </div>
    </div>
  )
}

function Secao({ n, t, opcional, children }: { n: string; t: string; opcional?: boolean; children: React.ReactNode }) {
  return (
    <section className="cr-sec">
      <h2><em>{n}</em>{t}{opcional && <small>opcional</small>}</h2>
      {children}
    </section>
  )
}

const PERIODOS: [string, string][] = [['Noite', '21:00'], ['Fim de tarde', '18:30'], ['Madrugada', '01:00']]

function BuscaCidade({ local, onEscolhe }: { local: { nome: string; lat: number; lon: number } | null; onEscolhe: (l: { nome: string; lat: number; lon: number } | null) => void }) {
  const [q, setQ] = useState('')
  const [itens, setItens] = useState<{ nome: string; lat: number; lon: number }[]>([])
  useEffect(() => {
    const t = q.trim()
    if (t.length < 3) { setItens([]); return }
    const id = setTimeout(() => { fetch(`/api/cidade?q=${encodeURIComponent(t)}`).then(r => r.json()).then(d => setItens(d.itens || [])).catch(() => {}) }, 350)
    return () => clearTimeout(id)
  }, [q])
  if (local) return (
    <div className="cr-cidade-ok"><span>{local.nome}</span><button onClick={() => { onEscolhe(null); setQ('') }}>Trocar</button></div>
  )
  return (
    <div className="cr-cidade">
      <label className="cr-campo"><span>Cidade onde vocês estavam</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Ex: Santos" /></label>
      {itens.length > 0 && (
        <ul className="cr-resultados">
          {itens.map((c, i) => <li key={i}><button onClick={() => { onEscolhe(c); setItens([]) }}><span><b>{c.nome}</b></span></button></li>)}
        </ul>
      )}
      <p className="cr-dica">Sem cidade, o céu vira um desenho de estrelas com um coração.</p>
    </div>
  )
}

export function ListaEditavel({ titulo, dica, itens, setItens, max, exemplo }: { titulo: string; dica: string; itens: string[]; setItens: (l: string[]) => void; max: number; exemplo: string[] }) {
  const lista = itens.length ? itens : ['']
  return (
    <div className="cr-lista">
      <b>{titulo}</b>
      <p className="cr-dica">{dica}</p>
      {lista.map((v, i) => (
        <div key={i} className="cr-lista-item">
          <em>{i + 1}</em>
          <input value={v} maxLength={120} placeholder={exemplo[i] ? `Ex: ${exemplo[i]}` : ''} onChange={e => setItens(lista.map((x, j) => j === i ? e.target.value : x))} />
          <button onClick={() => setItens(lista.filter((_, j) => j !== i))} aria-label="Remover">✕</button>
        </div>
      ))}
      <div className="cr-lista-acoes">
        {lista.length < max && <button onClick={() => setItens([...lista, ''])}>+ Adicionar</button>}
        {!itens.some(x => x.trim()) && <button onClick={() => setItens(exemplo.slice(0, max))}>Usar exemplos</button>}
      </div>
    </div>
  )
}

function BuscaMusica({ musica, onEscolhe }: { musica: Musica | null; onEscolhe: (m: Musica | null) => void }) {
  const [q, setQ] = useState('')
  const [itens, setItens] = useState<Musica[]>([])
  const [estado, setEstado] = useState<'' | 'buscando' | 'semBusca' | 'vazio' | 'erro' | 'achando'>('')
  const ultima = useRef('')
  const audio = useRef<HTMLAudioElement | null>(null)
  const [tocando, setTocando] = useState('')
  useEffect(() => () => { audio.current?.pause() }, [])
  function ouvir(url?: string) {
    if (!url) return
    if (tocando === url) { audio.current?.pause(); setTocando(''); return }
    audio.current?.pause()
    const a = new Audio(url)
    a.onended = () => setTocando('')
    a.play().catch(() => setTocando(''))
    audio.current = a
    setTocando(url)
  }

  async function buscar() {
    const t = q.trim()
    if (t.length < 2 || t === ultima.current) return
    ultima.current = t
    setEstado('buscando')
    const id = idDoLink(t)
    try {
      const r = await fetch(id ? `/api/musica?id=${id}` : `/api/musica?q=${encodeURIComponent(t)}`)
      const d = await r.json()
      if (r.status === 503) { setEstado('semBusca'); setItens([]); return }
      if (!r.ok) { setEstado('erro'); setItens([]); return }
      if (id && d.itens[0]) { onEscolhe(d.itens[0]); setItens([]); setEstado(''); return }
      setItens(d.itens)
      setEstado(d.itens.length ? '' : 'vazio')
    } catch { setEstado('erro') }
  }

  async function escolher(m: Musica) {
    audio.current?.pause(); setTocando('')
    setItens([])
    setEstado('achando')
    let videoId = ''
    try {
      const r = await fetch(`/api/musica?yt=${encodeURIComponent(`${m.artista} ${m.titulo}`)}`)
      const d = await r.json()
      videoId = d.videoId || ''
    } catch { /* fica com a prévia */ }
    onEscolhe({ ...m, videoId })
    setEstado('')
  }

  if (estado === 'achando') return <p className="cr-dica">Encontrando a música completa…</p>

  if (musica) return (
    <div className="cr-musica-ok">
      {musica.capa ? <img className="cr-musica-capa" src={musica.capa} alt="" /> : <div className="cr-musica-fita"><Fita girando titulo={musica.titulo} artista={musica.artista} /></div>}
      <div>
        <b>{musica.titulo}</b><span>{musica.artista}</span>
        <em className="cr-musica-tipo">{musica.videoId ? '✓ Música completa' : 'Prévia de 30 segundos · cole o link do YouTube pra completa'}</em>
        <div className="cr-musica-botoes">
          {musica.preview && <button onClick={() => ouvir(musica.preview)}>{tocando === musica.preview ? '❚❚ Pausar' : '▶ Ouvir'}</button>}
          <button onClick={() => { audio.current?.pause(); setTocando(''); onEscolhe(null); ultima.current = '' }}>Trocar música</button>
        </div>
      </div>
    </div>
  )

  return (
    <div>
      <div className="cr-busca">
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && buscar()} placeholder="Nome da música ou artista" />
        <button onClick={buscar}>Buscar</button>
      </div>
      <p className="cr-dica">Também dá pra colar um link do YouTube.</p>
      {estado === 'buscando' && <p className="cr-dica">Procurando…</p>}
      {estado === 'semBusca' && <p className="cr-dica">A busca está fora do ar agora. Cole o link da música no YouTube que funciona.</p>}
      {estado === 'vazio' && <p className="cr-dica">Nada encontrado. Tente o nome do artista junto.</p>}
      {estado === 'erro' && <p className="cr-dica">Não deu pra buscar agora. Tente de novo ou cole o link do YouTube.</p>}
      <ul className="cr-resultados">
        {itens.map((m, i) => (
          <li key={i} className="cr-res-item">
            {m.preview && <button className={'cr-res-play' + (tocando === m.preview ? ' on' : '')} onClick={() => ouvir(m.preview)} aria-label="Ouvir prévia">{tocando === m.preview ? '❚❚' : '▶'}</button>}
            <button onClick={() => escolher(m)}>
              {m.capa && <img src={m.capa} alt="" />}<span><b>{m.titulo}</b><em>{m.artista}</em></span><small>Escolher</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
