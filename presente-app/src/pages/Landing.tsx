import { useEffect, useState } from 'react'
import { Story } from '../components/Story'
import { TEMAS } from '../lib/tipos'
import type { Ocasiao, Presente } from '../lib/tipos'
import { navega } from '../App'

const DEMO: Presente = {
  ocasiao: 'namoro', para: 'Marina', de: 'Rafa', desde: '2022-03-12',
  fotos: [
    { key: '', legenda: 'O primeiro rolê que virou história', url: '/demo/1.svg' },
    { key: '', legenda: 'Aquela viagem que deu tudo errado e foi perfeita', url: '/demo/2.svg' },
    { key: '', legenda: 'Você rindo de mim. Minha foto favorita.', url: '/demo/3.svg' },
  ],
  musica: { videoId: 'xxxxxxxxxxx', titulo: 'A música de vocês', artista: 'Qualquer uma do YouTube' },
  mensagem: 'Se eu pudesse voltar no tempo, escolheria você de novo em todas as versões.',
}

const OCASIOES: Ocasiao[] = ['namoro', 'mae', 'pai', 'amizade', 'aniversario', 'natal']

export function Landing() {
  const [ciclo, setCiclo] = useState(0)
  useEffect(() => {
    const els = document.querySelectorAll('.rv')
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .15 })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
  const ir = (o?: Ocasiao) => navega('/criar' + (o ? `?ocasiao=${o}` : ''))

  return (
    <div className="ld">
      <header className="ld-topo">
        <a href="/" className="logo">Retrospectiva</a>
        <button className="ld-topo-btn" onClick={() => ir()}>Criar presente</button>
      </header>

      <section className="ld-hero">
        <div className="ld-hero-txt">
          <p className="ld-sobre">Presente digital · pronto em 5 minutos</p>
          <h1>A história de vocês, <span className="serif">em retrospectiva.</span></h1>
          <p className="ld-lead">Fotos, a música de vocês e uma mensagem, montadas numa retrospectiva animada. Você manda o link e a pessoa abre no celular, sem baixar nada.</p>
          <div className="ld-cta">
            <button className="ld-btn" onClick={() => ir()}>Criar meu presente</button>
            <span>R$ 9,90 · pagamento único</span>
          </div>
        </div>
        <div className="ld-hero-tel">
          <div className="ld-celular"><Story key={ciclo} presente={DEMO} previa aoFim={() => setTimeout(() => setCiclo(c => c + 1), 3500)} /></div>
          <p className="ld-legenda">Prévia real. Toque nas laterais pra passar.</p>
        </div>
      </section>

      <section className="ld-passos">
        {[['01', 'Escolhe a ocasião', 'Namoro, mãe, pai, amizade, aniversário ou Natal. Cada uma tem sua paleta e seus textos.'],
          ['02', 'Sobe as fotos e a música', 'Até 10 fotos com legenda, qualquer música do YouTube e a data em que tudo começou.'],
          ['03', 'Paga o Pix e manda o link', 'Liberou na hora. A pessoa abre, toca na tela e a retrospectiva começa com a música.']].map(([n, t, d]) => (
          <div key={n} className="ld-passo rv"><em className="serif">{n}</em><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>

      <section className="ld-ocasioes">
        <h2 className="rv">Pra quem é <span className="serif">dessa vez?</span></h2>
        <div className="ld-oc-grade">
          {OCASIOES.map((o, i) => (
            <button key={o} className="ld-oc rv" style={{ background: `radial-gradient(120% 90% at 30% 0%, ${TEMAS[o].fundo2}, ${TEMAS[o].fundo})`, color: TEMAS[o].tinta, transitionDelay: `${i * 60}ms` }} onClick={() => ir(o)}>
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
          ['E se eu errar alguma coisa?', 'Confere tudo na prévia antes de pagar. Ela mostra exatamente o que a pessoa vai ver.']].map(([q, r]) => (
          <details key={q} className="rv"><summary>{q}</summary><p>{r}</p></details>
        ))}
      </section>

      <section className="ld-final">
        <h2>Tem presente que <span className="serif">não cabe numa caixa.</span></h2>
        <button className="ld-btn" onClick={() => ir()}>Criar meu presente · R$ 9,90</button>
      </section>
      <footer className="ld-rodape">Retrospectiva · feito no Brasil</footer>
    </div>
  )
}
