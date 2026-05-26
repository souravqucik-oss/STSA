import { createClient, createAdminClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Topbar from '@/components/shared/Topbar'
import TaskDetailClient from './TaskDetailClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: task },
    { data: submission },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('tasks').select('*').eq('id', id).single(),
    supabase.from('task_submissions').select('*').eq('task_id', id).eq('user_id', authUser.id).maybeSingle(),
  ])

  if (!task) notFound()

  return (
    <>
      <Topbar user={profile as User} title="Task Detail" />
      <div className="page-content">
        <TaskDetailClient task={task} submission={submission} userId={authUser.id} />
      </div>
    </>
  )
}
