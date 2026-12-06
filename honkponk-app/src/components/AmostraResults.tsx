'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SERVICE_META, SEGMENT_NAMES } from '@/lib/search'
import { DemoResults } from '@/components/DemoResults'
import { LeadCard, LEAD_CARD_CSS } from '@/components/LeadCard'

interface Params { service: string; city: string; segment: string; allBrazil: boolean }
interface Lead { name: string; address: string; cidade: string; rating: number; reviews: number; website: string; phone: string }
interface Bloqueado { name: string; cidade: string; rating: number; reviews: number }

export function AmostraResults({ params, logado = true }: { params: Params; logado?: boolean }) {
  const router = useRouter()
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'limite' | 'demo' | 'erro'>('carregando')
  const [msg, setMsg] = useState('')
  const [dados, setDados] = useState<{ total: number; leads: Lead[]; bloqueados: Bloqueado[] } | null>(null)
  const meta = SERVICE_META[params.service] || SERVICE_META.outros
  const segmento = SEGMENT_NAMES[params.segment] || params.segment || 'empresas'

  useEffect(() => {
    let vivo = true
    fetch('/api/amostra', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ segment: params.segment, service: params.service }) })
      .then(async r => {
        const d = await r.json().catch(() => ({}))
        if (!vivo) return
        if (r.ok) { setDados(d); setEstado('ok') }
        else if (r.status === 429) { setEstado('limite'); router.push(logado ? '/checkout/freelancer' : '/signup') }
        else if (r.status === 404) setEstado('demo')
        else { setMsg(d.error || 'Não deu pra carregar a amostra agora.'); setEstado('erro') }
      })
      .catch(() => { if (vivo) { setMsg('Não deu pra carregar a amostra agora.'); setEstado('erro') } })
    return () => { vivo = false }
  }, [params.segment, params.service, router])

  const cta = (
    <div style={{ textAlign: 'center', padding: '28px 20px 8px' }}>
      <Link href={logado ? '/checkout/freelancer' : '/signup'} style={{ display: 'inline-block', background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', borderRadius: 14, padding: '15px 34px', fontSize: '1rem', fontWeight: 700, textDecoration: 'none', boxShadow: '0 8px 30px rgba(232,121,160,.4)' }}>
        {logado ? `Buscar ao vivo ${params.allBrazil || !params.city ? 'na sua cidade' : `em ${params.city}`} por R$ 19,90/mês →` : 'Criar conta e liberar todas →'}
      </Link>
      <p style={{ color: 'rgba(255,255,255,.35)', fontSize: '.78rem', marginTop: 12 }}>Plano Freelancer · 10 buscas por dia · resultados ilimitados</p>
    </div>
  )

  if (estado === 'demo') return <DemoResults params={params} logado={logado} />
  if (estado === 'carregando') return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 18, padding: '22px 22px' }}>
      <div style={{ width: 22, height: 22, borderRadius: '50%', border: '2.5px solid #e879a0', borderRightColor: 'transparent', animation: 'hpGiraA .8s linear infinite', flex: 'none' }} />
      <div>
        <div style={{ fontSize: '.92rem', fontWeight: 700 }}>Separando sua amostra grátis</div>
        <div style={{ fontSize: '.76rem', color: 'rgba(255,255,255,.45)', marginTop: 2 }}>{segmento} em capitais do Brasil</div>
      </div>
      <style>{`@keyframes hpGiraA{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
  if (estado === 'limite' || estado === 'erro') return (
    <div style={{ background: 'rgba(251,146,60,.08)', border: '1px solid rgba(251,146,60,.25)', borderRadius: 20, padding: '32px 24px', textAlign: 'center' }}>
      <p style={{ color: '#fdba74', fontWeight: 700, marginBottom: 4 }}>{estado === 'limite' ? 'Libere as buscas ao vivo' : msg}</p>
      {cta}
    </div>
  )

  const d = dados!
  return (
    <div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: 'linear-gradient(135deg,rgba(232,121,160,.12),rgba(255,255,255,.02))', border: '1px solid rgba(232,121,160,.28)', borderRadius: 16, padding: '16px 18px', marginBottom: 14 }}>
        <span style={{ fontSize: '.62rem', fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', background: '#e879a0', color: '#fff', borderRadius: 99, padding: '4px 9px', flex: 'none', marginTop: 1 }}>Amostra</span>
        <div style={{ fontSize: '.86rem', lineHeight: 1.55, color: 'rgba(255,255,255,.75)' }}>
          Empresas que já foram farejadas recentemente no Honk Ponk, em várias capitais. Assine pra buscar <b style={{ color: '#fff' }}>ao vivo</b> na <b style={{ color: '#fff' }}>sua cidade</b>.
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <b style={{ fontSize: '1.4rem', fontWeight: 900, letterSpacing: '-.03em' }}>{d.total}</b>
        <span style={{ fontSize: '.85rem', color: 'rgba(255,255,255,.6)' }}>{segmento.toLowerCase()} encontrados</span>
        <span style={{ fontSize: '.76rem', color: 'rgba(255,255,255,.35)' }}>· {meta.name} · Brasil</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {d.leads.map((p, i) => (
          <LeadCard key={p.name + p.address} lead={p} local={p.cidade}
            waLink={p.phone ? `https://wa.me/55${p.phone.replace(/\D/g, '')}?text=${encodeURIComponent(meta.waMsg(p.name))}` : undefined}
            style={{ animation: `fadeUp .35s ease ${i * 0.05}s both` }} />
        ))}
      </div>
      {d.bloqueados.length > 0 && (
        <div style={{ position: 'relative', marginTop: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, filter: 'blur(5px)', opacity: .6, pointerEvents: 'none', userSelect: 'none' }} aria-hidden>
            {d.bloqueados.slice(0, 4).map((p, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 16, padding: '16px 18px' }}>
                <div style={{ fontSize: '.95rem', fontWeight: 700, marginBottom: 6 }}>{p.name}</div>
                <div style={{ fontSize: '.76rem', color: 'rgba(255,255,255,.4)' }}>{p.cidade} · (13) 9••••-••••</div>
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#17141f', border: '1px solid rgba(232,121,160,.35)', borderRadius: 12, padding: '10px 16px', fontWeight: 700, fontSize: '.86rem', boxShadow: '0 12px 30px rgba(0,0,0,.4)' }}>+{d.total - d.leads.length} empresas bloqueadas</div>
          </div>
        </div>
      )}
      {cta}
      <style>{LEAD_CARD_CSS}</style>
    </div>
  )
}
