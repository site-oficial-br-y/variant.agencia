import { NextRequest, NextResponse } from 'next/server'
import { acessoAoCurso } from '@/lib/curso-acesso'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const { estado } = await acessoAoCurso(request.nextUrl.searchParams.get('procurar') === '1')
  return NextResponse.json({ estado }, { headers: { 'Cache-Control': 'no-store' } })
}
