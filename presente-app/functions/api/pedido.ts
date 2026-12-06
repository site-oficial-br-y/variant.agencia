import { type Env, json, novoId, PRECO } from '../_tipos'

const OCASIOES = ['namoro', 'mae', 'pai', 'amizade', 'aniversario', 'natal']

function limpa(p: any) {
  const txt = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)
  if (!p || !OCASIOES.includes(p.ocasiao)) return null
  const fotos = Array.isArray(p.fotos) ? p.fotos.slice(0, 12).filter((f: any) => /^f\/[\w-]+\.jpg$/.test(f?.key)).map((f: any) => ({ key: f.key, legenda: txt(f.legenda, 90) })) : []
  const m = p.musica && /^[\w-]{11}$/.test(p.musica.videoId) ? { videoId: p.musica.videoId, titulo: txt(p.musica.titulo, 120), artista: txt(p.musica.artista, 80) } : null
  const desde = /^\d{4}-\d{2}-\d{2}$/.test(p.desde) ? p.desde : ''
  const out = { ocasiao: p.ocasiao, para: txt(p.para, 40), de: txt(p.de, 40), desde, fotos, musica: m, mensagem: txt(p.mensagem, 900) }
  if (!out.para || !out.de || !fotos.length) return null
  return out
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const corpo = (await request.json().catch(() => null)) as any
  const presente = limpa(corpo?.presente)
  const email = String(corpo?.email || '').trim().toLowerCase()
  if (!presente) return json({ erro: 'Preencha os nomes e coloque pelo menos uma foto.' }, 400)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ erro: 'E-mail inválido.' }, 400)

  const id = novoId()
  await env.DB.prepare('INSERT INTO presentes (id, dados, email) VALUES (?, ?, ?)').bind(id, JSON.stringify(presente), email).run()

  if (!env.MP_ACCESS_TOKEN) {
    if (env.MODO_TESTE === '1') return json({ id, teste: true })
    return json({ erro: 'Pagamento indisponível no momento.' }, 503)
  }

  const origem = new URL(request.url).origin
  const r = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.MP_ACCESS_TOKEN}`, 'content-type': 'application/json', 'x-idempotency-key': id },
    body: JSON.stringify({
      transaction_amount: PRECO,
      description: `Retrospectiva - presente para ${presente.para}`,
      payment_method_id: 'pix',
      payer: { email },
      external_reference: id,
      notification_url: `${origem}/api/webhook`,
    }),
  })
  const pg = (await r.json().catch(() => null)) as any
  const dados = pg?.point_of_interaction?.transaction_data
  if (!r.ok || !dados?.qr_code) return json({ erro: 'Não deu pra gerar o Pix agora. Tente de novo.' }, 502)
  await env.DB.prepare('UPDATE presentes SET pagamento_id = ? WHERE id = ?').bind(String(pg.id), id).run()
  return json({ id, pix: { copiaECola: dados.qr_code, qrBase64: dados.qr_code_base64 } })
}
