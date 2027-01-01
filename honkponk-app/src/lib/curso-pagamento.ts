import { createClient } from '@supabase/supabase-js'
import { CURSO } from '@/lib/curso'
import type { OpcaoCurso } from '@/lib/curso'
import { PLANS } from '@/lib/plans'

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } }
)

const PRECOS = Object.fromEntries(Object.entries(PLANS).map(([k, p]) => [k, p.price]))
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type PagamentoMP = {
  id?: number | string
  status?: string
  transaction_amount?: number
  currency_id?: string
  external_reference?: string
}

/** Única porta de entrada para liberar ou fechar o curso. Erro de banco é lançado, para alguém tentar de novo. */
export async function aplicaPagamento(id: string, pagamento: PagamentoMP): Promise<'liberado' | 'estornado' | 'ignorado'> {
  if (pagamento.status === 'refunded' || pagamento.status === 'charged_back') {
    const { error } = await admin.rpc('estorna_curso', { p_pagamento: id, p_precos: PRECOS })
    if (error) throw error
    return 'estornado'
  }
  if (pagamento.status !== 'approved') return 'ignorado'

  // O valor pago precisa bater com o preço da opção: a referência sozinha não prova o que foi comprado.
  const partes = (pagamento.external_reference || '').split('|')
  const [userId, tipo, opcao] = partes
  const item = opcao === 'curso' || opcao === 'kit' ? CURSO[opcao as OpcaoCurso] : null
  const valor = Math.round((pagamento.transaction_amount || 0) * 100)
  const moedaCerta = !pagamento.currency_id || pagamento.currency_id === 'BRL'
  if (partes.length !== 3 || tipo !== 'curso' || !UUID.test(userId) || !item || !moedaCerta || valor < item.preco) {
    console.error('Pagamento de curso recusado:', id, valor)
    return 'ignorado'
  }

  const { error } = await admin.rpc('libera_curso', {
    p_user: userId, p_opcao: opcao, p_pagamento: id, p_valor: valor, p_precos: PRECOS,
  })
  if (error) throw error
  return 'liberado'
}

export async function registraPedido(userId: string) {
  const { error } = await admin.from('course_pedidos').upsert({ user_id: userId, aberto_em: new Date().toISOString() }, { onConflict: 'user_id' })
  if (error) console.error('Pedido do curso não registrado:', error.message)
}

/** Procura no Mercado Pago uma compra desta pessoa que o aviso automático não entregou. */
export async function procuraCompra(userId: string): Promise<boolean> {
  try {
    const { data } = await admin.from('course_pedidos').select('aberto_em').eq('user_id', userId).maybeSingle()
    if (!data || Date.now() - new Date(data.aberto_em).getTime() > 30 * 864e5) return false
    const achou = await Promise.all((Object.keys(CURSO) as OpcaoCurso[]).map(async (opcao) => {
      const referencia = `${userId}|curso|${opcao}`
      const busca = new URLSearchParams({
        external_reference: referencia, sort: 'date_created', criteria: 'desc',
        range: 'date_created', begin_date: 'NOW-60DAYS', end_date: 'NOW', limit: '20',
      })
      const res = await fetch(`https://api.mercadopago.com/v1/payments/search?${busca}`, {
        headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
        cache: 'no-store', signal: AbortSignal.timeout(5000),
      })
      if (!res.ok) return false
      const { results = [] } = await res.json() as { results?: PagamentoMP[] }
      let liberou = false
      for (const p of results) {
        if (p.status !== 'approved' || p.external_reference !== referencia || !p.id) continue
        if (await aplicaPagamento(String(p.id), p) === 'liberado') liberou = true
      }
      return liberou
    }))
    return achou.includes(true)
  } catch (err) {
    console.error('Busca de compra do curso falhou:', err)
    return false
  }
}
