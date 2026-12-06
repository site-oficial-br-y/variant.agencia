'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { PLANS, formatPrice, getRemainingSearches } from '@/lib/plans'
import type { Plan } from '@/lib/plans'
import type { User } from '@supabase/supabase-js'
import { QuizOverlay } from '@/components/QuizOverlay'
import { SearchResults } from '@/components/SearchResults'
import { DemoResults } from '@/components/DemoResults'
import { AmostraResults } from '@/components/AmostraResults'
import { SEGMENT_NAMES, SERVICE_META } from '@/lib/search'

interface Profile { id: string; email: string; plan: Plan; searches_today: number; searches_reset_at: string; team_owner_id?: string | null; honk_coins?: number }
interface TeamMember { id: string; owner_id: string; member_email: string; status: string }
interface QuizData { service: string; city: string; segment: string; allBrazil: boolean }
interface SearchHistoryItem { id: string; segment: string; service: string | null; location: string; all_brazil: boolean | null; created_at: string }

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `há ${mins} min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'ontem'
  return `há ${days} dias`
}

export function DashboardClient({ user, profile, teamMembers, searchHistory = [] }: { user: User; profile: Profile | null; teamMembers: TeamMember[]; searchHistory?: SearchHistoryItem[] }) {
  const [quizOpen, setQuizOpen] = useState(false)
  const [searchParams, setSearchParams] = useState<QuizData | null>(null)
  const [limitMsg, setLimitMsg] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [members, setMembers] = useState<TeamMember[]>(teamMembers)
  const [inviteEmail, setInviteEmail] = useState('')
  const [teamLoading, setTeamLoading] = useState(false)
  const [teamError, setTeamError] = useState('')
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackRating, setFeedbackRating] = useState(0)
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackSent, setFeedbackSent] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const plan = profile?.plan ?? 'free'
  const planConfig = PLANS[plan]
  const resetAt = profile ? new Date(profile.searches_reset_at) : new Date()
  const todaySearches = new Date() > resetAt ? 0 : (profile?.searches_today ?? 0)
  const initialRemaining = getRemainingSearches(plan, todaySearches)
  const [remaining, setRemaining] = useState(initialRemaining)

  async function handleLogout() {
    setLoggingOut(true)
    await supabase.auth.signOut()
    router.push('/')
  }

  async function handleDeleteAccount() {
    setDeleteLoading(true)
    setDeleteError('')
    try {
      const res = await fetch('/api/account/delete', { method: 'POST' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setDeleteError(data.error || 'Não foi possível excluir a conta. Tente de novo.')
        setDeleteLoading(false)
        return
      }
      await supabase.auth.signOut()
      router.push('/')
    } catch {
      setDeleteError('Não foi possível excluir a conta. Tente de novo.')
      setDeleteLoading(false)
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setTeamError('')
    if (!inviteEmail) return
    setTeamLoading(true)
    try {
      const res = await fetch('/api/team/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerId: user.id, email: inviteEmail }),
      })
      const data = await res.json()
      if (!res.ok) { setTeamError(data.error || 'Erro ao convidar.'); return }
      setMembers(m => [...m, { id: crypto.randomUUID(), owner_id: user.id, member_email: inviteEmail.trim().toLowerCase(), status: 'pending' }])
      setInviteEmail('')
    } catch { setTeamError('Erro de conexão.') }
    finally { setTeamLoading(false) }
  }

  async function handleFeedback() {
    if (feedbackRating === 0 && !feedbackMsg.trim()) return
    setFeedbackLoading(true)
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: feedbackRating, message: feedbackMsg.trim() }),
      })
      if (res.ok) {
        setFeedbackSent(true)
        setTimeout(() => { setFeedbackOpen(false); setFeedbackSent(false); setFeedbackRating(0); setFeedbackMsg('') }, 1800)
      }
    } catch { /* silencioso */ }
    finally { setFeedbackLoading(false) }
  }

  async function handleRemoveMember(memberId: string) {
    setTeamError('')
    setTeamLoading(true)
    try {
      const res = await fetch('/api/team/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerId: user.id, memberId }),
      })
      const data = await res.json()
      if (!res.ok) { setTeamError(data.error || 'Erro ao remover.'); return }
      setMembers(m => m.filter(member => member.id !== memberId))
    } catch { setTeamError('Erro de conexão.') }
    finally { setTeamLoading(false) }
  }

  function handleRepeatSearch(item: SearchHistoryItem) {
    if (!item.service) return
    handleSearch({
      service: item.service,
      segment: item.segment,
      allBrazil: !!item.all_brazil,
      city: item.all_brazil ? '' : item.location,
    })
  }

  function handleSearch(data: QuizData) {
    setQuizOpen(false)
    setSearchParams(data)
    setLimitMsg(false)
    if (remaining !== null) setRemaining(r => (r !== null && r > 0 ? r - 1 : 0))
    setTimeout(() => {
      const el = document.getElementById('dash-results')
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }, 200)
  }

  return (
    <div className="animate-pageFadeIn" style={{ minHeight: '100vh', background: '#0f0f1a', color: '#fff', fontFamily: 'Inter, -apple-system, sans-serif', position: 'relative' }}>

      {/* Fundo quadriculado */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse 100% 100% at 50% 0%, #000 30%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 100% 100% at 50% 0%, #000 30%, transparent 100%)',
      }} />

      {/* Glow rosa sutil no topo */}
      <div style={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 300, background: 'radial-gradient(ellipse at 50% 0%, rgba(232,121,160,.1) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

      <QuizOverlay open={quizOpen} onClose={() => setQuizOpen(false)} onSearch={handleSearch} />

      {/* Nav */}
      <nav className="hp-dn">
        <Link href="/" className="hp-dn-logo">
          <Image src="/logo.png" alt="Honk Ponk" width={28} height={28} style={{ objectFit: 'contain', borderRadius: 6 }} />
          <span>Honk <em>Ponk</em></span>
        </Link>
        <div className="hp-dn-dir">
          <span className="hp-dn-plano">{planConfig.name}</span>
          <a href="/checkout/coins" className="hp-dn-pill" title="Honk Coins">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.2"><circle cx="12" cy="12" r="9" /><path d="M9 9.5c0-1 1.2-1.8 3-1.8s3 .8 3 1.8-1.2 1.6-3 1.9-3 .9-3 1.9 1.2 1.8 3 1.8 3-.8 3-1.8M12 6v1.7M12 16.3V18" /></svg>
            {profile?.honk_coins ?? 0}
          </a>
          <button onClick={() => setFeedbackOpen(true)} className="hp-dn-pill">Feedback</button>
          <button onClick={handleLogout} disabled={loggingOut} className="hp-dn-pill">{loggingOut ? 'Saindo...' : 'Sair'}</button>
        </div>
      </nav>

      {/* Modal de feedback */}
      {feedbackOpen && (
        <div onClick={() => !feedbackLoading && setFeedbackOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#16162a', border: '1px solid rgba(248,182,200,.18)', borderRadius: 20, padding: 32, width: '100%', maxWidth: 420 }}>
            {feedbackSent ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <p style={{ fontSize: '1.05rem', fontWeight: 700, color: '#4ade80' }}>Obrigado pelo feedback!</p>
              </div>
            ) : (
              <>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 6 }}>Deixe seu feedback</h2>
                <p style={{ fontSize: '.82rem', color: 'rgba(255,255,255,.5)', marginBottom: 20 }}>Sua opinião ajuda a melhorar o Honk Ponk.</p>
                <div style={{ display: 'flex', gap: 8, marginBottom: 18, justifyContent: 'center' }}>
                  {[1,2,3,4,5].map(i => (
                    <button key={i} onClick={() => setFeedbackRating(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.8rem', color: i <= feedbackRating ? '#fbbf24' : 'rgba(255,255,255,.2)', padding: 0, lineHeight: 1 }}>★</button>
                  ))}
                </div>
                <textarea value={feedbackMsg} onChange={e => setFeedbackMsg(e.target.value)} placeholder="Conte o que achou, o que faltou, sugestões..." rows={4}
                  style={{ width: '100%', background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '12px 14px', color: '#fff', fontSize: '.9rem', fontFamily: 'inherit', outline: 'none', resize: 'vertical', marginBottom: 18 }} />
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => setFeedbackOpen(false)} style={{ flex: 1, background: 'rgba(255,255,255,.06)', color: 'rgba(255,255,255,.6)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 12, padding: '12px', fontSize: '.9rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
                  <button onClick={handleFeedback} disabled={feedbackLoading || (feedbackRating === 0 && !feedbackMsg.trim())} style={{ flex: 2, background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', border: 'none', borderRadius: 12, padding: '12px', fontSize: '.9rem', fontWeight: 700, cursor: feedbackLoading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: (feedbackLoading || (feedbackRating === 0 && !feedbackMsg.trim())) ? 0.6 : 1 }}>
                    {feedbackLoading ? 'Enviando...' : 'Enviar feedback'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal de exclusão de conta */}
      {deleteOpen && (
        <div onClick={() => !deleteLoading && setDeleteOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 100 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#16162a', border: '1px solid rgba(248,113,113,.25)', borderRadius: 20, padding: 32, width: '100%', maxWidth: 420 }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 6, color: '#fca5a5' }}>Tem certeza que deseja excluir sua conta?</h2>
            <p style={{ fontSize: '.82rem', color: 'rgba(255,255,255,.55)', marginBottom: 22, lineHeight: 1.6 }}>
              Essa ação é permanente. Seu perfil, plano, histórico de buscas e moedas serão apagados e não tem como desfazer.
            </p>
            {deleteError && <p style={{ color: '#fb923c', fontSize: '.8rem', marginBottom: 14 }}>{deleteError}</p>}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { setDeleteOpen(false); setDeleteError('') }} disabled={deleteLoading} style={{ flex: 1, background: 'rgba(255,255,255,.06)', color: 'rgba(255,255,255,.6)', border: '1px solid rgba(255,255,255,.1)', borderRadius: 12, padding: '12px', fontSize: '.9rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Cancelar</button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                style={{ flex: 1, background: '#dc2626', color: '#fff', border: 'none', borderRadius: 12, padding: '12px', fontSize: '.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', opacity: deleteLoading ? 0.6 : 1 }}
              >
                {deleteLoading ? 'Excluindo...' : 'Sim, excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="hp-dc">

        <header className="hp-dh animate-pageIn">
          <div>
            <small>Painel de prospecção</small>
            <h1>Olá, {user.email?.split('@')[0]}</h1>
            <p>Escolha o serviço e a cidade. O Honk Ponk traz quem precisa de você, com contato pronto.</p>
          </div>
          <button onClick={() => setQuizOpen(true)} className="hp-db-primario">Nova busca <span aria-hidden>→</span></button>
        </header>

        <section className="hp-ds animate-pageIn" style={{ animationDelay: '.05s' }}>
          <div className="hp-dcard destaque">
            <small>Plano atual</small>
            <b>{planConfig.name}</b>
            <span>{planConfig.price === 0 ? 'Grátis' : `${formatPrice(planConfig.price)}/mês`}</span>
          </div>
          <div className="hp-dcard">
            <small>Buscas hoje</small>
            <b>{plan === 'free' ? 'Amostra' : remaining === null ? 'Ilimitadas' : remaining}</b>
            <span>{plan === 'free' ? 'Assine pra buscar ao vivo' : remaining === null ? 'Sem limite no seu plano' : `de ${planConfig.searchesPerDay} disponíve${planConfig.searchesPerDay === 1 ? 'l' : 'is'}`}</span>
            {plan !== 'free' && remaining !== null && planConfig.searchesPerDay ? (
              <i className="hp-dbarra"><em style={{ width: `${Math.max(0, Math.min(100, (remaining / planConfig.searchesPerDay) * 100))}%` }} /></i>
            ) : null}
          </div>
          <div className="hp-dcard">
            <small>Honk Coins</small>
            <b>{profile?.honk_coins ?? 0}</b>
            <a href="/checkout/coins">Comprar moedas →</a>
          </div>
          {plan !== 'enterprise' ? (
            <div className="hp-dcard">
              <small>Upgrade</small>
              <b className="menor">Mais buscas e Excel</b>
              <Link href="/#precos">Ver planos →</Link>
            </div>
          ) : (
            <div className="hp-dcard">
              <small>Equipe</small>
              <b>{profile?.team_owner_id ? 'Membro' : `${members.length + 1}/${PLANS.enterprise.maxUsers}`}</b>
              <span>{profile?.team_owner_id ? 'Acesso pelo plano da equipe' : 'pessoas no plano'}</span>
            </div>
          )}
        </section>

        <div className="hp-dgrid">
          <main className="animate-pageIn" style={{ animationDelay: '.1s', minWidth: 0 }}>
            {!searchParams ? (
              <div className="hp-dvazio">
                <div className="hp-dvazio-radar" aria-hidden><span /><span /><span /><i /></div>
                <h2>Nenhuma busca ainda</h2>
                <p>Faça sua primeira busca e veja os leads aparecendo aqui, com WhatsApp, Instagram e telefone.</p>
                <button onClick={() => setQuizOpen(true)} className="hp-db-primario">Começar busca <span aria-hidden>→</span></button>
              </div>
            ) : (
              <div id="dash-results">
                {limitMsg && (
                  <div className="hp-dlimite">
                    <p>Limite de buscas atingido hoje.</p>
                    <Link href="/#precos" className="hp-db-primario pequeno">Fazer upgrade</Link>
                  </div>
                )}
                <div className="hp-dres-topo">
                  <div>
                    <h2>Resultados</h2>
                    <p>{searchParams.allBrazil ? 'Todo o Brasil' : searchParams.city} · {SEGMENT_NAMES[searchParams.segment] || searchParams.segment}{SERVICE_META[searchParams.service] ? ` · ${SERVICE_META[searchParams.service].name}` : ''}</p>
                  </div>
                  <button onClick={() => setQuizOpen(true)} className="hp-dn-pill">Nova busca</button>
                </div>
                {plan === 'free' && !((profile?.honk_coins ?? 0) > 0)
                  ? <AmostraResults key={JSON.stringify(searchParams)} params={searchParams} />
                  : <SearchResults key={JSON.stringify(searchParams)} params={searchParams} userId={user.id} plan={plan} onLimitReached={() => setLimitMsg(true)} />}
              </div>
            )}
          </main>

          <aside className="hp-dlado animate-pageIn" style={{ animationDelay: '.14s' }}>
            {plan !== 'free' && (
              <div className="hp-dbox">
                <div className="hp-dbox-topo"><h3>Minhas buscas</h3><span>{searchHistory.length}</span></div>
                {searchHistory.length > 0 ? (
                  <ul className="hp-dhist">
                    {searchHistory.map(item => {
                      const serviceMeta = item.service ? SERVICE_META[item.service] : null
                      const segmentName = SEGMENT_NAMES[item.segment] || item.segment
                      const location = item.all_brazil ? 'Todo o Brasil' : (item.location || '—')
                      return (
                        <li key={item.id}>
                          <div>
                            <b>{segmentName} · {location}</b>
                            <span>{serviceMeta ? serviceMeta.name : 'Busca'} · {timeAgo(item.created_at)}</span>
                          </div>
                          <button onClick={() => handleRepeatSearch(item)} disabled={!item.service} title="Buscar de novo">↻</button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="hp-dbox-vazio">Suas buscas aparecem aqui pra repetir com um clique.</p>
                )}
              </div>
            )}

            {plan === 'enterprise' && !profile?.team_owner_id && (
              <div className="hp-dbox">
                <div className="hp-dbox-topo"><h3>Equipe</h3><span>{members.length}/{PLANS.enterprise.maxUsers - 1}</span></div>
                <p className="hp-dbox-txt">Adicione até {PLANS.enterprise.maxUsers - 1} pessoas. Elas precisam ter conta com o mesmo e-mail. O plano libera sozinho quando entrarem no painel (não enviamos e-mail de convite).</p>
                <form onSubmit={handleInvite} className="hp-dconvite">
                  <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="email@exemplo.com" disabled={teamLoading || members.length >= PLANS.enterprise.maxUsers - 1} />
                  <button type="submit" disabled={teamLoading || !inviteEmail || members.length >= PLANS.enterprise.maxUsers - 1}>Convidar</button>
                </form>
                {teamError && <p style={{ color: '#fb923c', fontSize: '.78rem', marginTop: 10 }}>{teamError}</p>}
                {members.length > 0 && (
                  <ul className="hp-dmembros">
                    {members.map(member => (
                      <li key={member.id}>
                        <span>{member.member_email}</span>
                        <em className={member.status === 'active' ? 'ativo' : ''} title={member.status === 'active' ? 'Já acessou e está usando o plano Empresa' : 'Aguardando a pessoa entrar no painel com esse e-mail'}>{member.status === 'active' ? 'Ativo' : 'Aguardando'}</em>
                        <button onClick={() => handleRemoveMember(member.id)} disabled={teamLoading} title="Remover">✕</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="hp-dbox">
              <div className="hp-dbox-topo"><h3>Dicas pra fechar</h3></div>
              <ol className="hp-ddicas">
                <li>Chame no WhatsApp no mesmo dia da busca. Quanto antes, maior a chance de resposta.</li>
                <li>Comece pelos <b>leads quentes</b>: nota alta e muitas avaliações.</li>
                <li>Cite algo real do negócio na primeira mensagem.</li>
              </ol>
            </div>
          </aside>
        </div>

        <footer className="hp-dfim">
          <span>{user.email}</span>
          <button onClick={() => setDeleteOpen(true)}>Excluir conta</button>
        </footer>
      </div>

      <style>{`
        .hp-dn{padding:12px 22px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:rgba(15,15,26,.85);backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,.07);position:sticky;top:0;z-index:50}
        .hp-dn-logo{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;font-weight:800;font-size:1.05rem}
        .hp-dn-logo em{color:#e879a0;font-style:normal}
        .hp-dn-dir{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
        .hp-dn-plano{height:32px;display:inline-flex;align-items:center;padding:0 12px;border-radius:99px;background:rgba(232,121,160,.12);border:1px solid rgba(232,121,160,.3);color:#f8b6c8;font-size:.74rem;font-weight:800}
        .hp-dn-pill{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 12px;border-radius:99px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);color:rgba(255,255,255,.7);font-size:.76rem;font-weight:700;cursor:pointer;font-family:inherit;text-decoration:none;transition:border-color .2s,color .2s}
        .hp-dn-pill:hover{border-color:rgba(232,121,160,.4);color:#fff}
        .hp-dc{max-width:1120px;margin:0 auto;padding:34px 20px 40px;position:relative;z-index:1}
        .hp-dh{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;margin-bottom:24px}
        .hp-dh small,.hp-dcard small{font-size:.64rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#e879a0}
        .hp-dh h1{font-size:clamp(1.7rem,3.4vw,2.3rem);font-weight:900;letter-spacing:-.04em;margin:6px 0 6px}
        .hp-dh p{font-size:.88rem;color:rgba(255,255,255,.45);max-width:520px}
        .hp-db-primario{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff;border:none;border-radius:12px;padding:13px 22px;font-size:.92rem;font-weight:800;cursor:pointer;font-family:inherit;text-decoration:none;box-shadow:0 10px 30px rgba(232,121,160,.3),inset 0 1px 0 rgba(255,255,255,.2);transition:transform .2s}
        .hp-db-primario:hover{transform:translateY(-2px)}
        .hp-db-primario.pequeno{padding:8px 14px;font-size:.78rem}
        .hp-ds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:28px}
        .hp-dcard{padding:18px;border-radius:16px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:4px;min-width:0}
        .hp-dcard.destaque{background:linear-gradient(135deg,rgba(232,121,160,.16),rgba(194,24,91,.05));border-color:rgba(232,121,160,.3)}
        .hp-dcard b{font-size:1.45rem;font-weight:900;letter-spacing:-.03em;margin-top:4px}
        .hp-dcard b.menor{font-size:1rem;letter-spacing:-.01em}
        .hp-dcard span{font-size:.74rem;color:rgba(255,255,255,.42)}
        .hp-dcard a{font-size:.76rem;font-weight:700;color:#f08fb3;text-decoration:none;margin-top:2px}
        .hp-dbarra{display:block;height:4px;border-radius:9px;background:rgba(255,255,255,.08);margin-top:8px;overflow:hidden}
        .hp-dbarra em{display:block;height:100%;background:linear-gradient(90deg,#e879a0,#c2185b)}
        .hp-dgrid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
        .hp-dlado{display:flex;flex-direction:column;gap:14px;position:sticky;top:76px}
        .hp-dbox{padding:18px;border-radius:16px;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.07)}
        .hp-dbox-topo{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
        .hp-dbox-topo h3{font-size:.92rem;font-weight:800}
        .hp-dbox-topo span{font-size:.7rem;font-weight:700;color:rgba(255,255,255,.45);padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.06)}
        .hp-dbox-vazio,.hp-dbox-txt{font-size:.78rem;color:rgba(255,255,255,.42);line-height:1.55}
        .hp-dhist{list-style:none;display:flex;flex-direction:column;gap:4px;max-height:320px;overflow:auto;margin:0;padding:0}
        .hp-dhist li{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;transition:background .2s}
        .hp-dhist li:hover{background:rgba(255,255,255,.04)}
        .hp-dhist li div{flex:1;min-width:0}
        .hp-dhist b{display:block;font-size:.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .hp-dhist span{font-size:.7rem;color:rgba(255,255,255,.4)}
        .hp-dhist button{width:30px;height:30px;flex:none;border-radius:9px;border:1px solid rgba(232,121,160,.3);background:rgba(232,121,160,.1);color:#f8b6c8;cursor:pointer;font-size:.9rem}
        .hp-dhist button:disabled{opacity:.3;cursor:not-allowed}
        .hp-dconvite{display:flex;gap:6px;margin-top:12px}
        .hp-dconvite input{flex:1;min-width:0;height:36px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:0 12px;color:#fff;font-size:.82rem;font-family:inherit;outline:none}
        .hp-dconvite button{height:36px;padding:0 12px;border-radius:10px;border:none;background:#e879a0;color:#fff;font-weight:700;font-size:.78rem;cursor:pointer;font-family:inherit}
        .hp-dconvite button:disabled{opacity:.5;cursor:not-allowed}
        .hp-dmembros{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
        .hp-dmembros li{display:flex;align-items:center;gap:8px;font-size:.78rem;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.03)}
        .hp-dmembros span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
        .hp-dmembros em{font-style:normal;font-size:.64rem;font-weight:800;color:#fbbf24;cursor:help}
        .hp-dmembros em.ativo{color:#4ade80}
        .hp-dmembros button{background:none;border:none;color:rgba(255,255,255,.4);cursor:pointer}
        .hp-ddicas{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:.78rem;color:rgba(255,255,255,.55);line-height:1.5}
        .hp-ddicas b{color:#fbbf24}
        .hp-dvazio{text-align:center;padding:56px 24px;border-radius:20px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.07)}
        .hp-dvazio h2{font-size:1.25rem;font-weight:900;letter-spacing:-.02em;margin:22px 0 8px}
        .hp-dvazio p{font-size:.86rem;color:rgba(255,255,255,.45);max-width:380px;margin:0 auto 24px;line-height:1.6}
        .hp-dvazio-radar{position:relative;width:120px;height:120px;margin:0 auto;border-radius:50%;overflow:hidden}
        .hp-dvazio-radar span{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(232,121,160,.3)}
        .hp-dvazio-radar span:nth-child(2){inset:22%}
        .hp-dvazio-radar span:nth-child(3){inset:44%;background:#e879a0;border:none;box-shadow:0 0 16px #e879a0}
        .hp-dvazio-radar i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0deg,transparent 290deg,rgba(232,121,160,.45) 359deg,transparent 360deg);animation:hpDGira 2.8s linear infinite}
        @keyframes hpDGira{to{transform:rotate(360deg)}}
        .hp-dlimite{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;margin-bottom:14px;border-radius:12px;background:rgba(251,146,60,.08);border:1px solid rgba(251,146,60,.22)}
        .hp-dlimite p{color:#fb923c;font-size:.85rem;font-weight:700;margin:0}
        .hp-dres-topo{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:16px}
        .hp-dres-topo h2{font-size:1.25rem;font-weight:900;letter-spacing:-.03em}
        .hp-dres-topo p{font-size:.8rem;color:rgba(255,255,255,.45);margin-top:2px}
        .hp-dfim{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:40px;padding-top:18px;border-top:1px solid rgba(255,255,255,.06);font-size:.74rem;color:rgba(255,255,255,.3)}
        .hp-dfim button{background:none;border:none;color:rgba(255,255,255,.3);font-size:.74rem;text-decoration:underline;cursor:pointer;font-family:inherit}
        @media (max-width:900px){
          .hp-dgrid{grid-template-columns:minmax(0,1fr)}
          .hp-dlado{position:static}
          .hp-ds{grid-template-columns:repeat(2,minmax(0,1fr))}
        }
      `}</style>
    </div>
  )
}
