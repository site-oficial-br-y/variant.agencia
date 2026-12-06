'use client'

export interface LeadCardData {
  name: string
  address?: string
  rating?: number
  reviews?: number
  website?: string
  phone?: string
  isOpen?: boolean | null
}

const TONS = ['#e879a0', '#f59e9e', '#c084fc', '#fb923c', '#60a5fa', '#4ade80', '#f472b6', '#fbbf24']

export function iniciais(nome: string) {
  const p = nome.replace(/[^0-9A-Za-zÀ-ÿ ]/g, ' ').split(' ').filter(w => w.length > 1)
  return ((p[0]?.[0] || nome[0] || '?') + (p[1]?.[0] || '')).toUpperCase()
}

export function tom(nome: string) {
  let h = 0
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONS[h % TONS.length]
}

export const IconeZap = ({ s = 14 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
)
const IconeInsta = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
)
const IconeSite = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>
)
const IconePin = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
)

export function LeadCard({ lead, indice, waLink, quente, ideal, local, style }: {
  lead: LeadCardData; indice?: number; waLink?: string; quente?: boolean; ideal?: boolean; local?: string; style?: React.CSSProperties
}) {
  const cor = tom(lead.name)
  const endereco = lead.address || local
  return (
    <div className={'hp-lc' + (quente ? ' quente' : ideal ? ' ideal' : '')} style={style}>
      <div className="hp-lc-av" style={{ color: cor, background: `${cor}1f`, borderColor: `${cor}40` }}>
        {iniciais(lead.name)}
        {indice !== undefined && <i>{indice}</i>}
      </div>
      <div className="hp-lc-corpo">
        <div className="hp-lc-topo">
          <b>{lead.name}</b>
          {quente && <span className="hp-lc-selo quente">Lead quente</span>}
          {ideal && <span className="hp-lc-selo ideal">Cliente ideal</span>}
        </div>
        {endereco && <div className="hp-lc-end"><IconePin />{endereco}</div>}
        <div className="hp-lc-meta">
          {!!lead.rating && lead.rating > 0 && <span className="estrela">★ {lead.rating}<em>({lead.reviews})</em></span>}
          {lead.website ? <span className="ok">Tem site</span> : <span className="rosa">Sem site</span>}
          {lead.isOpen === true && <span className="ok">Aberto agora</span>}
          {lead.phone && <span>{lead.phone}</span>}
        </div>
      </div>
      <div className="hp-lc-acoes">
        {lead.phone && waLink
          ? <a className="hp-lc-zap" href={waLink} target="_blank" rel="noopener noreferrer"><IconeZap />WhatsApp</a>
          : <span className="hp-lc-zap off">Sem telefone</span>}
        <a className="hp-lc-ic" title="Instagram" href={`https://www.google.com/search?q=${encodeURIComponent(lead.name + ' instagram')}`} target="_blank" rel="noopener noreferrer"><IconeInsta /></a>
        {lead.website
          ? <a className="hp-lc-ic" title="Site" href={lead.website} target="_blank" rel="noopener noreferrer"><IconeSite /></a>
          : <span className="hp-lc-ic off" title="Sem site"><IconeSite /></span>}
      </div>
    </div>
  )
}

