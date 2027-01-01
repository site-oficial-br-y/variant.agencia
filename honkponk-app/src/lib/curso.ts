import { PLANS } from '@/lib/plans'
import type { Plan } from '@/lib/plans'

export type OpcaoCurso = 'curso' | 'kit'

export const CURSO: Record<OpcaoCurso, { nome: string; titulo: string; descricao: string; preco: number; itens: string[] }> = {
  curso: {
    nome: 'Curso',
    titulo: 'Honk Ponk — Curso de criação e venda de sites',
    descricao: 'Pagamento único',
    preco: 990,
    itens: ['10 aulas, da primeira página à venda', 'Prompts, proposta, contrato e planilha', 'Fotos, skills e modelos para baixar', 'Acesso sem mensalidade'],
  },
  kit: {
    nome: 'Curso + Honk Ponk',
    titulo: 'Honk Ponk — Curso + 1 mês do plano Freelancer',
    descricao: 'Pagamento único, sem renovação automática',
    preco: 1990,
    itens: ['As 10 aulas e todos os modelos', '1 mês do plano Freelancer', '10 buscas de empresas por dia', 'WhatsApp, Instagram e telefone de cada empresa'],
  },
}

export function planoAtivo(perfil: { plan?: string | null; plan_expires_at?: string | null } | null): Plan | null {
  const plano = perfil?.plan as Plan | undefined
  if (!plano || plano === 'free' || !PLANS[plano]) return null
  const vence = perfil?.plan_expires_at
  return !vence || new Date(vence).getTime() > Date.now() ? plano : null
}

/** O combo só é vendido a quem aproveita o mês de Honk Ponk. */
export function comboBloqueado(perfil: { plan?: string | null; plan_expires_at?: string | null } | null): string | null {
  const plano = planoAtivo(perfil)
  if (!plano) return null
  if (plano !== 'freelancer') return `Você já tem o plano ${PLANS[plano].name}, que inclui as buscas. Basta comprar o curso.`
  return perfil?.plan_expires_at ? null : 'O seu plano não tem data de vencimento. Basta comprar o curso.'
}

/** Para onde ir depois do login. Só aceita as páginas do curso, para o link não levar a outro site. */
export function destinoSeguro(next: string | null): string {
  return next && /^\/(curso|checkout\/curso(\?opcao=(curso|kit))?)$/.test(next) ? next : '/dashboard'
}
