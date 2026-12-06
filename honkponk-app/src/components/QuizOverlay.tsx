'use client'
import { useState, useEffect } from 'react'
import { SERVICE_META, SEGMENT_NAMES } from '@/lib/search'

interface QuizData { service: string; city: string; segment: string; allBrazil: boolean }

const SERVICES = [
  { key: 'sites', icon: '🌐', name: 'Criação de Sites', desc: 'Empresas sem site' },
  { key: 'marketing', icon: '📱', name: 'Marketing Digital', desc: 'Presença online fraca' },
  { key: 'design', icon: '🎨', name: 'Design Gráfico', desc: 'Todos os negócios' },
  { key: 'contabilidade', icon: '📊', name: 'Contabilidade', desc: 'Empresas menores' },
  { key: 'software', icon: '💻', name: 'Software / Sistemas', desc: 'Todos os negócios' },
  { key: 'foto', icon: '📷', name: 'Foto / Vídeo', desc: 'Todos os negócios' },
  { key: 'rh', icon: '👥', name: 'RH / Recrutamento', desc: 'Todos os negócios' },
  { key: 'produtos', icon: '📦', name: 'Produtos e Materiais', desc: 'Todos os negócios' },
  { key: 'outros', icon: '✨', name: 'Outro serviço', desc: 'Todos os resultados' },
]

const SEGMENTS = [
  { value: 'restaurant', label: 'Restaurantes' }, { value: 'beauty', label: 'Salões de Beleza' },
  { value: 'car_repair', label: 'Oficinas / Mecânicas' }, { value: 'car_detailing', label: 'Estética Automotiva' },
  { value: 'clinic', label: 'Clínicas & Consultórios' },
  { value: 'gym', label: 'Academias' }, { value: 'pharmacy', label: 'Farmácias' },
  { value: 'hotel', label: 'Hotéis & Pousadas' }, { value: 'supermarket', label: 'Supermercados' },
  { value: 'bakery', label: 'Padarias' }, { value: 'bar', label: 'Bares' },
  { value: 'dentist', label: 'Dentistas' }, { value: 'school', label: 'Escolas' },
  { value: 'lawyer', label: 'Escritórios de Advocacia' }, { value: 'accounting', label: 'Contabilidades' },
  { value: 'clothing', label: 'Lojas de Roupa' },
  { value: 'construction', label: 'Construção Civil' },
]

const ICONES: Record<string, JSX.Element> = {
  sites: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></>,
  marketing: <><path d="M4 14V10l11-5v14L4 14z" /><path d="M8 15v4a2 2 0 004 0v-2.5M18 9.5a3 3 0 010 5" /></>,
  design: <><path d="M12 3a9 9 0 100 18c1.1 0 1.6-.8 1.6-1.6 0-1.4-1.2-1.6-1.2-2.7 0-.9.7-1.5 1.6-1.5H16a5 5 0 005-5c0-4-4-7.2-9-7.2z" /><circle cx="7.5" cy="11" r="1.2" /><circle cx="10.5" cy="7.2" r="1.2" /><circle cx="15" cy="7.5" r="1.2" /></>,
  contabilidade: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8" /></>,
  software: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M10 9l-2 2 2 2M14 9l2 2-2 2" /></>,
  foto: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  rh: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.2c2.8.3 5 2.6 5 5.8" /></>,
  produtos: <><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5L12 12l9-4.5M12 12v9" /></>,
  outros: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
}
const Icone = ({ k }: { k: string }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONES[k] || ICONES.outros}</svg>

