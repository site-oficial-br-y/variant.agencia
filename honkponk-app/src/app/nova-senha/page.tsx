'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const campo: React.CSSProperties = { background: 'rgba(255,255,255,.06)', border: '1.5px solid rgba(255,255,255,.12)', borderRadius: 12, padding: '14px 18px', color: '#fff', fontSize: '1rem', fontFamily: 'inherit', outline: 'none' }

export default function NovaSenhaPage() {
  const router = useRouter()
  const [supabase] = useState(() => createClient())
  const [senha, setSenha] = useState('')
  const [repetida, setRepetida] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { if (!data.user) router.replace('/login') })
  }, [router, supabase])

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (senha !== repetida) { setErro('As duas senhas precisam ser iguais.'); return }
    setErro('')
    setSalvando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })
    setSalvando(false)
    if (!error) { setPronto(true); return }
    const m = error.message.toLowerCase()
    setErro(m.includes('different') ? 'Essa já é a sua senha atual. Escolha outra.'
      : m.includes('password') ? 'Escolha uma senha mais forte, com pelo menos 6 caracteres.'
      : 'Não foi possível salvar. Peça um novo link em "Esqueci minha senha".')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f1a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 24 }}>
            <Image src="/logo.png" alt="Honk Ponk" width={40} height={40} style={{ objectFit: 'contain', borderRadius: 8 }} />
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>Honk <em style={{ color: '#e879a0', fontStyle: 'normal' }}>Ponk</em></span>
          </Link>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: -1 }}>{pronto ? 'Senha alterada' : 'Criar nova senha'}</h1>
        </div>
        <div style={{ background: '#16162a', border: '1px solid rgba(248,182,200,0.18)', borderRadius: 20, padding: 32 }}>
          {pronto ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ color: 'rgba(255,255,255,.65)', lineHeight: 1.6, marginBottom: 24 }}>Use a nova senha na próxima vez que entrar.</p>
              <Link href="/dashboard" style={{ display: 'block', background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', borderRadius: 12, padding: 14, fontWeight: 700, textDecoration: 'none' }}>Ir para o painel</Link>
            </div>
          ) : (
            <form onSubmit={salvar} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <input type="password" autoComplete="new-password" aria-label="Nova senha" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Nova senha (mín. 6 caracteres)" required minLength={6} style={campo} />
              <input type="password" autoComplete="new-password" aria-label="Repita a nova senha" value={repetida} onChange={e => setRepetida(e.target.value)} placeholder="Repita a nova senha" required minLength={6} style={campo} />
              {erro && <p role="alert" style={{ color: '#fb923c', fontSize: '.85rem' }}>{erro}</p>}
              <button type="submit" disabled={salvando} style={{ background: 'linear-gradient(135deg,#e879a0,#c2185b)', color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 8px 30px rgba(232,121,160,.35)' }}>
                {salvando ? 'Salvando...' : 'Salvar nova senha'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
