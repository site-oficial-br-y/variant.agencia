import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from './DashboardClient'
import type { AvisoDoPlano } from '@/components/AvisoPlano'
import { PLANS } from '@/lib/plans'
import type { Plan } from '@/lib/plans'

const DIAS_DE_AVISO = 5
const DIA = 86400000

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let { data: profile } = await supabase.from('users_profiles').select('*').eq('id', user.id).single()
  if (!profile) {
    const { data: newProfile } = await supabase.from('users_profiles').insert({ id: user.id, email: user.email, plan: 'free', searches_today: 0, searches_reset_at: new Date().toISOString() }).select().single()
    profile = newProfile
  }

  let aviso: AvisoDoPlano | null = null

  // Verifica expiração do plano (planos pagos expiram em 30 dias)
  if (profile && profile.plan !== 'free' && !profile.team_owner_id && profile.plan_expires_at) {
    const falta = new Date(profile.plan_expires_at).getTime() - Date.now()
    if (falta >= 0 && falta <= DIAS_DE_AVISO * DIA) {
      const emSaoPaulo = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
      const fim = new Date(profile.plan_expires_at)
      aviso = {
        tipo: 'vencendo',
        plano: profile.plan as Plan,
        dias: Math.round((Date.parse(emSaoPaulo(fim)) - Date.parse(emSaoPaulo(new Date()))) / DIA),
        data: fim.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }),
      }
    }
    if (falta < 0) {
      aviso = { tipo: 'vencido', plano: profile.plan as Plan }
      await supabase.from('users_profiles').update({ plan: 'free', plan_expires_at: null }).eq('id', user.id)
      profile = { ...profile, plan: 'free', plan_expires_at: null }
    }
  }

  const [{ data: invite }, { data: teamMembers }, { data: historico }, { data: assinatura }] = await Promise.all([
    profile && profile.plan !== 'enterprise' && !profile.team_owner_id && user.email
      ? supabase.from('team_members').select('id, owner_id').eq('member_email', user.email).eq('status', 'pending').limit(1).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('team_members').select('*').eq('owner_id', user.id),
    supabase.from('search_logs').select('id, segment, service, location, all_brazil, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
    // A busca também derruba o plano vencido pra grátis e apaga a data, então quem
    // já foi assinante só é reconhecido pela linha que o pagamento deixou aqui.
    profile && profile.plan === 'free'
      ? supabase.from('subscriptions').select('plan').eq('user_id', user.id).not('mp_subscription_id', 'is', null).limit(1).maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  // Ativa convite de equipe pendente (plano Empresa)
  if (invite && profile) {
    await Promise.all([
      supabase.from('users_profiles').update({ plan: 'enterprise', team_owner_id: invite.owner_id }).eq('id', user.id),
      supabase.from('team_members').update({ status: 'active' }).eq('id', invite.id),
    ])
    profile = { ...profile, plan: 'enterprise', team_owner_id: invite.owner_id }
  }

  if (profile?.plan !== 'free' && aviso?.tipo === 'vencido') aviso = null
  const planoAntigo = assinatura?.plan as Plan | undefined
  if (!aviso && profile?.plan === 'free' && planoAntigo && planoAntigo !== 'free' && PLANS[planoAntigo]) {
    aviso = { tipo: 'vencido', plano: planoAntigo }
  }

  // Histórico de buscas — só pra planos pagos (freelancer pra cima)
  const searchHistory: { id: string; segment: string; service: string | null; location: string; all_brazil: boolean | null; created_at: string }[] =
    profile && profile.plan !== 'free' ? (historico || []) : []

  return <DashboardClient user={user} profile={profile} teamMembers={teamMembers || []} searchHistory={searchHistory} aviso={aviso} />
}
