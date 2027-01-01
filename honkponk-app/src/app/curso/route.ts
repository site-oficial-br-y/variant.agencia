import { acessoAoCurso, lerCurso } from '@/lib/curso-acesso'

export const dynamic = 'force-dynamic'

const PAGINA = { 'ativo': 'aulas.html', 'sem-acesso': 'amostra.html', 'sem-login': 'vitrine.html', 'instavel': 'instavel.html' }

export async function GET() {
  const { estado } = await acessoAoCurso(true)
  const html = await lerCurso(PAGINA[estado])
  return new Response(new Uint8Array(html), {
    status: estado === 'instavel' ? 503 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  })
}
