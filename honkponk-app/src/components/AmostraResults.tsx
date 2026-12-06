'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { SERVICE_META, SEGMENT_NAMES } from '@/lib/search'
import { DemoResults } from '@/components/DemoResults'

interface Params { service: string; city: string; segment: string; allBrazil: boolean }
interface Lead { name: string; address: string; cidade: string; rating: number; reviews: number; website: string; phone: string }
interface Bloqueado { name: string; cidade: string; rating: number; reviews: number }

const tag = (cor: string, fundo: string) => ({ fontSize: '.72rem', fontWeight: 700, color: cor, background: fundo, borderRadius: 6, padding: '3px 8px' })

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
    <div style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(248,182,200,.12)', borderRadius: 20, padding: '48px 28px', textAlign: 'center' }}>
      <div style={{ fontSize: '2.4rem', marginBottom: 10, animation: 'pageIn .6s ease infinite alternate' }}>🐽</div>
      <div style={{ fontSize: '.9rem', color: 'rgba(255,255,255,.6)' }}>Separando sua amostra grátis…</div>
    </div>
  )
  if (estado === 'limite' || estado === 'erro') return (
    <div style={{ background: 'rgba(251,146,60,.08)', border: '1px solid rgba(251,146,60,.25)', borderRadius: 20, padding: '32px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', marginBottom: 8 }}>{estado === 'limite' ? '🐽' : '⚠️'}</div>
      <p style={{ color: '#fdba74', fontWeight: 700, marginBottom: 4 }}>{estado === 'limite' ? 'Libere as buscas ao vivo' : msg}</p>
      {cta}
    </div>
  )

  const d = dados!
  return (
    <div>
      <div style={{ background: 'rgba(232,121,160,.08)', border: '1px solid rgba(232,121,160,.3)', borderRadius: 16, padding: '16px 20px', marginBottom: 16, fontSize: '.9rem', lineHeight: 1.5 }}>
        🐽 <b>Amostra grátis:</b> empresas que já foram farejadas recentemente no Honk Ponk, de várias capitais do Brasil. Assine pra buscar <b>ao vivo</b> na <b>sua cidade</b>.
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ background: 'linear-gradient(135deg,#e879a0,#c2185b)', borderRadius: 8, padding: '6px 14px', fontSize: '.82rem', fontWeight: 800 }}>{d.total} {segmento.toLowerCase()} encontrados</div>
        <span style={{ fontSize: '.8rem', color: 'rgba(255,255,255,.35)' }}>{meta.name} · Brasil</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {d.leads.map(p => (
          <div key={p.name + p.address} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(248,182,200,.12)', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', animation: 'pageIn .35s ease both' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>{p.name}</div>
              <div style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.4)', marginBottom: 8 }}>📍 {p.address || p.cidade}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {p.rating > 0 && <span style={tag('#fbbf24', 'rgba(251,191,36,.08)')}>⭐ {p.rating} ({p.reviews})</span>}
                {!p.website && <span style={tag('#f8b6c8', 'rgba(232,121,160,.1)')}>Sem site</span>}
                {p.phone && <span style={tag('rgba(255,255,255,.55)', 'rgba(255,255,255,.06)')}>{p.phone}</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {p.phone && <a href={`https://wa.me/55${p.phone.replace(/\D/g, '')}?text=${encodeURIComponent(meta.waMsg(p.name))}`} target="_blank" rel="noopener noreferrer" style={{ background: 'linear-gradient(135deg,#25D366,#128C7E)', color: '#fff', borderRadius: 10, padding: '8px 16px', fontSize: '.8rem', fontWeight: 700, textDecoration: 'none' }}>💬 WhatsApp</a>}
              <a href={`https://www.google.com/search?q=${encodeURIComponent(p.name + ' instagram')}`} target="_blank" rel="noopener noreferrer" style={{ background: 'rgba(255,255,255,.08)', color: '#fff', borderRadius: 10, padding: '8px 16px', fontSize: '.8rem', fontWeight: 700, textDecoration: 'none' }}>📷 Instagram</a>
            </div>
          </div>
        ))}
      </div>
      {d.bloqueados.length > 0 && (
        <div style={{ position: 'relative', marginTop: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, filter: 'blur(5px)', opacity: .6, pointerEvents: 'none', userSelect: 'none' }} aria-hidden>
            {d.bloqueados.slice(0, 4).map((p, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(248,182,200,.1)', borderRadius: 16, padding: '16px 20px' }}>
                <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>{p.name}</div>
                <div style={{ fontSize: '.78rem', color: 'rgba(255,255,255,.4)' }}>📍 {p.cidade} · (13) 9••••-••••</div>
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'rgba(22,22,42,.9)', border: '1px solid rgba(232,121,160,.35)', borderRadius: 14, padding: '10px 18px', fontWeight: 700, fontSize: '.9rem' }}>🔒 +{d.total - d.leads.length} empresas</div>
          </div>
        </div>
      )}
      {cta}
    </div>
  )
}
