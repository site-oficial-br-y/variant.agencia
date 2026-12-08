import { type Env, json, novoId, honk } from '../_tipos'

const OCASIOES = ['namoro', 'mae', 'pai', 'amizade', 'aniversario', 'natal']

export function limpa(p: any) {
  const txt = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)
  if (!p || !OCASIOES.includes(p.ocasiao)) return null
  const fotos = Array.isArray(p.fotos) ? p.fotos.slice(0, 12).filter((f: any) => /^f\/[\w-]+\.jpg$/.test(f?.key)).map((f: any) => ({ key: f.key, legenda: txt(f.legenda, 90), data: /^\d{4}-\d{2}$/.test(f.data || '') ? f.data : '' })) : []
  const vid = p.musica && /^[\w-]{11}$/.test(p.musica.videoId || '') ? p.musica.videoId : ''
  const prev = p.musica && /^https:\/\/[\w.-]+\.dzcdn\.net\//.test(p.musica.preview || '') ? String(p.musica.preview).slice(0, 300) : ''
  const m = p.musica && (vid || prev) ? { videoId: vid, preview: prev, titulo: txt(p.musica.titulo, 120), artista: txt(p.musica.artista, 80), capa: /^https:\/\//.test(p.musica.capa || '') ? String(p.musica.capa).slice(0, 300) : '' } : null
  const desde = /^\d{4}-\d{2}-\d{2}$/.test(p.desde) ? p.desde : ''
  const lista = (v: unknown, max: number, n: number) => Array.isArray(v) ? v.map(x => txt(x, n)).filter(Boolean).slice(0, max) : []
  const q = p.quiz && typeof p.quiz === 'object' ? { pergunta: txt(p.quiz.pergunta, 120), opcoes: lista(p.quiz.opcoes, 4, 60), certa: Number(p.quiz.certa) || 0 } : null
  const quiz = q && q.pergunta && q.opcoes.length >= 2 && q.certa >= 0 && q.certa < q.opcoes.length ? q : null
  const out = {
    ocasiao: p.ocasiao, para: txt(p.para, 40), de: txt(p.de, 40), desde, fotos, musica: m, mensagem: txt(p.mensagem, 900),
    motivos: lista(p.motivos, 5, 120), vales: lista(p.vales, 4, 60), roleta: lista(p.roleta, 8, 40), quiz,
    ceu: !!p.ceu, numeros: !!p.numeros,
    ceuLocal: p.ceuLocal && Number.isFinite(+p.ceuLocal.lat) && Number.isFinite(+p.ceuLocal.lon) && Math.abs(+p.ceuLocal.lat) <= 90 && Math.abs(+p.ceuLocal.lon) <= 180 ? { nome: txt(p.ceuLocal.nome, 80), lat: +p.ceuLocal.lat, lon: +p.ceuLocal.lon } : null,
    ceuHora: /^\d{2}:\d{2}$/.test(p.ceuHora || '') ? p.ceuHora : '21:00', capa: Math.max(0, Math.min(fotos.length - 1, Number(p.capa) || 0)),
  }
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
  const chave = novoId(16)
  await env.DB.prepare('INSERT INTO presentes (id, dados, email) VALUES (?, ?, ?)').bind(id, JSON.stringify({ ...presente, _chave: chave }), email).run()

  if (env.MODO_TESTE === '1') return json({ id, chave, teste: true })

  const r = await fetch(`${honk(env)}/api/retro/checkout`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ref: id, email }),
  })
  const d = (await r.json().catch(() => null)) as { url?: string } | null
  if (!r.ok || !d?.url) return json({ erro: 'Não deu pra gerar o pagamento agora. Tente de novo.' }, 502)
  return json({ id, chave, checkout: d.url })
}
