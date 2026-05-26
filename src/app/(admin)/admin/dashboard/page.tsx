import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import AdminDashboardClient from './DashboardClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Admin Dashboard | Syntro Tech' }

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  // ALL queries use adminDb (service role) to bypass RLS and see all data
  const [
    profileRes,
    ambassadorsRes,
    activeAmbassadorsRes,
    tasksRes,
    submissionsRes,
    pendingRes,
    approvedRes,
    topAmbassadorsRes,
    recentSubsRes,
    recentSubUsersRes,
    recentSubTasksRes,
    referralStatsRes,
    recentTasksRes,
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    adminDb.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student').eq('is_active', true),
    adminDb.from('tasks').select('*', { count: 'exact', head: true }),
    adminDb.from('task_submissions').select('*', { count: 'exact', head: true }),
    adminDb.from('task_submissions').select('*', { count: 'exact', head: true }).in('status', ['submitted', 'under_review']),
    adminDb.from('task_submissions').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
    adminDb.from('users').select('id, full_name, profile_picture_url, college_name, total_points').eq('role', 'student').order('total_points', { ascending: false }).limit(5),
    adminDb.from('task_submissions').select('id, status, created_at, user_id, task_id').order('created_at', { ascending: false }).limit(5),
    adminDb.from('users').select('id, full_name'),
    adminDb.from('tasks').select('id, title, reward_points'),
    adminDb.from('referrals').select('clicks, purchases'),
    adminDb.from('tasks').select('*').order('created_at', { ascending: false }).limit(5),
  ])

  // Manual join for recent submissions
  const userMap = Object.fromEntries((recentSubUsersRes.data || []).map(u => [u.id, u]))
  const taskMap = Object.fromEntries((recentSubTasksRes.data || []).map(t => [t.id, t]))
  const recentSubmissions = (recentSubsRes.data || []).map(s => ({
    ...s,
    user: userMap[s.user_id] ?? null,
    task: taskMap[s.task_id] ?? null,
  }))


  const profile          = profileRes.data
  const totalAmbassadors    = ambassadorsRes.count       ?? 0
  const activeAmbassadors   = activeAmbassadorsRes.count ?? 0
  const totalTasks          = tasksRes.count             ?? 0
  const totalSubmissions    = submissionsRes.count       ?? 0
  const pendingSubmissions  = pendingRes.count           ?? 0
  const approvedSubmissions = approvedRes.count          ?? 0

  const approvalRate   = totalSubmissions > 0 ? Math.round((approvedSubmissions / totalSubmissions) * 100) : 0
  const totalClicks    = referralStatsRes.data?.reduce((sum, r) => sum + (r.clicks    || 0), 0) ?? 0
  const totalPurchases = referralStatsRes.data?.reduce((sum, r) => sum + (r.purchases || 0), 0) ?? 0

  return (
    <>
      <Topbar user={profile as User} title="Admin Dashboard" />
      <div className="page-content">
        <AdminDashboardClient
          stats={{
            total_ambassadors:        totalAmbassadors,
            active_ambassadors:       activeAmbassadors,
            total_tasks:              totalTasks,
            total_submissions:        totalSubmissions,
            pending_submissions:      pendingSubmissions,
            approval_rate:            approvalRate,
            total_referral_clicks:    totalClicks,
            total_referral_purchases: totalPurchases,
          }}
          topAmbassadors={topAmbassadorsRes.data    || []}
          recentSubmissions={recentSubmissions}
          recentTasks={recentTasksRes.data          || []}
        />
      </div>
    </>
  )
}
