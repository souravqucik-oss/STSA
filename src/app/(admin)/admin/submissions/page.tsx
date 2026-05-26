import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import SubmissionsClient from './SubmissionsClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Submissions | Admin' }

export default async function AdminSubmissionsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  // Fetch separately then merge — avoids FK join issues
  const [
    { data: profile },
    { data: submissions },
    { data: allUsers },
    { data: allTasks },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('task_submissions').select('*').order('created_at', { ascending: false }),
    adminDb.from('users').select('id, full_name, email, college_name'),
    adminDb.from('tasks').select('id, title, reward_points'),
  ])

  // Build lookup maps
  const userMap = Object.fromEntries((allUsers || []).map(u => [u.id, u]))
  const taskMap = Object.fromEntries((allTasks || []).map(t => [t.id, t]))

  // Manually join
  const enrichedSubmissions = (submissions || []).map(s => ({
    ...s,
    user: userMap[s.user_id] ?? null,
    task: taskMap[s.task_id] ?? null,
  }))

  return (
    <>
      <Topbar user={profile as User} title="Submissions Review" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Submissions</h1>
            <p className="page-subtitle">Review and approve/reject student task submissions</p>
          </div>
        </div>
        <SubmissionsClient submissions={enrichedSubmissions} />
      </div>
    </>
  )
}
