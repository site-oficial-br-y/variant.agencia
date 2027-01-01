import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { junta, limpa } from '@/lib/curso-progresso'

export const dynamic = 'force-dynamic'

async function guardado() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data, error } = await supabase.from('course_progress').select('dados').eq('user_id', user.id).maybeSingle()
  if (error) throw error
  return { supabase, id: user.id, dados: limpa(data?.dados) }
}

const falhou = (err: unknown) => {
  console.error('curso/progresso:', err)
  return NextResponse.json({ error: 'Não foi possível salvar agora.' }, { status: 500 })
}

export async function GET() {
  try {
    const g = await guardado()
    if (!g) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 })
    return NextResponse.json({ u: g.id, dados: g.dados }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) { return falhou(err) }
}

export async function PUT(request: NextRequest) {
  try {
    const texto = await request.text()
    if (texto.length > 20000) return NextResponse.json({ error: 'Grande demais.' }, { status: 413 })
    let corpo: { u?: string }
    try { corpo = JSON.parse(texto) } catch { return NextResponse.json({ error: 'Formato inválido.' }, { status: 400 }) }
    const g = await guardado()
    if (!g) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 })
    if (corpo?.u !== g.id) return NextResponse.json({ error: 'Outra conta.' }, { status: 409 })
    const { error } = await g.supabase.from('course_progress').upsert(
      { user_id: g.id, dados: junta(g.dados, limpa(corpo)), updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) { return falhou(err) }
}
