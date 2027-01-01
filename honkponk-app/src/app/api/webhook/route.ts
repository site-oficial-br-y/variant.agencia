import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { PLANS } from '@/lib/plans'
import type { Plan } from '@/lib/plans'
import { aplicaPagamento } from '@/lib/curso-pagamento'

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN!
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const url = new URL(request.url)
    const topic = url.searchParams.get('topic')
    const qId = url.searchParams.get('id')
    const { type: bodyType, data, action } = body
    const isPayment = bodyType === 'payment' || topic === 'payment' || action?.startsWith('payment')
    if (!isPayment) return NextResponse.json({ received: true })
    const paymentId = data?.id || qId
    if (!paymentId) return NextResponse.json({ received: true })
    const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` },
    })
    if (res.status === 404) return NextResponse.json({ received: true })
    if (!res.ok) throw new Error(`Mercado Pago respondeu ${res.status}`)
    const payment = await res.json()
    const ref = payment.external_reference || ''
    const parts = ref.split('|')
    const userId = parts[0]
    const type = parts[1]
    if (type === 'curso') {
      await aplicaPagamento(String(paymentId), payment)
      return NextResponse.json({ received: true })
    }
    if (payment.status !== 'approved') return NextResponse.json({ received: true })
    if (!userId || !type) return NextResponse.json({ received: true })

    // Só aceita exatamente "id|plano|meses" ou "id|coins|quantidade". Qualquer
    // coisa a mais ou fora da tabela de preços é referência adulterada.
    const quantidade = /^\d+$/.test(parts[2] || '') ? Number(parts[2]) : 0
    const planoValido =
      type !== 'free' && Object.hasOwn(PLANS, type) && PLANS[type as Plan].periods.some((p) => p.months === quantidade)
    const coinsValidas = type === 'coins' && [10, 30, 60].includes(quantidade)
    const idValido = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)
    if (parts.length !== 3 || !idValido || !(planoValido || coinsValidas)) {
      console.error('Webhook: referência recusada', paymentId, ref)
      return NextResponse.json({ received: true })
    }

    const { data: resultado, error } = await supabase.rpc('processa_pagamento', {
      p_pagamento: String(paymentId),
      p_user: userId,
      p_tipo: type,
      p_quantidade: quantidade,
      p_valor: typeof payment.transaction_amount === 'number' ? Math.round(payment.transaction_amount * 100) : null,
      p_precos: Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p.price])),
    })
    // Erro aqui precisa virar 500: é o que faz o Mercado Pago avisar de novo.
    if (error) throw error
    if (resultado !== 'ok') console.error('Webhook: pagamento não aplicado', paymentId, resultado)
    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({ ok: true })
}