export const LEAD_CARD_CSS = `
.hp-lc{position:relative;display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;background:linear-gradient(180deg,rgba(232,121,160,.045),rgba(255,255,255,.015));border:1px solid rgba(232,121,160,.22);box-shadow:0 0 0 1px rgba(232,121,160,.04),0 0 22px rgba(232,121,160,.07),inset 0 1px 0 rgba(255,255,255,.04);transition:border-color .25s,box-shadow .25s,transform .25s;animation:fadeUp .4s ease both}
.hp-lc:hover{border-color:rgba(232,121,160,.55);box-shadow:0 0 0 1px rgba(232,121,160,.15),0 0 30px rgba(232,121,160,.22),inset 0 1px 0 rgba(255,255,255,.06);transform:translateY(-1px)}
.hp-lc.quente{background:linear-gradient(180deg,rgba(251,191,36,.08),rgba(251,146,60,.02));border-color:rgba(251,191,36,.55);box-shadow:0 0 0 1px rgba(251,191,36,.12),0 0 26px rgba(251,191,36,.16),inset 0 1px 0 rgba(255,255,255,.05);animation-name:fadeUp,hpQuente;animation-duration:.4s,3.2s;animation-iteration-count:1,infinite;animation-timing-function:ease,ease-in-out;animation-fill-mode:both,none}
.hp-lc.quente:hover{border-color:#fbbf24;box-shadow:0 0 0 1px rgba(251,191,36,.3),0 0 36px rgba(251,191,36,.3),inset 0 1px 0 rgba(255,255,255,.06)}
.hp-lc.quente:before{content:"";position:absolute;left:-1px;top:14px;bottom:14px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(#fde68a,#f59e0b);box-shadow:0 0 12px #fbbf24}
@keyframes hpQuente{0%,100%{box-shadow:0 0 0 1px rgba(251,191,36,.12),0 0 22px rgba(251,191,36,.12),inset 0 1px 0 rgba(255,255,255,.05)}50%{box-shadow:0 0 0 1px rgba(251,191,36,.22),0 0 34px rgba(251,191,36,.26),inset 0 1px 0 rgba(255,255,255,.05)}}
.hp-lc.ideal{border-color:rgba(232,121,160,.5);box-shadow:0 0 0 1px rgba(232,121,160,.12),0 0 28px rgba(232,121,160,.16),inset 0 1px 0 rgba(255,255,255,.05)}
.hp-lc-av{position:relative;width:42px;height:42px;flex:none;border-radius:12px;border:1px solid;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.85rem;letter-spacing:.02em}
.hp-lc-av i{position:absolute;right:-6px;bottom:-6px;min-width:18px;height:18px;padding:0 4px;border-radius:99px;background:#1b1828;border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.6);font-style:normal;font-size:.6rem;font-weight:700;display:flex;align-items:center;justify-content:center}
.hp-lc-corpo{flex:1;min-width:0}
.hp-lc-topo{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.hp-lc-topo b{font-size:.95rem;font-weight:700;letter-spacing:-.01em}
.hp-lc-selo{font-size:.62rem;font-weight:700;padding:3px 8px;border-radius:99px;letter-spacing:.02em}
.hp-lc-selo.quente{color:#1a1206;background:linear-gradient(135deg,#fde68a,#f59e0b);border:none;box-shadow:0 0 12px rgba(251,191,36,.45)}
.hp-lc-selo.ideal{color:#f8b6c8;background:rgba(232,121,160,.1);border:1px solid rgba(232,121,160,.3)}
.hp-lc-end{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:.76rem;color:rgba(255,255,255,.4);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hp-lc-end svg{flex:none}
.hp-lc-meta{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:7px;font-size:.72rem;color:rgba(255,255,255,.5);font-weight:600}
.hp-lc-meta span{display:inline-flex;align-items:center;gap:4px}
.hp-lc-meta span+span:before{content:"";width:3px;height:3px;border-radius:50%;background:rgba(255,255,255,.2);margin-right:8px}
.hp-lc-meta .estrela{color:#fbbf24}
.hp-lc-meta em{font-style:normal;color:rgba(255,255,255,.35);font-weight:500;margin-left:2px}
.hp-lc-meta .rosa{color:#f08fb3}
.hp-lc-meta .ok{color:#4ade80}
.hp-lc-acoes{display:grid;grid-template-columns:124px 38px 38px;gap:6px;flex:none}
.hp-lc-zap{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;padding:0 12px;border-radius:11px;background:#1fae55;color:#fff;font-size:.8rem;font-weight:700;text-decoration:none;transition:background .2s}
.hp-lc-zap:hover{background:#25d366}
.hp-lc-zap.off{background:rgba(255,255,255,.03);border:1px dashed rgba(255,255,255,.1);color:rgba(255,255,255,.3);font-weight:600;font-size:.74rem}
.hp-lc-ic{width:38px;height:38px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;color:rgba(255,255,255,.65);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);transition:color .2s,border-color .2s}
.hp-lc-ic:hover{color:#fff;border-color:rgba(232,121,160,.4)}
.hp-lc-ic.off{opacity:.25;pointer-events:none}
@media (max-width:600px){
  .hp-lc{flex-wrap:wrap;align-items:flex-start}
  .hp-lc-corpo{flex-basis:calc(100% - 56px)}
  .hp-lc-acoes{width:100%;padding-left:56px;grid-template-columns:minmax(0,1fr) 38px 38px}
}
`
