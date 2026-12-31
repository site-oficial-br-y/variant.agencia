import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const pedido = searchParams.get('next') ?? '/dashboard'
  const next = /^\/(?![\/\\])/.test(pedido) ? pedido : '/dashboard'
  if (code) {
    const supabase = createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error && data.user) {
      await supabase.from('users_profiles').upsert(
        { id: data.user.id, email: data.user.email, plan: 'free', searches_today: 0, searches_reset_at: new Date().toISOString() },
        { onConflict: 'id', ignoreDuplicates: true }
      )
      // Link de "esqueci minha senha": leva para a tela de criar outra.
      const recuperacao = !!(data as { redirectType?: string | null }).redirectType
      return NextResponse.redirect(`${origin}${recuperacao ? '/nova-senha' : next}`)
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth`)
}
