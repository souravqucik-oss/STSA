import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import StudentDashboardClient from './DashboardClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Dashboard | Syntro Tech Ambassadors' }

export default async function StudentDashboardPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  // Use admin client to bypass RLS for profile fetch
  const { data: profile } = await adminDb
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single()

  const [
    { data: activeTasks },
    { data: submissions },
    { data: referrals },
    { data: rewards },
    { data: leaderboard },
    { data: transactions },
  ] = await Promise.all([
    supabase.from('tasks').select('*').eq('status', 'active').order('deadline', { ascending: true }).limit(5),
    supabase.from('task_submissions').select('*, task:tasks(title, reward_points)').eq('user_id', authUser.id),
    supabase.from('referrals').select('clicks, purchases').eq('user_id', authUser.id),
    supabase.from('rewards').select('*').eq('is_active', true).order('points_required', { ascending: true }),
    adminDb.from('users').select('id, full_name, profile_picture_url, college_name, total_points').eq('role', 'student').eq('is_active', true).order('total_points', { ascending: false }).limit(5),
    supabase.from('point_transactions').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }).limit(5),
  ])

  const approved  = submissions?.filter(s => s.status === 'approved').length   || 0
  const rejected  = submissions?.filter(s => s.status === 'rejected').length   || 0
  const pending   = submissions?.filter(s => ['submitted','under_review'].includes(s.status)).length || 0
  const totalClicks    = referrals?.reduce((sum, r) => sum + (r.clicks    || 0), 0) ?? 0
  const totalPurchases = referrals?.reduce((sum, r) => sum + (r.purchases || 0), 0) ?? 0

  return (
    <>
      <Topbar user={profile as User} title="Dashboard" />
      <div className="page-content">
        <StudentDashboardClient
          user={profile as User}
          stats={{
            total_points:       profile?.total_points   || 0,
            pending_tasks:      pending,
            approved_tasks:     approved,
            rejected_tasks:     rejected,
            referral_clicks:    totalClicks,
            referral_purchases: totalPurchases,
            active_tasks:       activeTasks?.length      || 0,
          }}
          activeTasks={activeTasks    || []}
          rewards={rewards            || []}
          leaderboard={leaderboard    || []}
          transactions={transactions  || []}
          mySubmissions={submissions  || []}
        />
      </div>
    </>
  )
}
