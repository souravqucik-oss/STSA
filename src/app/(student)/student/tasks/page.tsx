import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import Link from 'next/link'
import { User, Task, TaskSubmission } from '@/types'
import { formatDate, getStatusColor, getStatusLabel, isDeadlinePassed } from '@/lib/utils'
import { Calendar, Trophy, CheckCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tasks | Syntro Tech Ambassadors' }

export default async function StudentTasksPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: tasks },
    { data: submissions },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('tasks').select('*').eq('status', 'active').order('deadline', { ascending: true }),
    supabase.from('task_submissions').select('*').eq('user_id', authUser.id),
  ])

  const submissionMap = new Map(submissions?.map(s => [s.task_id, s]))

  return (
    <>
      <Topbar user={profile as User} title="Tasks" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Available Tasks</h1>
            <p className="page-subtitle">Complete tasks to earn points and unlock rewards</p>
          </div>
        </div>

        {!tasks || tasks.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon"><CheckCircle size={24} /></div>
              <div className="empty-title">No active tasks</div>
              <div className="empty-desc">New tasks will appear here when the admin publishes them.</div>
            </div>
          </div>
        ) : (
          <div className="cards-grid">
            {tasks.map((task: Task) => {
              const sub = submissionMap.get(task.id)
              const expired = isDeadlinePassed(task.deadline)
              return (
                <div key={task.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}>
                  {/* Top colored bar */}
                  <div style={{ height: 4, background: sub?.status === 'approved' ? 'linear-gradient(90deg,#10b981,#34d399)' : expired ? 'linear-gradient(90deg,#ef4444,#f87171)' : 'linear-gradient(90deg,#0057B8,#3b82f6)' }} />
                  <div style={{ padding: 22 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                      <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 15, color: '#1E293B', flex: 1 }}>{task.title}</h3>
                      {sub ? (
                        <span className={`badge ${getStatusColor(sub.status).includes('emerald') ? 'badge-green' : getStatusColor(sub.status).includes('purple') ? 'badge-purple' : getStatusColor(sub.status).includes('blue') ? 'badge-blue' : getStatusColor(sub.status).includes('red') ? 'badge-red' : 'badge-amber'}`}>
                          {getStatusLabel(sub.status)}
                        </span>
                      ) : expired ? (
                        <span className="badge badge-red">Expired</span>
                      ) : (
                        <span className="badge badge-blue">New</span>
                      )}
                    </div>

                    {task.description && (
                      <p style={{ fontSize: 13, color: '#64748B', marginBottom: 16, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {task.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
                      <span style={{ fontSize: 12, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={12} />
                        {task.deadline ? formatDate(task.deadline) : 'No deadline'}
                      </span>
                      {task.category && (
                        <span className="badge badge-gray">{task.category}</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="points-badge">
                        <Trophy size={12} />
                        {task.reward_points} points
                      </span>
                      {!expired || sub ? (
                        <Link href={`/student/tasks/${task.id}`} className="btn btn-sm btn-primary">
                          {sub ? 'View Submission' : 'Submit Task'}
                        </Link>
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>Deadline passed</span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
