import { useEffect, useState } from 'react'
import { Story } from '../components/Story'
import { TEMAS } from '../lib/tipos'
import type { Ocasiao, Presente } from '../lib/tipos'
import { navega } from '../App'
import qrcode from 'qrcode-generator'

const QR_DEMO = (() => { const q = qrcode(0, 'M'); q.addData(location.origin); q.make(); return q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }) })()

const DEMO: Presente = {
  ocasiao: 'namoro', para: 'Mãe', de: 'seu filho', desde: '2004-03-12',
  fotos: [
    { key: '', legenda: 'Meu primeiro aniversário. Você já fazia tudo por mim.', url: '/demo/5.jpg' },
    { key: '', legenda: 'Vinte anos depois, sua cozinha ainda é meu lugar favorito.', url: '/demo/4.jpg' },
    { key: '', legenda: 'Todo Natal, você rindo mais alto que todo mundo.', url: '/demo/8.jpg' },
  ],
  musica: { videoId: '', titulo: 'Trem-Bala', artista: 'Ana Vilela' },
  mensagem: 'Mãe, tudo de bom que eu sou começou com você. Obrigado por cada sim e por cada não.',
  ceu: true, numeros: true, ceuLocal: { nome: 'Santos, São Paulo', lat: -23.96, lon: -46.33 }, ceuHora: '21:00',
  motivos: ['Você nunca desistiu de mim', 'Seu abraço ainda é meu lugar seguro', 'Você fez tudo parecer fácil, mesmo quando não era'],
}

const FOTO_OC: Record<Ocasiao, string> = { namoro: '/demo/1.jpg', mae: '/demo/4.jpg', pai: '/demo/6.jpg', amizade: '/demo/7.jpg', aniversario: '/demo/3.jpg', natal: '/demo/8.jpg' }

const OCASIOES: Ocasiao[] = ['namoro', 'mae', 'pai', 'amizade', 'aniversario', 'natal']

function Deco({ t }: { t: string }) {
  if (t === 'presente') return <svg viewBox="0 0 24 24"><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 6C10 2 6 2 6.5 4.5S12 6 12 6s5.5-.5 5.5-1.5S14 2 12 6z" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
  if (t === 'nota') return <svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="6.5" cy="18" r="2.5" fill="currentColor" /><circle cx="17.5" cy="16" r="2.5" fill="currentColor" /></svg>
  if (t === 'coracao') return <svg viewBox="0 0 24 24"><path d="M12 20.5S3 14.8 3 8.9A4.9 4.9 0 0112 6.2a4.9 4.9 0 019 2.7c0 5.9-9 11.6-9 11.6z" fill="currentColor" /></svg>
  return <svg viewBox="0 0 24 24"><path d="M12 2l2.6 7.4H22l-6 4.6 2.3 7.4L12 17l-6.3 4.4L8 14 2 9.4h7.4z" fill="currentColor" /></svg>
}

