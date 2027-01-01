import { readFile } from 'fs/promises'
import path from 'path'
import { createClient } from '@/lib/supabase/server'
import { procuraCompra } from '@/lib/curso-pagamento'

export type Acesso = { estado: 'ativo' | 'sem-acesso' | 'sem-login' | 'instavel'; userId?: string; email?: string }

/** 'instavel' existe para quem já pagou nunca ver a tela de compra só porque o banco falhou. */
export async function acessoAoCurso(procurar = false): Promise<Acesso> {
  const supabase = createClient()
  const { data: { user }, error: erroLogin } = await supabase.auth.getUser()
  if (!user) return { estado: erroLogin?.name === 'AuthRetryableFetchError' ? 'instavel' : 'sem-login' }
  const quem = { userId: user.id, email: user.email }
  const consulta = () => supabase.from('course_access').select('id').eq('user_id', user.id).eq('status', 'ativo').limit(1)

  let { data, error } = await consulta()
  if (error) ({ data, error } = await consulta())
  if (error) return { estado: 'instavel', ...quem }
  if (data?.length) return { estado: 'ativo', ...quem }
  if (procurar && await procuraCompra(user.id)) {
    ({ data } = await consulta())
    if (data?.length) return { estado: 'ativo', ...quem }
  }
  return { estado: 'sem-acesso', ...quem }
}

export const lerCurso = (...partes: string[]) => readFile(path.join(process.cwd(), 'conteudo', 'curso', ...partes))
