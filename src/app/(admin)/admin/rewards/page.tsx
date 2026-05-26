import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import RewardsAdminClient from './RewardsAdminClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Rewards | Admin' }

export default async function AdminRewardsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: rewards },
    { data: redemptions },
    { data: allUsers },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('rewards').select('*').order('points_required', { ascending: true }),
    adminDb.from('reward_redemptions').select('*').order('created_at', { ascending: false }),
    adminDb.from('users').select('id, full_name, email'),
  ])

  const rewardMap = Object.fromEntries((rewards || []).map(r => [r.id, r]))
  const userMap   = Object.fromEntries((allUsers  || []).map(u => [u.id, u]))

  const enrichedRedemptions = (redemptions || []).map(r => ({
    ...r,
    user:   userMap[r.user_id]     ?? null,
    reward: rewardMap[r.reward_id] ?? null,
  }))

  return (
    <>
      <Topbar user={profile as User} title="Rewards Management" />
      <div className="page-content">
        <RewardsAdminClient
          rewards={rewards || []}
          redemptions={enrichedRedemptions}
          adminId={authUser.id}
        />
      </div>
    </>
  )
}
