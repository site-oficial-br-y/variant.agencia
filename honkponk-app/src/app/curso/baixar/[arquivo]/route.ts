import { NextRequest, NextResponse } from 'next/server'
import { acessoAoCurso, lerCurso } from '@/lib/curso-acesso'

export const dynamic = 'force-dynamic'

const ARQUIVOS = [
  'briefing.docx', 'proposta.docx', 'contrato.docx', 'planilha-contatos.xlsx',
  'fotos-brasa27.zip', 'prototipo-volta-ja.html', 'logo-3d.py',
  'metodo-honk.md', 'metodo-honk.pdf', 'metodo-honk.zip', 'frontend-design.zip', 'web-design-guidelines.zip', 'gsap-core.zip', 'gsap-scrolltrigger.zip', 'motion-design.zip',
]
const DAS_AULAS_GRATIS = ['briefing.docx', 'fotos-brasa27.zip']

export async function GET(request: NextRequest, { params }: { params: { arquivo: string } }) {
  if (!ARQUIVOS.includes(params.arquivo)) return new NextResponse('Arquivo não encontrado.', { status: 404 })
  const { estado } = await acessoAoCurso()
  if (estado === 'sem-login') return NextResponse.redirect(new URL('/login?next=/curso', request.url))
  if (estado === 'instavel') return new NextResponse('Não foi possível confirmar o seu acesso agora. Tente de novo em instantes.', { status: 503 })
  if (estado !== 'ativo' && !DAS_AULAS_GRATIS.includes(params.arquivo)) return NextResponse.redirect(new URL('/curso', request.url))
  const arquivo = await lerCurso('baixar', params.arquivo)
  return new Response(new Uint8Array(arquivo), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${params.arquivo}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
