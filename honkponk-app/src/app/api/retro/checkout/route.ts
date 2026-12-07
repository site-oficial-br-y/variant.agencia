import { NextRequest, NextResponse } from 'next/server'

// Cobrança do site Retrospectiva (presente digital). Usa a mesma conta do
// Mercado Pago, mas o external_reference não tem "|", então o webhook do
// Honk Ponk ignora esses pagamentos e nenhum plano é ativado por engano.
const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN!
const RETRO_URL = process.env.RETRO_URL || 'https://retrospectiva.vininami16.workers.dev'
const PRECO = 9.9

export async function POST(request: NextRequest) {
  const { ref, email } = await request.json().catch(() => ({}))
  if (typeof ref !== 'string' || !/^[a-z0-9]{8,16}$/.test(ref)) {
    return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 })
  }
  const pagador = typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${MP_ACCESS_TOKEN}`, 'X-Idempotency-Key': `retro-${ref}` },
    body: JSON.stringify({
      items: [{ id: 'retrospectiva', title: 'Retrospectiva — presente digital', quantity: 1, unit_price: PRECO, currency_id: 'BRL' }],
      payer: pagador ? { email: pagador } : undefined,
      back_urls: {
        success: `${RETRO_URL}/pedido/${ref}`,
        failure: `${RETRO_URL}/pedido/${ref}`,
        pending: `${RETRO_URL}/pedido/${ref}`,
      },
      auto_return: 'approved',
      external_reference: ref,
      statement_descriptor: 'RETROSPECTIVA',
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.init_point) {
    return NextResponse.json({ error: 'Não deu pra gerar o pagamento agora.' }, { status: 502 })
  }
  return NextResponse.json({ url: data.init_point })
}
