import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import AdminTasksClient from './TasksClient'
import { User } from '@/types'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Tasks | Admin' }

export default async function AdminTasksPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: tasks },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('tasks').select('*').order('created_at', { ascending: false }),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Task Management" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Tasks</h1>
            <p className="page-subtitle">Create and manage ambassador tasks</p>
          </div>
          <Link href="/admin/tasks/create" className="btn btn-primary" style={{ gap: 8 }}>
            <Plus size={15} /> Create Task
          </Link>
        </div>
        <AdminTasksClient tasks={tasks || []} />
      </div>
    </>
  )
}
