export type Progresso = { fim: Record<string, 1>; ck: Record<string, number>; via?: 'cel' | 'gratis' | 'code'; viaEm?: number }

const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {})

/** Guarda só o que o curso usa. Nos itens marcados, o número é o horário: positivo marcado, negativo desmarcado. */
export function limpa(bruto: unknown): Progresso {
  const b = objeto(bruto)
  const fim: Record<string, 1> = {}
  const ck: Record<string, number> = {}
  for (const k of Object.keys(objeto(b.fim)).slice(0, 50)) if (/^\d{1,2}$/.test(k)) fim[k] = 1
  for (const [k, v] of Object.entries(objeto(b.ck)).slice(0, 400)) if (/^\d{1,2}\.\d{1,2}\.\d{1,2}$/.test(k) && Number.isFinite(v)) ck[k] = Number(v)
  const via = b.via === 'code' || b.via === 'gratis' || b.via === 'cel' ? b.via : undefined
  return { fim, ck, ...(via ? { via, viaEm: Number.isFinite(b.viaEm) ? Number(b.viaEm) : 0 } : {}) }
}

/** Junta dois aparelhos sem perder aula concluída. */
export function junta(a: Progresso, b: Progresso): Progresso {
  const ck = { ...a.ck }
  for (const [k, v] of Object.entries(b.ck)) if (ck[k] === undefined || Math.abs(v) >= Math.abs(ck[k])) ck[k] = v
  const v = (b.viaEm ?? -1) >= (a.viaEm ?? -1) ? b : a
  return { fim: { ...a.fim, ...b.fim }, ck, ...(v.via ? { via: v.via, viaEm: v.viaEm } : {}) }
}
