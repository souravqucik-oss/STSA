import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import AmbassadorsClient from './AmbassadorsClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Ambassadors | Admin' }

export default async function AdminAmbassadorsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: ambassadors },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb
      .from('users')
      .select('*')
      .eq('role', 'student')
      .order('total_points', { ascending: false }),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Ambassadors" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Student Ambassadors</h1>
            <p className="page-subtitle">View and manage all registered ambassadors</p>
          </div>
        </div>
        <AmbassadorsClient ambassadors={ambassadors || []} />
      </div>
    </>
  )
}
