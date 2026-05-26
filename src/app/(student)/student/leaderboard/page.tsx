import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import LeaderboardClient from './LeaderboardClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Leaderboard | Syntro Tech Ambassadors' }

export default async function LeaderboardPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: allTime },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('users')
      .select('id, full_name, profile_picture_url, college_name, total_points, state')
      .eq('role', 'student')
      .eq('is_active', true)
      .order('total_points', { ascending: false })
      .limit(50),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Leaderboard" />
      <div className="page-content">
        <LeaderboardClient entries={allTime || []} currentUserId={authUser.id} />
      </div>
    </>
  )
}