export function QuizOverlay({ open, onClose, onSearch }: { open: boolean; onClose: () => void; onSearch: (data: QuizData) => void }) {
  const [step, setStep] = useState(1)
  const [service, setService] = useState('')
  const [city, setCity] = useState('')
  const [segment, setSegment] = useState('')
  const [allBrazil, setAllBrazil] = useState(false)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      setStep(1); setService(''); setCity(''); setSegment(''); setAllBrazil(false)
    } else {
      document.body.style.overflow = ''
    }
  }, [open])

  const meta = SERVICE_META[service] || SERVICE_META.outros
  const segName = SEGMENT_NAMES[segment] || segment

  if (!open) return null

  const podeSeguir2 = !!(city || allBrazil) && !!segment

  return (
    <div className="hp-q-fundo" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="hp-q animate-quiz-in">
        <div className="hp-q-topo">
          <div className="hp-q-passos">
            {['Serviço', 'Região', 'Confirmar'].map((t, i) => (
              <span key={t} className={i + 1 < step ? 'ok' : i + 1 === step ? 'on' : ''}><i>{i + 1}</i>{t}</span>
            ))}
          </div>
          <button onClick={onClose} className="hp-q-x" aria-label="Fechar">✕</button>
        </div>

        {step === 1 && (
          <div>
            <h2>O que você oferece?</h2>
            <p className="hp-q-sub">A gente filtra os negócios que mais precisam desse serviço.</p>
            <div className="hp-q-grade">
              {SERVICES.map(s => (
                <button key={s.key} onClick={() => setService(s.key)} className={'hp-q-op' + (service === s.key ? ' on' : '')}>
                  <span className="hp-q-ic"><Icone k={s.key} /></span>
                  <span className="hp-q-txt"><b>{s.name}</b><em>{s.desc}</em></span>
                </button>
              ))}
            </div>
            <button disabled={!service} onClick={() => setStep(2)} className="hp-q-btn">Continuar <span aria-hidden>→</span></button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2>Onde e para quem?</h2>
            <p className="hp-q-sub">Digite a cidade ou busque no Brasil inteiro.</p>
            <label className="hp-q-campo">
              <span>Cidade</span>
              <input type="text" value={city} onChange={e => setCity(e.target.value)} disabled={allBrazil} placeholder="Ex: Santos, Campinas" />
            </label>
            <label className="hp-q-check">
              <input type="checkbox" checked={allBrazil} onChange={e => { setAllBrazil(e.target.checked); if (e.target.checked) setCity('') }} />
              <span>Buscar em <b>todo o Brasil</b></span>
            </label>
            <label className="hp-q-campo">
              <span>Tipo de negócio</span>
              <select value={segment} onChange={e => setSegment(e.target.value)} className={segment ? '' : 'vazio'}>
                <option value="">Selecione…</option>
                {SEGMENTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <div className="hp-q-rodape">
              <button onClick={() => setStep(1)} className="hp-q-voltar">Voltar</button>
              <button disabled={!podeSeguir2} onClick={() => setStep(3)} className="hp-q-btn">Continuar <span aria-hidden>→</span></button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2>Tudo certo</h2>
            <p className="hp-q-sub">Confira e comece a busca.</p>
            <div className="hp-q-resumo">
              <div><span>Seu serviço</span><b>{meta.name}</b></div>
              <div><span>Região</span><b>{allBrazil ? 'Todo o Brasil' : city}</b></div>
              <div><span>Segmento</span><b>{segName}</b></div>
              <div><span>Filtro ativo</span><b>{meta.filterLabel}</b></div>
            </div>
            <div className="hp-q-rodape">
              <button onClick={() => setStep(2)} className="hp-q-voltar">Voltar</button>
              <button onClick={() => onSearch({ service, city, segment, allBrazil })} className="hp-q-btn">Buscar leads agora <span aria-hidden>→</span></button>
            </div>
          </div>
        )}
      </div>
      <style>{`
        .hp-q-fundo{position:fixed;inset:0;z-index:2000;background:rgba(8,8,16,.82);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:20px}
        .hp-q{position:relative;width:100%;max-width:640px;max-height:92vh;overflow-y:auto;background:#15121e;border:1px solid rgba(255,255,255,.09);border-radius:22px;padding:26px 28px 28px;box-shadow:0 40px 100px rgba(0,0,0,.7)}
        .hp-q-topo{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:24px}
        .hp-q-passos{display:flex;gap:6px;flex-wrap:wrap}
        .hp-q-passos span{display:inline-flex;align-items:center;gap:7px;font-size:.74rem;font-weight:700;color:rgba(255,255,255,.35);padding:5px 10px 5px 5px;border-radius:99px;background:rgba(255,255,255,.03)}
        .hp-q-passos i{width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:.66rem;background:rgba(255,255,255,.08)}
        .hp-q-passos span.on{color:#fff;background:rgba(232,121,160,.12)}
        .hp-q-passos span.on i{background:#e879a0}
        .hp-q-passos span.ok{color:rgba(255,255,255,.6)}
        .hp-q-passos span.ok i{background:#4ade80;color:#0f0f1a}
        .hp-q-x{width:34px;height:34px;flex:none;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);color:rgba(255,255,255,.5);cursor:pointer}
        .hp-q h2{font-size:1.55rem;font-weight:900;letter-spacing:-.03em}
        .hp-q-sub{font-size:.86rem;color:rgba(255,255,255,.45);margin:4px 0 20px}
        .hp-q-grade{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:22px}
        .hp-q-op{display:flex;align-items:center;gap:12px;text-align:left;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);color:#fff;cursor:pointer;font-family:inherit;transition:border-color .2s,background .2s}
        .hp-q-op:hover{border-color:rgba(232,121,160,.35)}
        .hp-q-op.on{border-color:#e879a0;background:rgba(232,121,160,.1);box-shadow:0 0 0 3px rgba(232,121,160,.12)}
        .hp-q-ic{width:38px;height:38px;flex:none;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05);color:rgba(255,255,255,.7)}
        .hp-q-op.on .hp-q-ic{background:#e879a0;color:#fff}
        .hp-q-txt b{display:block;font-size:.86rem;font-weight:700}
        .hp-q-txt em{display:block;font-style:normal;font-size:.72rem;color:rgba(255,255,255,.42);margin-top:1px}
        .hp-q-btn{flex:1;width:100%;display:inline-flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(135deg,#e879a0,#c2185b);color:#fff;border:none;border-radius:12px;padding:15px 24px;font-size:.95rem;font-weight:800;cursor:pointer;font-family:inherit;box-shadow:0 10px 30px rgba(232,121,160,.25)}
        .hp-q-btn:disabled{opacity:.35;cursor:not-allowed;box-shadow:none}
        .hp-q-campo{display:block;margin-bottom:14px}
        .hp-q-campo>span{display:block;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:7px}
        .hp-q-campo input,.hp-q-campo select{width:100%;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:14px 16px;color:#fff;font-size:.98rem;font-family:inherit;outline:none;appearance:none;transition:border-color .2s}
        .hp-q-campo input:focus,.hp-q-campo select:focus{border-color:#e879a0}
        .hp-q-campo input:disabled{opacity:.35}
        .hp-q-campo select.vazio{color:rgba(255,255,255,.35)}
        .hp-q-campo option{background:#15121e;color:#fff}
        .hp-q-check{display:flex;align-items:center;gap:10px;margin:-2px 0 18px;font-size:.85rem;color:rgba(255,255,255,.55);cursor:pointer}
        .hp-q-check input{width:16px;height:16px;accent-color:#e879a0}
        .hp-q-check b{color:#fff}
        .hp-q-rodape{display:flex;gap:10px;margin-top:22px}
        .hp-q-voltar{padding:0 20px;border-radius:12px;background:none;border:1px solid rgba(255,255,255,.12);color:rgba(255,255,255,.6);font-size:.88rem;font-weight:700;cursor:pointer;font-family:inherit}
        .hp-q-resumo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.07);border-radius:14px;overflow:hidden}
        .hp-q-resumo div{background:#1a1724;padding:14px 16px;min-width:0}
        .hp-q-resumo span{display:block;font-size:.64rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.38);margin-bottom:5px}
        .hp-q-resumo b{font-size:.9rem;font-weight:700}
        @media (max-width:560px){
          .hp-q{padding:20px 18px 22px}
          .hp-q-grade{grid-template-columns:minmax(0,1fr)}
          .hp-q-passos span{font-size:0;gap:0;padding:5px}
          .hp-q-passos span.on{font-size:.72rem;gap:7px;padding-right:10px}
        }
      `}</style>
    </div>
  )
}
