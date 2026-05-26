import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import ProfileClient from './ProfileClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Profile | Syntro Tech Ambassadors' }

export default async function StudentProfilePage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: transactions },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('point_transactions').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false }).limit(10),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Profile" />
      <div className="page-content">
        <ProfileClient user={profile as User} transactions={transactions || []} />
      </div>
    </>
  )
}
