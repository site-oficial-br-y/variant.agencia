import Link from 'next/link'
import { PLANS, formatPrice } from '@/lib/plans'
import type { Plan } from '@/lib/plans'

export type AvisoDoPlano =
  | { tipo: 'vencendo'; plano: Plan; dias: number; data: string }
  | { tipo: 'vencido'; plano: Plan }

export function AvisoPlano({ aviso }: { aviso: AvisoDoPlano }) {
  const { name, periods } = PLANS[aviso.plano]
  const trimestre = periods.find(p => p.months === 3)
  const vencido = aviso.tipo === 'vencido'

  const quando = vencido ? '' : aviso.dias <= 0 ? 'hoje' : aviso.dias === 1 ? 'amanhã' : `em ${aviso.dias} dias`
  const titulo = vencido ? `Seu plano ${name} venceu` : `Seu plano ${name} vence ${quando}`
  const texto = vencido
    ? 'Suas buscas ao vivo estão pausadas. Renove e volte a buscar na hora, com seu histórico de volta.'
    : `Ele vale até ${aviso.data}. Renovando agora você não perde nenhum dia: o prazo novo soma com o que ainda falta.`

  return (
    <section
      className="animate-pageIn"
      role="status"
      style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '18px 28px',
        margin: '0 0 22px', padding: vencido ? '26px 28px' : '20px 24px', borderRadius: 20,
        background: vencido ? 'linear-gradient(120deg, rgba(194,24,91,.34), rgba(232,121,160,.1))' : 'rgba(251,191,36,.08)',
        border: `1px solid ${vencido ? 'rgba(232,121,160,.45)' : 'rgba(251,191,36,.34)'}`,
      }}
    >
      <div style={{ flex: '1 1 300px', minWidth: 0 }}>
        <h2 style={{ fontSize: vencido ? '1.45rem' : '1.12rem', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.2, margin: '0 0 6px', color: vencido ? '#fff' : '#fbbf24' }}>{titulo}</h2>
        <p style={{ fontSize: '.92rem', lineHeight: 1.55, margin: 0, color: 'rgba(255,255,255,.72)', maxWidth: 560 }}>{texto}</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: '0 1 auto' }}>
        <Link href={`/checkout/${aviso.plano}`} className="hp-db-primario">Renovar por {formatPrice(periods[0].price)} <span aria-hidden>→</span></Link>
        {trimestre && <span style={{ fontSize: '.8rem', color: 'rgba(255,255,255,.6)' }}>ou 3 meses por {formatPrice(trimestre.price)}</span>}
      </div>
    </section>
  )
}
