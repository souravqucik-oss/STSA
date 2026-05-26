import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import RewardsClient from './RewardsClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Rewards | Syntro Tech Ambassadors' }

export default async function StudentRewardsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: rewards },
    { data: redemptions },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('rewards').select('*').eq('is_active', true).order('points_required', { ascending: true }),
    supabase.from('reward_redemptions').select('*, reward:rewards(*)').eq('user_id', authUser.id).order('created_at', { ascending: false }),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Rewards" />
      <div className="page-content">
        <RewardsClient user={profile as User} rewards={rewards || []} redemptions={redemptions || []} />
      </div>
    </>
  )
}
