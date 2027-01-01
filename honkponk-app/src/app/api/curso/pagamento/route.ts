import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { acessoAoCurso } from '@/lib/curso-acesso'
import { registraPedido } from '@/lib/curso-pagamento'
import { CURSO, comboBloqueado } from '@/lib/curso'
import type { OpcaoCurso } from '@/lib/curso'

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN!
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://honkponk.com.br'

export async function POST(request: NextRequest) {
  try {
    const { opcao } = await request.json()
    if (opcao !== 'curso' && opcao !== 'kit') return NextResponse.json({ error: 'Opção inválida.' }, { status: 400 })
    const item = CURSO[opcao as OpcaoCurso]

    // Quem está comprando vem da sessão, nunca do navegador.
    // A busca no Mercado Pago evita cobrar de novo quem já pagou e ainda não foi liberado.
    const { estado, userId, email } = await acessoAoCurso(true)
    if (estado === 'instavel') return NextResponse.json({ error: 'Não foi possível confirmar a sua conta agora. Tente de novo em instantes.' }, { status: 503 })
    if (!userId) return NextResponse.json({ error: 'Entre na sua conta para continuar.' }, { status: 401 })
    if (estado === 'ativo') return NextResponse.json({ error: 'Você já tem acesso ao curso. Abra honkponk.com.br/curso.' }, { status: 409 })

    if (opcao === 'kit') {
      const { data: perfil, error } = await createClient().from('users_profiles').select('plan, plan_expires_at').eq('id', userId).maybeSingle()
      if (error) return NextResponse.json({ error: 'Não foi possível confirmar o seu plano agora. Tente de novo em instantes.' }, { status: 503 })
      const motivo = comboBloqueado(perfil)
      if (motivo) return NextResponse.json({ error: motivo }, { status: 409 })
    }
    await registraPedido(userId)

    const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
      body: JSON.stringify({
        items: [{ id: opcao, title: item.titulo, description: item.descricao, quantity: 1, unit_price: item.preco / 100, currency_id: 'BRL' }],
        payer: { email: email },
        back_urls: {
          success: `${APP_URL}/checkout/success?curso=${opcao}`,
          failure: `${APP_URL}/checkout/failure?curso=${opcao}`,
          pending: `${APP_URL}/checkout/pending?curso=${opcao}`,
        },
        auto_return: 'approved',
        external_reference: `${userId}|curso|${opcao}`,
        notification_url: `${APP_URL}/api/webhook`,
        statement_descriptor: 'HONK PONK',
        metadata: { user_id: userId, curso: opcao },
      }),
    })
    const data = await res.json()
    if (!res.ok || !data.init_point) {
      return NextResponse.json({ error: data.message || 'Erro ao criar pagamento.' }, { status: 500 })
    }
    return NextResponse.json({ init_point: data.init_point })
  } catch (err) {
    console.error('curso/pagamento error:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
