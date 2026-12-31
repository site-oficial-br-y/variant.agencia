import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN!
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://honkponk.com.br'

const COIN_PACKAGES: Record<string, { coins: number; price: number; label: string }> = {
  coins_10: { coins: 10, price: 9.9, label: '10 Honk Coins' },
  coins_30: { coins: 30, price: 19.9, label: '30 Honk Coins' },
  coins_60: { coins: 60, price: 34.9, label: '60 Honk Coins' },
}

export async function POST(request: NextRequest) {
  try {
    // Quem está comprando vem da sessão, nunca do navegador: esse valor vai para o
    // external_reference e decide o que o webhook libera.
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Entre na sua conta para continuar.' }, { status: 401 })
    const userId = user.id
    const email = user.email

    const { packageId } = await request.json()

    const pkg = typeof packageId === 'string' && Object.hasOwn(COIN_PACKAGES, packageId) ? COIN_PACKAGES[packageId] : null
    if (!pkg) {
      return NextResponse.json({ error: 'Pacote inválido.' }, { status: 400 })
    }

    const { data: perfil } = await supabase.from('users_profiles').select('honk_coins').eq('id', userId).single()
    const antes = perfil?.honk_coins ?? 0

    const preferenceBody = {
      items: [
        {
          id: packageId,
          title: `Honk Ponk — ${pkg.label}`,
          description: 'Honk Coins para buscas avulsas',
          quantity: 1,
          unit_price: pkg.price,
          currency_id: 'BRL',
        },
      ],
      payer: { email },
      back_urls: {
        success: `${APP_URL}/checkout/success?coins=${pkg.coins}&antes=${antes}`,
        failure: `${APP_URL}/checkout/failure`,
        pending: `${APP_URL}/checkout/pending`,
      },
      auto_return: 'approved',
      external_reference: `${userId}|coins|${pkg.coins}`,
      notification_url: `${APP_URL}/api/webhook`,
      statement_descriptor: 'HONK PONK',
      metadata: { user_id: userId, coins: pkg.coins },
    }

    const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
      body: JSON.stringify(preferenceBody),
    })

    const data = await res.json()
    if (!res.ok || !data.init_point) {
      return NextResponse.json({ error: data.message || 'Erro ao criar preferência.' }, { status: 500 })
    }
    return NextResponse.json({ init_point: data.init_point, id: data.id })
  } catch (err) {
    console.error('coins/purchase error:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