export function Landing() {
  const [ciclo, setCiclo] = useState(0)
  useEffect(() => {
    const els = document.querySelectorAll('.rv')
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .15 })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
  const natal = (() => { const d = new Date(); return d.getMonth() === 11 && d.getDate() <= 25 })()
  const ir = (o?: Ocasiao) => navega('/criar' + (o ? `?ocasiao=${o}` : ''))

  return (
    <div className="ld">
      <header className="ld-topo">
        <a href="/" className="logo"><img src="/logo.png" alt="For You" /></a>
        <nav className="ld-topo-nav"><a href="/meus">Meus presentes</a><button className="ld-topo-btn" onClick={() => ir()}>Criar presente</button></nav>
      </header>

      <div className="ld-deco" aria-hidden>
        <figure className="pola p1"><img src="/demo/p1.jpg" alt="" /><figcaption>festa junina ♥</figcaption></figure>
        <figure className="pola p2"><img src="/demo/p2.jpg" alt="" /><figcaption>rolê sem destino</figcaption></figure>
        <figure className="pola p3"><img src="/demo/p3.jpg" alt="" /><figcaption>vó e eu</figcaption></figure>
        <figure className="pola p4"><img src="/demo/p4.jpg" alt="" /><figcaption>primeiro gol</figcaption></figure>
        <figure className="pola p5"><img src="/demo/p5.jpg" alt="" /><figcaption>25 anos da Lu</figcaption></figure>
        {['presente', 'nota', 'coracao', 'nota', 'presente', 'coracao', 'estrela', 'nota', 'coracao', 'presente'].map((t, i) => (
          <span key={i} className={'flut f' + i}><Deco t={t} /></span>
        ))}
      </div>
      <section className="ld-hero">
        <div className="ld-hero-txt">
          {natal ? <>
            <p className="ld-sobre">Presente de Natal · pronto em 5 minutos</p>
            <h1>Sem tempo pro presente? <span className="serif">Esse fica pronto hoje.</span></h1>
            <p className="ld-lead">As fotos e a música de vocês viram uma retrospectiva animada. Você manda o link no WhatsApp e a pessoa abre no celular, até na noite de Natal.</p>
          </> : <>
            <p className="ld-sobre">Presente digital · pronto em 5 minutos</p>
            <h1>A história de vocês, <span className="serif">em retrospectiva.</span></h1>
            <p className="ld-lead">Fotos, a música de vocês e uma mensagem, montadas numa retrospectiva animada. Você manda por link ou entrega num QR code, e a pessoa abre no celular, sem baixar nada.</p>
          </>}
          <div className="ld-cta">
            <button className="ld-btn" onClick={() => ir()}>Criar meu presente</button>
            <a className="ld-btn2" href="/natal-mae.html" target="_blank" rel="noopener">Ver um pronto</a>
          </div>
          <p className="ld-confia">Você vê a prévia antes de pagar · Pix ou cartão pelo Mercado Pago</p>
        </div>
        <div className="ld-hero-tel">
          <div className="ld-celular"><Story key={ciclo} presente={DEMO} previa autoAbrir aoFim={() => setTimeout(() => setCiclo(c => c + 1), 3500)} /></div>
          <p className="ld-legenda">Prévia real. Toque nas laterais pra passar.</p>
        </div>
      </section>

      <section className="ld-passos">
        {[['01', 'Escolhe a ocasião', 'Namoro, mãe, pai, amizade, aniversário ou Natal. Cada uma tem sua paleta e seus textos.'],
          ['02', 'Sobe as fotos e a música', 'Até 10 fotos com legenda, qualquer música do YouTube e a data em que tudo começou.'],
          ['03', 'Paga o Pix e entrega', 'Liberou na hora: você recebe o link e o QR code. A pessoa abre, toca na tela e a retrospectiva começa com a música.']].map(([n, t, d]) => (
          <div key={n} className="ld-passo rv"><em className="serif">{n}</em><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>

      <section className="ld-entrega">
        <h2 className="rv">Entrega do <span className="serif">seu jeito</span></h2>
        <p className="ld-entrega-sub rv">Todo presente vem com as duas opções. Usa a que combinar com o momento.</p>
        <div className="ld-entrega-grade">
          <div className="ld-ent rv">
            <div className="ld-ent-vis ld-ent-zap">
              <div className="ld-zap-bolha"><div className="ld-zap-prev"><img src="/icone.png" alt="" /><div><b>Pra Marina ❤️</b><span>Toque pra abrir seu presente</span></div></div>Fiz uma coisa pra você<small>21:04 ✓✓</small></div>
            </div>
            <h3>Link</h3>
            <p>Manda no WhatsApp, no Direct ou onde quiser. Perfeito pra surpreender de longe ou à meia-noite do aniversário.</p>
          </div>
          <div className="ld-ent rv" style={{ transitionDelay: '90ms' }}>
            <div className="ld-ent-vis ld-ent-qr">
              <div className="ld-qr-cartao"><div className="ld-qr" dangerouslySetInnerHTML={{ __html: QR_DEMO }} /><span className="serif">Aponta a câmera</span></div>
            </div>
            <h3>QR code</h3>
            <p>Imprime num cartão, cola na caixa do presente ou no buquê. A pessoa aponta a câmera e a retrospectiva começa ali, na sua frente.</p>
          </div>
        </div>
      </section>

      <section className="ld-ocasioes">
        <h2 className="rv">Pra quem é <span className="serif">dessa vez?</span></h2>
        <div className="ld-oc-grade">
          {OCASIOES.map((o, i) => (
            <button key={o} className="ld-oc rv" style={{ color: TEMAS[o].tinta, transitionDelay: `${i * 60}ms` }} onClick={() => ir(o)}>
              <i className="ld-oc-foto" style={{ backgroundImage: `url(${FOTO_OC[o]})` }} />
              <i className="ld-oc-veu" style={{ background: `linear-gradient(to top, ${TEMAS[o].fundo} 8%, ${TEMAS[o].fundo}cc 38%, transparent 75%)` }} />
              <small style={{ color: TEMAS[o].acento }}>{TEMAS[o].nome}</small>
              <span className="serif">{TEMAS[o].abertura}</span>
              <b>Criar →</b>
            </button>
          ))}
        </div>
      </section>

      <section className="ld-faq">
        <h2 className="rv">Dúvidas <span className="serif">rápidas</span></h2>
        {[['A pessoa precisa ter Spotify ou baixar app?', 'Não. Abre direto no navegador do celular. A música toca dentro da página.'],
          ['Quanto tempo o presente fica no ar?', 'Pra sempre. Pagou uma vez, o link não expira.'],
          ['Posso colocar qualquer música?', 'Qualquer uma que esteja no YouTube e que o dono permita tocar fora de lá. A gente avisa se não der.'],
          ['Como eu entrego o presente?', 'Do jeito que preferir: pelo link (WhatsApp, Instagram, onde quiser) ou pelo QR code, que dá pra imprimir num cartão ou colar no presente físico. Os dois chegam juntos depois do pagamento.'],
          ['E se eu errar alguma coisa?', 'Confere tudo na prévia antes de pagar. E mesmo depois de pago, dá pra corrigir nomes, textos e fotos pelo link de edição.']].map(([q, r]) => (
          <details key={q} className="rv"><summary>{q}</summary><p>{r}</p></details>
        ))}
      </section>

      <section className="ld-final">
        <h2>Tem presente que <span className="serif">não cabe numa caixa.</span></h2>
        <button className="ld-btn" onClick={() => ir()}>Criar meu presente · R$ 9,90</button>
      </section>
      <footer className="ld-rodape"><span>For You · feito no Brasil</span><nav><a href="/meus">Meus presentes</a><a href="/termos">Termos</a><a href="/privacidade">Privacidade</a></nav></footer>
    </div>
  )
}
