import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import TaskFormClient from '../TaskFormClient'
import { User } from '@/types'

export const metadata = { title: 'Create Task | Admin' }

export default async function CreateTaskPage() {
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  const adminDb = createAdminClient()
  const { data: profile } = await adminDb.from('users').select('*').eq('id', authUser!.id).single()

  return (
    <>
      <Topbar user={profile as User} title="Create Task" />
      <div className="page-content">
        <TaskFormClient mode="create" userId={authUser!.id} />
      </div>
    </>
  )
}
