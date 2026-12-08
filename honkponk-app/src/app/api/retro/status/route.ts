import { NextRequest, NextResponse } from 'next/server'

const MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN!

// Diz só se o pedido da Retrospectiva foi pago. Não devolve valor, nome nem e-mail.
export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get('ref') || ''
  if (!/^[a-z0-9]{8,16}$/.test(ref)) return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 })

  const url = new URL('https://api.mercadopago.com/v1/payments/search')
  url.searchParams.set('external_reference', ref)
  url.searchParams.set('status', 'approved')
  const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${MP_ACCESS_TOKEN}` }, cache: 'no-store' })
  if (!res.ok) return NextResponse.json({ error: 'indisponivel' }, { status: 502 })
  const data = await res.json().catch(() => ({}))
  const pago = (data?.results || []).some((p: { status?: string; external_reference?: string; description?: string | null }) =>
    p.status === 'approved' && p.external_reference === ref && /^(retrospectiva|for you)/.test((p.description || '').toLowerCase()))
  return NextResponse.json({ status: pago ? 'pago' : 'aguardando' })
}
