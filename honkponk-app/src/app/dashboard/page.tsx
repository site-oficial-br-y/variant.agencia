import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from './DashboardClient'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let { data: profile } = await supabase.from('users_profiles').select('*').eq('id', user.id).single()
  if (!profile) {
    const { data: newProfile } = await supabase.from('users_profiles').insert({ id: user.id, email: user.email, plan: 'free', searches_today: 0, searches_reset_at: new Date().toISOString() }).select().single()
    profile = newProfile
  }

  // Verifica expiração do plano (planos pagos expiram em 30 dias)
  if (profile && profile.plan !== 'free' && !profile.team_owner_id && profile.plan_expires_at) {
    if (new Date(profile.plan_expires_at) < new Date()) {
      await supabase.from('users_profiles').update({ plan: 'free', plan_expires_at: null }).eq('id', user.id)
      profile = { ...profile, plan: 'free', plan_expires_at: null }
    }
  }

  const [{ data: invite }, { data: teamMembers }, { data: historico }] = await Promise.all([
    profile && profile.plan !== 'enterprise' && !profile.team_owner_id && user.email
      ? supabase.from('team_members').select('id, owner_id').eq('member_email', user.email).eq('status', 'pending').limit(1).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('team_members').select('*').eq('owner_id', user.id),
    supabase.from('search_logs').select('id, segment, service, location, all_brazil, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10),
  ])

  // Ativa convite de equipe pendente (plano Empresa)
  if (invite && profile) {
    await Promise.all([
      supabase.from('users_profiles').update({ plan: 'enterprise', team_owner_id: invite.owner_id }).eq('id', user.id),
      supabase.from('team_members').update({ status: 'active' }).eq('id', invite.id),
    ])
    profile = { ...profile, plan: 'enterprise', team_owner_id: invite.owner_id }
  }

  // Histórico de buscas — só pra planos pagos (freelancer pra cima)
  const searchHistory: { id: string; segment: string; service: string | null; location: string; all_brazil: boolean | null; created_at: string }[] =
    profile && profile.plan !== 'free' ? (historico || []) : []

  return <DashboardClient user={user} profile={profile} teamMembers={teamMembers || []} searchHistory={searchHistory} />
}
