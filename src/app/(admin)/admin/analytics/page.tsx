import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import AnalyticsClient from './AnalyticsClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Analytics | Admin' }

export default async function AdminAnalyticsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: transactions },
    { data: submissions },
    { data: referrals },
    { data: users },
    { data: tasks },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('point_transactions').select('points, type, created_at').order('created_at', { ascending: true }),
    adminDb.from('task_submissions').select('status, created_at'),
    adminDb.from('referrals').select('clicks, purchases, created_at'),
    adminDb.from('users').select('created_at, total_points').eq('role', 'student').order('created_at', { ascending: true }),
    adminDb.from('tasks').select('category, status'),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Analytics" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Insights on ambassador engagement, tasks, and referrals</p>
          </div>
        </div>
        <AnalyticsClient
          transactions={transactions || []}
          submissions={submissions || []}
          referrals={referrals || []}
          users={users || []}
          tasks={tasks || []}
        />
      </div>
    </>
  )
}
