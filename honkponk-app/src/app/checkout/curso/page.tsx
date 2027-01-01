'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { formatPrice } from '@/lib/plans'
import { CURSO, comboBloqueado } from '@/lib/curso'
import type { OpcaoCurso } from '@/lib/curso'

export default function CheckoutCursoPage() {
  const router = useRouter()
  const [opcao, setOpcao] = useState<OpcaoCurso>('curso')
  const [pronto, setPronto] = useState(false)
  const [jaTem, setJaTem] = useState(false)
  const [bloqueio, setBloqueio] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const inicial: OpcaoCurso = new URLSearchParams(window.location.search).get('opcao') === 'kit' ? 'kit' : 'curso'
    setOpcao(inicial)
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace(`/signup?next=${encodeURIComponent(`/checkout/curso?opcao=${inicial}`)}`); return }
      const [acesso, perfil] = await Promise.all([
        supabase.from('course_access').select('id').eq('status', 'ativo').limit(1),
        supabase.from('users_profiles').select('plan, plan_expires_at').eq('id', user.id).maybeSingle(),
      ])
      if (acesso.data?.length) setJaTem(true)
      const motivo = comboBloqueado(perfil.data)
      if (motivo) { setBloqueio(motivo); setOpcao('curso') }
      setPronto(true)
    })
  }, [router])

  async function pagar() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/curso/pagamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opcao }),
      })
      const data = await res.json()
      if (data.init_point) { window.location.href = data.init_point; return }
      setError(data.error || 'Erro ao criar pagamento.')
    } catch { setError('Erro de conexão.') }
    setLoading(false)
  }

  const item = CURSO[opcao]
  const travado = loading || !pronto

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f1a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 24 }}>
            <Image src="/logo.png" alt="Honk Ponk" width={40} height={40} style={{ objectFit: 'contain', borderRadius: 8 }} />
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>Honk <em style={{ color: '#e879a0', fontStyle: 'normal' }}>Ponk</em></span>
          </Link>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: -1, marginBottom: 8 }}>
            {jaTem ? 'Você já tem o curso' : 'Curso de criação e venda de sites'}
          </h1>
        </div>

        <div style={{ background: '#16162a', border: '1px solid rgba(248,182,200,0.18)', borderRadius: 20, padding: 32, marginBottom: 20 }}>
          {jaTem ? (
            <>
              <p style={{ color: 'rgba(255,255,255,.6)', lineHeight: 1.7, marginBottom: 24 }}>O acesso já está liberado nesta conta. Não é necessário pagar de novo.</p>
              <a href="/curso" style={{ display: 'block', textAlign: 'center', background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', borderRadius: 12, padding: '16px', fontSize: '1.05rem', fontWeight: 700, textDecoration: 'none' }}>Abrir as aulas →</a>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Opção</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
                  {(Object.keys(CURSO) as OpcaoCurso[]).map(k => {
                    const bloqueada = k === 'kit' && !!bloqueio
                    return (
                      <button key={k} type="button" aria-pressed={opcao === k} disabled={bloqueada} onClick={() => setOpcao(k)}
                        style={{ background: opcao === k ? 'linear-gradient(135deg,#e879a0,#c2185b)' : 'rgba(255,255,255,.05)', border: `1.5px solid ${opcao === k ? '#e879a0' : 'rgba(255,255,255,.1)'}`, borderRadius: 10, padding: '12px 6px', color: '#fff', cursor: bloqueada ? 'not-allowed' : 'pointer', opacity: bloqueada ? .45 : 1, fontFamily: 'inherit', fontSize: '.85rem', fontWeight: 700, transition: 'all .2s' }}>
                        {CURSO[k].nome}
                      </button>
                    )
                  })}
                </div>
                {bloqueio && <p style={{ fontSize: '.82rem', color: 'rgba(255,255,255,.5)', marginTop: 10, lineHeight: 1.5 }}>{bloqueio}</p>}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid rgba(255,255,255,.08)' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{item.nome}</div>
                  <div style={{ fontSize: '.82rem', color: 'rgba(255,255,255,.5)', marginTop: 2 }}>{item.descricao}</div>
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#e879a0', whiteSpace: 'nowrap' }}>{formatPrice(item.preco)}</div>
              </div>

              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                {item.itens.map(f => (
                  <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.9rem', color: 'rgba(255,255,255,.7)' }}>
                    <span style={{ color: '#4ade80' }}>✓</span> {f}
                  </li>
                ))}
              </ul>
              {error && <p role="alert" style={{ color: '#fb923c', fontSize: '.85rem', textAlign: 'center', marginBottom: 16 }}>{error}</p>}
              <button onClick={pagar} disabled={travado}
                style={{ width: '100%', background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', border: 'none', borderRadius: 12, padding: '16px', fontSize: '1.05rem', fontWeight: 700, cursor: travado ? 'not-allowed' : 'pointer', opacity: travado ? .7 : 1, fontFamily: 'inherit', boxShadow: '0 8px 30px rgba(232,121,160,.35)' }}>
                {loading ? 'Redirecionando...' : 'Pagar com Mercado Pago →'}
              </button>
            </>
          )}
        </div>
        <p style={{ textAlign: 'center', fontSize: '.875rem' }}>
          <a href="/curso" style={{ color: '#f8b6c8', textDecoration: 'none' }}>← Voltar para o curso</a>
        </p>
      </div>
    </div>
  )
}
