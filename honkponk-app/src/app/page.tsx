'use client'
import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { canSearch } from '@/lib/plans'
import type { Plan } from '@/lib/plans'
import { QuizOverlay } from '@/components/QuizOverlay'
import { SearchResults } from '@/components/SearchResults'
import { AmostraResults } from '@/components/AmostraResults'
import { PricingSection } from '@/components/PricingSection'
import { Navbar } from '@/components/Navbar'
import { RadarHero } from '@/components/RadarHero'

interface QuizData { service: string; city: string; segment: string; allBrazil: boolean }

export default function HomePage() {
  const [quizOpen, setQuizOpen] = useState(false)
  const [searchParams, setSearchParams] = useState<QuizData | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const [userPlan, setUserPlan] = useState<Plan>('free')
  const [userCoins, setUserCoins] = useState(0)
  const [limitMsg, setLimitMsg] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id)
        supabase.from('users_profiles').select('plan,honk_coins').eq('id', data.user.id).single().then(({ data: p }) => {
          if (p) { setUserPlan(p.plan as Plan); setUserCoins(p.honk_coins || 0) }
        })
      }
    })
  }, [supabase])

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.08 }
    )
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  function handleSearch(data: QuizData) {
    setQuizOpen(false)
    setSearchParams(data)
    setLimitMsg(false)
    setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <>
      <Navbar onOpenQuiz={() => setQuizOpen(true)} />
      <QuizOverlay open={quizOpen} onClose={() => setQuizOpen(false)} onSearch={handleSearch} />

      {/* Hero */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '100px 24px 60px', position: 'relative', overflow: 'hidden' }}>
        {/* Cidade ao fundo. Os véus por cima existem para o texto continuar legível
            sem apagar o skyline: um escurece de baixo para cima, outro puxa o lado
            esquerdo, onde o texto deita. */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <img src="/cidade.jpg" alt="" aria-hidden className="cidade-fundo" />
        </div>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to top, #0f0f1a 0%, rgba(15,15,26,.72) 20%, rgba(15,15,26,.24) 52%, rgba(15,15,26,.55) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(to right, rgba(15,15,26,.9) 2%, rgba(15,15,26,.52) 34%, rgba(15,15,26,.08) 66%, transparent 100%)' }} />
        <div className="hero-grid" style={{ opacity: .9 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 60% 20%, rgba(232,121,160,.14) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 60, alignItems: 'center', position: 'relative', zIndex: 1 }}>
          {/* Texto */}
          <div className="reveal">
            <a href="/curso" className="hp-novo">
              <img src="/curso-hamburgueria.webp" alt="" width={620} height={1342} />
              <span className="hp-novo-t"><em>Curso novo</em><strong>Aprenda a criar e vender sites</strong><small>As 3 primeiras aulas são grátis</small></span>
              <i aria-hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></i>
            </a>
            <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.6rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: -2, marginBottom: 20 }}>
              Encontre clientes<br />
              <span style={{ background: 'linear-gradient(135deg,#e879a0,#f8b6c8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>antes da concorrência.</span>
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,.55)', lineHeight: 1.7, marginBottom: 36, maxWidth: 480 }}>
              Honk Ponk rastreia negócios por região e filtra leads que realmente precisam do seu serviço. Chega de prospectar empresas que já têm o que você vende.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <button onClick={() => setQuizOpen(true)} className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 28px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 8px 30px rgba(232,121,160,.35)' }}>
                🔍 Buscar leads agora
              </button>
              <a href="#como-funciona" className="btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'transparent', color: 'rgba(255,255,255,.75)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 12, padding: '14px 28px', fontSize: '1rem', fontWeight: 600, textDecoration: 'none' }}>
                Ver como funciona
              </a>
            </div>
            <div style={{ display: 'flex', gap: 28, marginTop: 40 }}>
              {[['+4.300', 'usuários cadastrados'], ['+5.900', 'buscas realizadas'], ['+34.000', 'empresas encontradas']].map(([num, lbl]) => (
                <div key={lbl}>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{num}</div>
                  <div style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.4)', marginTop: 2 }}>{lbl}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="reveal hp-radar-wrap" aria-hidden>
            <RadarHero />
          </div>
        </div>

      </section>

      {/* Search results */}
      {searchParams && (
        <section id="results" style={{ padding: '60px 24px', background: '#16162a' }}>
          <div style={{ maxWidth: 900, margin: '0 auto' }}>
            {limitMsg && (
              <div style={{ background: 'rgba(251,146,60,.1)', border: '1px solid rgba(251,146,60,.25)', borderRadius: 14, padding: 20, marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                <p style={{ color: '#fb923c', fontSize: '.9rem', fontWeight: 600 }}>⚡ Você atingiu o limite de buscas do seu plano hoje.</p>
                <Link href="/#precos" style={{ background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', borderRadius: 10, padding: '10px 20px', fontSize: '.85rem', fontWeight: 700, textDecoration: 'none' }}>Fazer upgrade</Link>
              </div>
            )}
            {userId && (userPlan !== 'free' || userCoins > 0)
              ? <SearchResults params={searchParams} userId={userId} plan={userPlan} onLimitReached={() => setLimitMsg(true)} />
              : <AmostraResults params={searchParams} logado={!!userId} />}
          </div>
        </section>
      )}

      {/* Como funciona */}
      <section id="como-funciona" className="hp-sec">
        <div className="hp-wrap">
          <div className="reveal hp-sec-head">
            <span className="hp-label">Como funciona</span>
            <h2 className="hp-h2">Do zero ao primeiro contato<br /><span className="hp-rosa">em menos de um minuto.</span></h2>
          </div>
          <div className="hp-linha">
            {[
              { n: '01', t: 'Diga o que você vende', d: 'Sites, tráfego, design, foto, sistema. O filtro muda conforme o serviço.' },
              { n: '02', t: 'Escolha cidade e nicho', d: 'Restaurante, clínica, oficina, barbearia… ou o Brasil inteiro.' },
              { n: '03', t: 'Chame com 1 toque', d: 'O WhatsApp abre com a mensagem de abordagem já escrita.' },
            ].map(s => (
              <div key={s.n} className="reveal hp-passo"><em>{s.n}</em><h3>{s.t}</h3><p>{s.d}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="hp-sec hp-sec-alt">
        <div className="hp-wrap">
          <div className="reveal hp-sec-head">
            <span className="hp-label">Recursos</span>
            <h2 className="hp-h2">Feito pra quem vive<br /><span className="hp-rosa">de fechar cliente.</span></h2>
          </div>
          <div className="hp-bento" onMouseMove={e => { const c = (e.target as HTMLElement).closest('.hp-b') as HTMLElement | null; if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`) }}>
            <i className="hp-blob hp-blob1" aria-hidden /><i className="hp-blob hp-blob2" aria-hidden /><i className="hp-blob hp-blob3" aria-hidden />
            <div className="reveal hp-b hp-b1">
              <small>Filtro inteligente</small>
              <h3>Só aparece quem precisa do seu serviço.</h3>
              <p>Vende site? Some quem já tem. Vende tráfego? Aparece quem tem menos de 30 avaliações ou nenhum site. Cada serviço tem o seu filtro, e a mensagem de abordagem muda junto.</p>
              <div className="hp-tags"><span className="on">sem site</span><span>poucas avaliações</span><span>presença fraca</span></div>
              <div className="hp-filtro" aria-hidden>
                <div><b>Pizzaria do Zé</b><em>sem site</em></div>
                <div className="sai"><b>Burger House</b><em className="tem">tem site</em></div>
                <div><b>Doceria da Bia</b><em>sem site</em></div>
              </div>
            </div>
            <div className="reveal hp-b hp-b2">
              <small>Contato pronto</small>
              <h3>WhatsApp, Instagram e telefone.</h3>
              <p>92% das empresas encontradas têm telefone. Um toque abre o WhatsApp com a mensagem já escrita com o nome da empresa.</p>
              <div className="hp-canais" aria-hidden><span className="wa">WhatsApp</span><span className="ig">Instagram</span><span className="tel">Telefone</span></div>
              <div className="hp-zap">Oi! Vi que a barbearia ainda não tem site. Posso te mostrar uma ideia? 🙂<small>✓✓</small></div>
              <div className="hp-resp" aria-hidden><div className="hp-digitando"><i /><i /><i /></div><div className="hp-zap-in">Opa! Tava precisando mesmo. Quanto fica? 👀</div></div>
              <div className="hp-fechou" aria-hidden><b>Lead respondeu</b><span>mensagem pronta, é só enviar</span></div>
            </div>
            <div className="reveal hp-b hp-b3">
              <small>Dados reais</small><h3>Negócios de verdade, atualizados.</h3>
              <p>Nota, número de avaliações, endereço e contatos direto dos mapas. Nada inventado.</p>
              
              <div className="hp-nums" aria-hidden><div><b>4.344</b><span>usuários cadastrados</span></div><div><b>5.937</b><span>buscas realizadas</span></div><div><b>34.201</b><span>empresas encontradas</span></div><div><b>14.193</b><span>ainda sem site</span></div></div>
            </div>
            <div className="reveal hp-b hp-b4">
              <small>Agência</small><h3>Exporta tudo pra Excel.</h3>
              <p>Baixe a lista com nome, telefone, nota e endereço pra montar sua planilha de prospecção ou dividir com a equipe.</p>
              <div className="hp-planilha" aria-hidden>
                <div className="cab"><span>Empresa</span><span>WhatsApp</span><span>Nota</span></div>
                <div><span>Pizzaria do Zé</span><span>(11) 9…</span><span>4,9</span></div>
                <div><span>Clínica Sorriso</span><span>(21) 9…</span><span>4,8</span></div>
                <div><span>Auto Lopes</span><span>(13) 9…</span><span>4,7</span></div>
              </div>
            </div>
            <div className="reveal hp-b hp-b5">
              <div><small>Velocidade</small><h3>Resultado em segundos.</h3><p>Escolha o serviço e a cidade, ou o Brasil inteiro, e a lista sai pronta.</p></div>
              <div className="hp-vel" aria-hidden><div className="barra"><i /></div><span>32 empresas encontradas</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Depoimentos */}
      <section className="hp-sec">
        <div className="hp-wrap">
          <div className="reveal hp-sec-head"><span className="hp-label">Quem usa</span><h2 className="hp-h2">Resultado de verdade,<br /><span className="hp-rosa">nos comentários.</span></h2></div>
          <div className="hp-depo">
            {[
              { name: 'Tunico', role: 'comentário no TikTok', color: '#e879a0', text: 'valeu mn salvou já vendi 3 sites de 100 hj', ago: '19 curtidas' },
              { name: 'vemobabado', role: 'comentário no Instagram', color: '#f59e0b', text: 'mano incrível fui testar e no primeiro restaurante já vendi um site por 120 reais com domínio', ago: 'há 1 dia' },
              { name: 'Usuário Freelancer', role: 'avaliação na plataforma', color: '#a855f7', text: 'Super bom. Muito fácil de fechar vendas.', ago: 'há 2 semanas' },
            ].map(t => (
              <div key={t.name} className="reveal hp-com">
                <div className="hp-av" style={{ background: t.color }}>{t.name[0].toUpperCase()}</div>
                <div><div className="hp-com-h"><b>{t.name}</b><span>{t.role}</span></div><p>{t.text}</p><small>{t.ago} · ★★★★★</small></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curso */}
      <section id="curso" className="hp-sec hp-curso">
        <div className="reveal hp-wrap hp-curso-g">
          <div>
            <span className="hp-label">Novo curso</span>
            <h2 className="hp-h2">Ainda não sabe<br /><span className="hp-rosa">criar o site?</span></h2>
            <p className="hp-lead hp-curso-p">São 10 aulas: criar o site com inteligência artificial, publicar, achar o cliente e fechar a venda. Pelo celular ou pelo computador, sem programar.</p>
            <a href="/curso" className="btn-primary hp-cta">Ver o curso →</a>
            <p className="hp-curso-n">3 aulas grátis. O curso completo custa R$ 9,90, uma vez só.</p>
          </div>
          <a href="/curso" className="hp-curso-f" aria-label="Ver o curso">
            <img className="d" src="/curso-loja.webp" alt="Site de uma loja de roupas, exemplo do curso" width={1300} height={813} loading="lazy" />
            <img className="m" src="/curso-hamburgueria.webp" alt="Site de uma hamburgueria no celular, exemplo do curso" width={620} height={1342} loading="lazy" />
          </a>
        </div>
      </section>

      <PricingSection onGetStarted={() => setQuizOpen(true)} />

      {/* Chamada final */}
      <section className="hp-final">
        <div className="reveal hp-wrap" style={{ textAlign: 'center' }}>
          <img src="/logo.png" alt="" width={72} height={72} style={{ margin: '0 auto 18px' }} />
          <h2 className="hp-h2" style={{ marginBottom: 14 }}>Seu próximo cliente<br /><span className="hp-rosa">já existe. Só falta achar.</span></h2>
          <p className="hp-lead" style={{ margin: '0 auto 28px' }}>Crie sua conta grátis e veja como funciona.</p>
          <Link href="/signup" className="btn-primary hp-cta">Criar conta grátis →</Link>
        </div>
      </section>

      {/* Newsletter */}
      <section style={{ padding: '80px 24px', background: '#0f0f1a' }}>
        <div className="reveal" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: -1, marginBottom: 10 }}>Novidades e dicas de prospecção.</h2>
          <p style={{ color: 'rgba(255,255,255,.45)', marginBottom: 28, fontSize: '.9rem' }}>Receba dicas de vendas e atualizações do Honk Ponk. Sem spam.</p>
          <form action="https://api.web3forms.com/submit" method="POST" style={{ display: 'flex', gap: 10 }}>
            <input type="hidden" name="access_key" value="886d635d-f949-4a6d-b349-e11fdfa5463f" />
            <input type="email" name="email" required placeholder="seu@email.com" style={{ flex: 1, minWidth: 0, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '13px 18px', color: '#fff', fontSize: '.95rem', fontFamily: 'inherit', outline: 'none' }} />
            <button type="submit" className="btn-primary" style={{ background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 22px', fontSize: '.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>Inscrever →</button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(248,182,200,0.1)', padding: '32px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
          <Image src="/logo.png" alt="Honk Ponk" width={28} height={28} style={{ objectFit: 'contain', borderRadius: 6 }} />
          <span style={{ fontWeight: 800, fontSize: '1rem' }}>Honk <em style={{ color: '#e879a0', fontStyle: 'normal' }}>Ponk</em></span>
        </div>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <a href="/curso" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Curso</a>
          <Link href="/termos" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Termos de Uso</Link>
          <Link href="/privacidade" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Privacidade</Link>
          <a href="mailto:honkponkoficial@gmail.com" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Contato</a>
          <Link href="/dashboard" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Dashboard</Link>
        </div>
        <p style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.2)' }}>© {new Date().getFullYear()} Honk Ponk. Todos os direitos reservados.</p>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes ticker { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .reveal { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
        .reveal.visible { opacity: 1; transform: translateY(0); }

        .hp-wrap{max-width:1240px;margin:0 auto;position:relative;z-index:1}
        .hp-dot{width:7px;height:7px;border-radius:50%;background:#e879a0;display:inline-block;box-shadow:0 0 0 4px rgba(232,121,160,.18);animation:blink 2s ease-in-out infinite}
        .hp-rosa{background:linear-gradient(135deg,#f8b6c8,#e879a0 45%,#c2185b);-webkit-background-clip:text;background-clip:text;color:transparent}
        .hp-cta{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff;border:none;border-radius:14px;padding:16px 28px;font-size:1rem;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 14px 40px rgba(232,121,160,.35),inset 0 1px 0 rgba(255,255,255,.25)}
        .hp-radar-wrap{position:relative}
        .hp-radar{position:relative;height:470px;border-radius:24px;overflow:hidden;background:radial-gradient(ellipse 70% 60% at 50% 45%,rgba(232,121,160,.14),transparent 70%),#14111f;border:1px solid rgba(248,182,200,.18);box-shadow:0 40px 100px rgba(0,0,0,.55)}
        .hp-radar-map{position:absolute;inset:0;opacity:0;will-change:opacity,transform;transition:opacity 1.1s cubic-bezier(.65,0,.35,1),transform 1.3s cubic-bezier(.65,0,.35,1)}
        .hp-radar-a{transform:scale(2.4)}
        .hp-radar-b{transform:scale(.55)}
        .hp-radar.pronto .hp-radar-map.frente{opacity:1;z-index:1;transform:none}
        .hp-alvo{width:14px;height:14px}
        .hp-alvo span{position:absolute;inset:0;border-radius:50%;border:2px solid #fff;animation:hpAlvo 1.6s ease-out infinite}
        .hp-alvo span+span{animation-delay:.8s;border-color:#e879a0}
        @keyframes hpAlvo{from{transform:scale(.6);opacity:1}to{transform:scale(3.2);opacity:0}}
        .hp-radar-vinheta{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse 85% 80% at 50% 50%,transparent 60%,rgba(20,17,31,.75)),linear-gradient(to bottom,rgba(20,17,31,.55),transparent 22%)}
        .hp-radar-chip{position:absolute;top:16px;left:16px;z-index:3;display:flex;align-items:center;gap:9px;padding:8px 14px;border-radius:99px;background:rgba(20,17,31,.92);border:1px solid rgba(255,255,255,.1);font-size:.78rem;font-weight:700}
        .hp-radar-cred{position:absolute;right:12px;bottom:8px;z-index:3;font-size:.6rem;color:rgba(255,255,255,.3)}
        .hp-pino{width:30px;height:40px}
        .hp-pino-svg{animation:hpCai .55s cubic-bezier(.25,1.5,.45,1) var(--d) both;transform-origin:50% 100%;will-change:transform}
        .hp-pino-svg svg{display:block}
        .hp-pino-sombra{position:absolute;left:50%;bottom:-4px;width:16px;height:6px;margin-left:-8px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent);animation:hpSombra .55s ease var(--d) both}
        .hp-pino-on .hp-pino-svg svg{transform:scale(1.25);transform-origin:50% 100%}
        @keyframes hpCai{from{transform:translateY(-60px);opacity:0}60%{opacity:1}to{transform:none;opacity:1}}
        @keyframes hpSombra{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}
        .hp-balao{position:absolute;bottom:58px;left:50%;transform:translateX(-50%);white-space:nowrap;display:flex;align-items:center;gap:11px;padding:10px 10px 10px 10px;border-radius:16px;background:#17141f;border:1px solid rgba(255,255,255,.1);box-shadow:0 12px 28px rgba(0,0,0,.5);animation:hpBalao .45s cubic-bezier(.2,1.3,.4,1) .45s both}
        .hp-balao:after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:10px;margin-left:-5px;background:#17141f;border-right:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1);transform:rotate(45deg)}
        .hp-balao-av{width:34px;height:34px;border-radius:10px;border:1px solid;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:800}
        .hp-balao-txt b{display:block;font-size:.8rem;font-weight:700;color:#fff;letter-spacing:-.01em}
        .hp-balao-txt span{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:.66rem;font-weight:600}
        .hp-balao-txt em{font-style:normal;color:#fbbf24}
        .hp-balao-txt small{color:rgba(255,255,255,.35);font-size:.64rem}
        .hp-balao-txt u{width:3px;height:3px;border-radius:50%;background:rgba(255,255,255,.25);margin:0 2px}
        .hp-balao-txt strong{color:#f08fb3;font-weight:600}
        .hp-balao i{width:32px;height:32px;border-radius:10px;background:#1fae55;color:#fff;display:flex;align-items:center;justify-content:center;margin-left:4px}
        .hp-balao i svg{display:block}
        @keyframes hpBalao{from{opacity:0;transform:translate(-50%,8px) scale(.92)}to{opacity:1;transform:translate(-50%,0)}}
        .hp-sec{padding:110px 24px;background:#0f0f1a;position:relative;overflow-x:clip}
        .hp-sec-alt{background:linear-gradient(180deg,#0f0f1a,#14111f 40%,#0f0f1a)}
        .hp-sec-head{margin-bottom:56px;max-width:720px}
        .hp-label{display:inline-block;font-size:.74rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#e879a0;margin-bottom:16px}
        .hp-h2{font-size:clamp(2rem,4.4vw,3.2rem);font-weight:900;letter-spacing:-.04em;line-height:1.05}
        .hp-linha{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-top:1px solid rgba(255,255,255,.1)}
        .hp-passo{padding:34px 30px 10px 0;position:relative}
        .hp-passo:before{content:"";position:absolute;top:-5px;left:0;width:9px;height:9px;border-radius:50%;background:#e879a0;box-shadow:0 0 0 6px rgba(232,121,160,.15)}
        .hp-passo em{font-style:normal;font-size:3.4rem;font-weight:900;letter-spacing:-.05em;color:rgba(232,121,160,.25);line-height:1}
        .hp-passo h3{font-size:1.2rem;font-weight:800;margin:14px 0 8px;letter-spacing:-.02em}
        .hp-passo p{font-size:.92rem;color:rgba(255,255,255,.5);line-height:1.65;max-width:300px}
        .hp-bento{position:relative;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;isolation:isolate}
        .hp-blob{position:absolute;border-radius:50%;filter:blur(70px);z-index:-1;pointer-events:none;opacity:.18}
        .hp-blob1{width:420px;height:420px;left:-60px;top:-40px;background:#c2185b}
        .hp-blob2{width:360px;height:360px;right:-40px;top:30%;background:#7c3aed}
        .hp-blob3{width:300px;height:300px;left:40%;bottom:-80px;background:#f59e0b}
        .hp-b{position:relative;overflow:hidden;border-radius:26px;padding:28px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.025) 55%);border:1px solid rgba(255,255,255,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.04),0 20px 50px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%);transition:transform .35s cubic-bezier(.2,.8,.2,1),border-color .35s}
        .hp-b::before{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(420px circle at var(--mx,30%) var(--my,0%),rgba(255,255,255,.13),transparent 45%);pointer-events:none;transition:opacity .3s}
        .hp-b::after{content:"";position:absolute;left:8%;right:8%;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);opacity:.6;pointer-events:none}
        .hp-b:hover{transform:translateY(-4px);border-color:rgba(248,182,200,.35)}
        .hp-b>*{position:relative}
        .hp-zap small{display:block;text-align:right;font-size:.7rem;color:#53bdeb;margin-top:4px}
        .hp-filtro{margin-top:18px;display:grid;gap:8px}
        .hp-filtro div{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-size:.85rem}
        .hp-filtro em{font-style:normal;font-size:.72rem;font-weight:800;padding:4px 9px;border-radius:99px;background:rgba(232,121,160,.18);color:#f8b6c8}
        .hp-filtro em.tem{background:rgba(255,255,255,.08);color:rgba(255,255,255,.45)}
        .hp-filtro .sai{animation:hpSai 5s ease-in-out infinite}
        @keyframes hpSai{0%,30%{opacity:1;max-height:50px;transform:none}45%,85%{opacity:0;max-height:0;padding-block:0;margin-top:-8px;border-width:0;transform:translateX(30px)}100%{opacity:1;max-height:50px;transform:none}}
        .hp-canais{display:flex;gap:6px;flex-wrap:wrap;margin-top:16px}
        .hp-canais span{font-size:.72rem;font-weight:800;padding:6px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.12)}
        .hp-canais .wa{background:rgba(37,211,102,.16);color:#86efac}.hp-canais .ig{background:rgba(225,48,108,.16);color:#f9a8d4}.hp-canais .tel{background:rgba(255,255,255,.07);color:rgba(255,255,255,.7)}
        .hp-digitando{display:inline-flex;gap:4px;margin-top:10px;padding:10px 14px;border-radius:16px 16px 16px 4px;background:rgba(255,255,255,.07)}
        .hp-digitando i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.6);animation:hpPonto 1.2s infinite}
        .hp-digitando i:nth-child(2){animation-delay:.15s}.hp-digitando i:nth-child(3){animation-delay:.3s}
        @keyframes hpPonto{0%,60%,100%{transform:none;opacity:.4}30%{transform:translateY(-4px);opacity:1}}
        .hp-resp{position:relative;height:64px;margin-top:10px}
        .hp-resp>*{position:absolute;left:0;top:0}
        .hp-resp .hp-digitando{margin-top:0;animation:hpTroca1 6s infinite}
        .hp-zap-in{max-width:88%;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.12);border-radius:18px 18px 18px 4px;padding:12px 14px;font-size:.88rem;line-height:1.45;animation:hpTroca2 6s infinite}
        @keyframes hpTroca1{0%,40%{opacity:1}45%,100%{opacity:0}}
        @keyframes hpTroca2{0%,42%{opacity:0;transform:translateY(8px)}50%,100%{opacity:1;transform:none}}
        .hp-fechou{margin-top:18px;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,rgba(74,222,128,.16),rgba(74,222,128,.04));border:1px solid rgba(74,222,128,.3)}
        .hp-fechou b{display:block;color:#86efac;font-size:.95rem}
        .hp-fechou span{font-size:.78rem;color:rgba(255,255,255,.55)}
        .hp-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}
        .hp-nums div{padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
        .hp-nums b{display:block;font-size:1.6rem;font-weight:900;letter-spacing:-.02em}
        .hp-nums span{font-size:.78rem;color:rgba(255,255,255,.55)}
        .hp-mapa{position:relative;height:110px;margin-top:16px;border-radius:16px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 22px),repeating-linear-gradient(90deg,rgba(255,255,255,.04) 0 1px,transparent 1px 22px),rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);overflow:hidden}
        .hp-mapa i{position:absolute;width:10px;height:10px;border-radius:50%;background:#e879a0;box-shadow:0 0 0 0 rgba(232,121,160,.6);animation:hpPin 2.4s infinite}
        @keyframes hpPin{70%{box-shadow:0 0 0 14px rgba(232,121,160,0)}100%{box-shadow:0 0 0 0 rgba(232,121,160,0)}}
        .hp-mapa span{position:absolute;right:10px;bottom:10px;font-size:.72rem;font-weight:800;color:#fbbf24;background:rgba(0,0,0,.45);padding:4px 9px;border-radius:99px}
        .hp-planilha{margin-top:16px;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.1);font-size:.75rem}
        .hp-planilha div{display:grid;grid-template-columns:1.5fr 1fr .6fr;gap:8px;padding:8px 12px;border-top:1px solid rgba(255,255,255,.06);color:rgba(255,255,255,.75)}
        .hp-planilha .cab{background:rgba(33,163,102,.28);color:#bbf7d0;font-weight:800;border-top:0}
        .hp-planilha span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .hp-b5{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
        .hp-vel{flex:1;min-width:240px;max-width:520px}
        .hp-vel .barra{height:10px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}
        .hp-vel .barra i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#e879a0,#c2185b);animation:hpBarra 3.2s cubic-bezier(.2,.8,.2,1) infinite}
        @keyframes hpBarra{0%{width:0}55%,100%{width:100%}}
        .hp-vel span{display:block;margin-top:10px;font-size:.85rem;font-weight:700;color:rgba(255,255,255,.7)}
        @media (max-width:700px){.hp-b{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.03) 55%)}.hp-blob{filter:blur(50px)}}
        @media (prefers-reduced-motion:reduce){.hp-resp .hp-digitando{display:none}.hp-zap-in{animation:none;opacity:1}.hp-blob,.hp-filtro .sai,.hp-digitando i,.hp-mapa i,.hp-vel .barra i{animation:none}.hp-vel .barra i{width:100%}}
        .hp-b small{font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#e879a0}
        .hp-b h3{font-size:1.35rem;font-weight:900;letter-spacing:-.03em;margin:12px 0 10px;line-height:1.15}
        .hp-b p{font-size:.9rem;color:rgba(255,255,255,.55);line-height:1.6}
        .hp-b1{grid-column:span 4}
        .hp-b2{grid-column:span 2;grid-row:span 2}
        .hp-b3,.hp-b4{grid-column:span 2}
        .hp-b5{grid-column:span 6}
        .hp-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
        .hp-tags span{font-size:.75rem;font-weight:700;padding:7px 12px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:rgba(255,255,255,.6)}
        .hp-tags span.on{background:#e879a0;border-color:#e879a0;color:#fff}
        .hp-zap{margin-top:18px;background:#005c4b;border-radius:18px 18px 18px 4px;padding:14px 16px;font-size:.88rem;line-height:1.5}
        .hp-depo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
        .hp-com{display:flex;gap:14px;padding:22px;border-radius:22px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}
        .hp-av{width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900}
        .hp-com-h b{font-size:.9rem;margin-right:8px}
        .hp-com-h span{font-size:.72rem;color:rgba(255,255,255,.4)}
        .hp-com p{font-size:.95rem;line-height:1.55;margin:6px 0 8px;color:rgba(255,255,255,.85)}
        .hp-com small{font-size:.72rem;color:#fbbf24}
        .hp-novo{position:relative;display:flex;align-items:center;max-width:500px;min-height:112px;padding:18px 18px 18px 118px;margin-bottom:32px;border-radius:22px;overflow:hidden;background:linear-gradient(100deg,#fff 30%,#ffd9e5);color:#1a0d16;text-decoration:none;box-shadow:0 18px 50px rgba(232,121,160,.38);transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s}
        .hp-novo img{position:absolute;left:18px;top:16px;width:82px;height:auto;border-radius:12px;border:3px solid #1a0d16;transform:rotate(-5deg);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
        .hp-novo-t{flex:1;min-width:0;display:grid;gap:5px}
        .hp-novo em{font-style:normal;font-size:.8rem;font-weight:800;color:#c2185b}
        .hp-novo strong{font-size:1.28rem;font-weight:900;letter-spacing:-.035em;line-height:1.1}
        .hp-novo small{font-size:.86rem;font-weight:500;color:#5a4250}
        .hp-novo i{flex:none;display:grid;place-items:center;width:46px;height:46px;margin-left:12px;border-radius:50%;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff}
        .hp-novo i svg{animation:hpSeta 1.8s ease-in-out infinite}
        @keyframes hpSeta{0%,60%,100%{transform:none}30%{transform:translateX(5px)}}
        .hp-novo:hover{transform:translateY(-3px);box-shadow:0 26px 60px rgba(232,121,160,.5)}
        .hp-novo:hover img{transform:rotate(-2deg) translateY(-8px)}
        @media (max-width:420px){.hp-novo{padding:16px 14px 16px 100px;margin-bottom:28px}.hp-novo img{left:13px;width:74px}.hp-novo strong{font-size:1.14rem}.hp-novo small{font-size:.78rem;letter-spacing:-.01em}.hp-novo i{width:40px;height:40px;margin-left:8px}}
        @media (prefers-reduced-motion:reduce){.hp-novo i svg{animation:none}}
        .hp-curso{overflow:hidden;background:radial-gradient(ellipse 50% 70% at 78% 50%,rgba(194,24,91,.2),transparent 70%),#0f0f1a}
        .hp-curso-g{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:64px;align-items:center}
        .hp-curso-p{font-size:1.05rem;line-height:1.7;color:rgba(255,255,255,.65);margin:20px 0 28px;max-width:460px}
        .hp-curso .hp-cta{text-decoration:none}
        .hp-curso-n{margin-top:16px;font-size:.88rem;color:rgba(255,255,255,.6)}
        .hp-curso-f{position:relative;display:block;padding-bottom:9%}
        .hp-curso-f img{display:block;height:auto;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
        .hp-curso-f .d{width:118%;max-width:none;border-radius:18px;box-shadow:0 40px 90px rgba(0,0,0,.55)}
        .hp-curso-f .m{position:absolute;left:3%;bottom:0;width:26%;border-radius:20px;border:5px solid #0b0b13;box-shadow:0 30px 60px rgba(0,0,0,.6)}
        .hp-curso-f:hover .d{transform:translateX(-14px)}
        .hp-curso-f:hover .m{transform:translateY(-12px)}
        .hp-final{padding:110px 24px;background:radial-gradient(ellipse 60% 70% at 50% 100%,rgba(232,121,160,.18),transparent 70%),#0f0f1a}
        @media (max-width:900px){
          .hp-radar{height:380px}
          .hp-linha,.hp-depo{grid-template-columns:minmax(0,1fr)}
          .hp-passo{padding:30px 0 10px}
          .hp-bento{grid-template-columns:minmax(0,1fr)}
          .hp-curso-g{grid-template-columns:minmax(0,1fr);gap:44px}
          .hp-curso-f .m{left:3%;width:28%}
          .hp-b1,.hp-b2,.hp-b3,.hp-b4,.hp-b5{grid-column:auto;grid-row:auto}
        }
      ` }} />

    </>
  )
}
