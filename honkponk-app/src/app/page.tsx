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
      <section className="hp-hero">
        <div className="hp-hero-bg" aria-hidden><img src="/cidade.jpg" alt="" className="cidade-fundo" /><span /></div>
        <div className="hp-wrap hp-hero-grid">
          <div className="reveal">
            <div className="hp-kicker"><span className="hp-dot" />Prospecção com dados reais</div>
            <h1 className="hp-h1">Encontre clientes<br /><span className="hp-rosa">antes da concorrência.</span></h1>
            <p className="hp-lead">Você escolhe o serviço e a cidade. O Honk Ponk fareja os negócios que precisam de você e entrega WhatsApp, Instagram e telefone, com a mensagem pronta.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button onClick={() => setQuizOpen(true)} className="btn-primary hp-cta">Buscar leads agora <span aria-hidden>→</span></button>
              <a href="#como-funciona" className="btn-ghost hp-ghost">Como funciona</a>
            </div>
            <div className="hp-stats">
              {[['2.800+', 'usuários'], ['5.000+', 'buscas'], ['20 mil+', 'locais farejados']].map(([n, l]) => (
                <div key={l}><b>{n}</b><span>{l}</span></div>
              ))}
            </div>
          </div>
          <div className="reveal hp-painel" aria-hidden>
            <div className="hp-painel-top"><img src="/logo.png" alt="" width={26} height={26} /><b>Honk Ponk</b><span>/ radar de prospecção</span><i className="hp-live"><span className="hp-dot" />farejando</i></div>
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
          <div className="hp-bento">
            <div className="reveal hp-b hp-b1">
              <small>Filtro inteligente</small>
              <h3>Só aparece quem precisa do seu serviço.</h3>
              <p>Vende site? Some quem já tem. Vende tráfego? Aparece quem tem pouca presença online.</p>
              <div className="hp-tags"><span className="on">sem site</span><span>poucas avaliações</span><span>presença fraca</span></div>
            </div>
            <div className="reveal hp-b hp-b2">
              <small>Contato pronto</small>
              <h3>WhatsApp, Instagram e telefone.</h3>
              <div className="hp-zap">Oi! Vi que a barbearia ainda não tem site. Posso te mostrar uma ideia? 🙂</div>
            </div>
            <div className="reveal hp-b hp-b3"><small>Dados reais</small><h3>Negócios de verdade, atualizados.</h3></div>
            <div className="reveal hp-b hp-b4"><small>Agência</small><h3>Exporta tudo pra Excel.</h3></div>
            <div className="reveal hp-b hp-b5"><small>Velocidade</small><h3>Resultado em segundos.</h3></div>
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

      <PricingSection onGetStarted={() => setQuizOpen(true)} />

      {/* Chamada final */}
      <section className="hp-final">
        <div className="reveal hp-wrap" style={{ textAlign: 'center' }}>
          <img src="/logo.png" alt="" width={72} height={72} style={{ margin: '0 auto 18px' }} />
          <h2 className="hp-h2" style={{ marginBottom: 14 }}>Seu próximo cliente<br /><span className="hp-rosa">já existe. Só falta achar.</span></h2>
          <p className="hp-lead" style={{ margin: '0 auto 28px' }}>Faça uma busca grátis e veja empresas reais agora.</p>
          <button onClick={() => setQuizOpen(true)} className="btn-primary hp-cta">Farejar clientes grátis →</button>
        </div>
      </section>

      {/* Newsletter */}
      <section style={{ padding: '80px 24px', background: '#0f0f1a' }}>
        <div className="reveal" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: -1, marginBottom: 10 }}>Novidades e dicas de prospecção.</h2>
          <p style={{ color: 'rgba(255,255,255,.45)', marginBottom: 28, fontSize: '.9rem' }}>Receba dicas de vendas e atualizações do Honk Ponk. Sem spam.</p>
          <form action="https://api.web3forms.com/submit" method="POST" style={{ display: 'flex', gap: 10 }}>
            <input type="hidden" name="access_key" value="886d635d-f949-4a6d-b349-e11fdfa5463f" />
            <input type="email" name="email" required placeholder="seu@email.com" style={{ flex: 1, background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '13px 18px', color: '#fff', fontSize: '.95rem', fontFamily: 'inherit', outline: 'none' }} />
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
          <Link href="/termos" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Termos de Uso</Link>
          <Link href="/privacidade" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Privacidade</Link>
          <a href="mailto:honkponkoficial@gmail.com" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Contato</a>
          <Link href="/dashboard" style={{ color: 'rgba(255,255,255,.35)', fontSize: '.8rem', textDecoration: 'none' }}>Dashboard</Link>
        </div>
        <p style={{ fontSize: '.75rem', color: 'rgba(255,255,255,.2)' }}>© {new Date().getFullYear()} Honk Ponk. Todos os direitos reservados.</p>
      </footer>

      <style>{`
        @keyframes ticker { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .reveal { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
        .reveal.visible { opacity: 1; transform: translateY(0); }

        .hp-wrap{max-width:1240px;margin:0 auto;position:relative;z-index:1}
        .hp-hero{min-height:100vh;display:flex;align-items:center;padding:110px 24px 70px;position:relative;overflow:hidden}
        .hp-hero-bg{position:absolute;inset:0;pointer-events:none}
        .hp-hero-bg span{position:absolute;inset:0;background:linear-gradient(to top,#0f0f1a 2%,rgba(15,15,26,.8) 30%,rgba(15,15,26,.55) 70%,rgba(15,15,26,.8)),radial-gradient(ellipse 60% 50% at 75% 40%,rgba(232,121,160,.16),transparent 70%)}
        .hp-hero-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.25fr);gap:48px;align-items:center;width:100%}
        .hp-kicker{display:inline-flex;align-items:center;gap:8px;font-size:.76rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#f8b6c8;margin-bottom:22px}
        .hp-dot{width:7px;height:7px;border-radius:50%;background:#e879a0;display:inline-block;box-shadow:0 0 0 4px rgba(232,121,160,.18);animation:blink 2s ease-in-out infinite}
        .hp-h1{font-size:clamp(2.4rem,4.2vw,3.5rem);font-weight:900;line-height:1.02;letter-spacing:-.045em;margin-bottom:22px}
        .hp-rosa{background:linear-gradient(135deg,#f8b6c8,#e879a0 45%,#c2185b);-webkit-background-clip:text;background-clip:text;color:transparent}
        .hp-lead{font-size:1.08rem;color:rgba(255,255,255,.62);line-height:1.7;max-width:520px;margin-bottom:32px}
        .hp-cta{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff;border:none;border-radius:14px;padding:16px 28px;font-size:1rem;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 14px 40px rgba(232,121,160,.35),inset 0 1px 0 rgba(255,255,255,.25)}
        .hp-ghost{display:inline-flex;align-items:center;color:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:16px 26px;font-size:1rem;font-weight:700;text-decoration:none}
        .hp-stats{display:flex;gap:34px;margin-top:44px;padding-top:26px;border-top:1px solid rgba(255,255,255,.08)}
        .hp-stats b{display:block;font-size:1.7rem;font-weight:900;letter-spacing:-.03em}
        .hp-stats span{font-size:.78rem;color:rgba(255,255,255,.45)}
        .hp-painel{background:linear-gradient(180deg,rgba(28,22,40,.92),rgba(17,14,26,.96));border:1px solid rgba(232,121,160,.25);border-radius:24px;overflow:hidden;box-shadow:0 50px 120px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.03) inset}
        .hp-painel-top{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.07);font-size:.82rem}
        .hp-painel-top span{color:rgba(255,255,255,.35)}
        .hp-live{margin-left:auto;display:flex;align-items:center;gap:7px;font-style:normal;font-size:.7rem;font-weight:700;color:#4ade80}
        .hp-live .hp-dot{background:#4ade80;box-shadow:0 0 0 4px rgba(74,222,128,.15)}
        .hp-painel-body{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.5fr)}
        .hp-step b{animation:pageIn .4s ease both}
        .hp-steps{padding:16px;display:flex;flex-direction:column;gap:10px;border-right:1px solid rgba(255,255,255,.06)}
        .hp-step{display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06)}
        .hp-step em{font-style:normal;font-size:.7rem;font-weight:900;color:#e879a0;letter-spacing:.06em}
        .hp-step small{display:block;font-size:.62rem;color:rgba(255,255,255,.4);text-transform:uppercase;letter-spacing:.08em}
        .hp-step b{font-size:.82rem}
        .hp-step-cta{margin-top:auto;text-align:center;padding:12px;border-radius:14px;background:linear-gradient(135deg,#e879a0,#c2185b);font-weight:800;font-size:.82rem}
        .hp-mapa{position:relative;min-height:440px;background:#100e19;overflow:hidden}
        .hp-mapa-gl{position:absolute;inset:0;opacity:0;transition:opacity 1s}
        .hp-mapa-gl.on{opacity:1}
        .hp-mapa-vinheta{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 75% 70% at 50% 45%,transparent 55%,rgba(16,14,25,.85)),linear-gradient(to top,rgba(16,14,25,.7),transparent 30%)}
        .hp-mapa .maplibregl-ctrl-attrib{background:rgba(16,14,25,.6)!important;font-size:9px}
        .hp-mapa .maplibregl-ctrl-attrib a{color:rgba(255,255,255,.4)!important}
        .hp-mapa .maplibregl-ctrl-attrib-button{filter:invert(1);opacity:.4}
        .hp-cap{width:12px;height:12px}
        .hp-cap i,.hp-lp b i{position:absolute;inset:0;border-radius:50%;background:#e879a0;box-shadow:0 0 12px #e879a0}
        .hp-cap span,.hp-lp b span{position:absolute;inset:0;border-radius:50%;border:2px solid #e879a0;animation:hpPulso 2.2s ease-out infinite}
        @keyframes hpPulso{from{transform:scale(1);opacity:.9}to{transform:scale(4.5);opacity:0}}
        .hp-lp{width:14px;height:14px}
        .hp-lp b{position:absolute;inset:0;animation:hpCai .45s cubic-bezier(.2,1.6,.4,1) both}
        .hp-lp b i{background:#fff;border:3px solid #e879a0}
        .hp-lp-on b i{background:#4ade80;border-color:#fff;box-shadow:0 0 18px #4ade80}
        .hp-lp-on b span{border-color:#4ade80}
        @keyframes hpCai{from{transform:translateY(-26px) scale(.4);opacity:0}to{transform:none;opacity:1}}
        .hp-lead-card{position:absolute;left:14px;right:14px;bottom:30px;z-index:2;opacity:0;transform:translateY(12px);transition:opacity .5s,transform .5s;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(20,16,30,.92);border:1px solid rgba(232,121,160,.3);font-size:.78rem;}
        .hp-lead-card.on{opacity:1;transform:none}
        .hp-lead-card small{display:block;color:#fb923c;font-size:.66rem;font-weight:700}
        .hp-lead-card i{margin-left:auto;font-style:normal;font-size:.68rem;font-weight:800;background:#25d366;border-radius:99px;padding:6px 10px}
        .hp-ic{width:34px;height:34px;border-radius:10px;background:rgba(232,121,160,.15);display:flex;align-items:center;justify-content:center}
        .hp-count{position:absolute;top:14px;right:14px;z-index:2;transition:border-color .4s;padding:8px 12px;border-radius:12px;background:rgba(20,16,30,.9);border:1px solid rgba(255,255,255,.08);text-align:right}
        .hp-count b{display:block;font-size:1.3rem;font-weight:900;color:#e879a0;line-height:1}
        .hp-count span{font-size:.62rem;color:rgba(255,255,255,.5)}
        .hp-sec{padding:110px 24px;background:#0f0f1a;position:relative}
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
        .hp-bento{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}
        .hp-b{border-radius:24px;padding:28px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);transition:transform .25s,border-color .25s}
        .hp-b:hover{transform:translateY(-3px);border-color:rgba(232,121,160,.35)}
        .hp-b small{font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#e879a0}
        .hp-b h3{font-size:1.35rem;font-weight:900;letter-spacing:-.03em;margin:12px 0 10px;line-height:1.15}
        .hp-b p{font-size:.9rem;color:rgba(255,255,255,.5);line-height:1.6}
        .hp-b1{grid-column:span 4;background:linear-gradient(135deg,rgba(232,121,160,.14),rgba(255,255,255,.03))}
        .hp-b2{grid-column:span 2;grid-row:span 2}
        .hp-b3,.hp-b4{grid-column:span 2}
        .hp-b5{grid-column:span 6}
        .hp-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
        .hp-tags span{font-size:.75rem;font-weight:700;padding:7px 12px;border-radius:99px;background:rgba(255,255,255,.06);color:rgba(255,255,255,.55)}
        .hp-tags span.on{background:#e879a0;color:#fff}
        .hp-zap{margin-top:18px;background:#005c4b;border-radius:18px 18px 18px 4px;padding:14px 16px;font-size:.88rem;line-height:1.5}
        .hp-depo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
        .hp-com{display:flex;gap:14px;padding:22px;border-radius:22px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}
        .hp-av{width:42px;height:42px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900}
        .hp-com-h b{font-size:.9rem;margin-right:8px}
        .hp-com-h span{font-size:.72rem;color:rgba(255,255,255,.4)}
        .hp-com p{font-size:.95rem;line-height:1.55;margin:6px 0 8px;color:rgba(255,255,255,.85)}
        .hp-com small{font-size:.72rem;color:#fbbf24}
        .hp-final{padding:110px 24px;background:radial-gradient(ellipse 60% 70% at 50% 100%,rgba(232,121,160,.18),transparent 70%),#0f0f1a}
        @media (max-width:900px){
          .hp-hero-grid{grid-template-columns:minmax(0,1fr)}
          .hp-linha,.hp-depo{grid-template-columns:minmax(0,1fr)}
          .hp-passo{padding:30px 0 10px}
          .hp-bento{grid-template-columns:minmax(0,1fr)}
          .hp-b1,.hp-b2,.hp-b3,.hp-b4,.hp-b5{grid-column:auto;grid-row:auto}
          .hp-painel-body{grid-template-columns:minmax(0,1fr)}
          .hp-steps{border-right:none;border-bottom:1px solid rgba(255,255,255,.06)}
          .hp-mapa{min-height:360px;order:-1}
          .hp-stats{gap:22px}
        }
      `}</style>

    </>
  )
}
