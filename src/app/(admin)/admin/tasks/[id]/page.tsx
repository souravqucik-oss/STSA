import { createClient, createAdminClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Topbar from '@/components/shared/Topbar'
import TaskFormClient from '../TaskFormClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: task },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('tasks').select('*').eq('id', id).single(),
  ])

  if (!task) notFound()

  return (
    <>
      <Topbar user={profile as User} title="Edit Task" />
      <div className="page-content">
        <TaskFormClient mode="edit" task={task} userId={authUser.id} />
      </div>
    </>
  )
}
