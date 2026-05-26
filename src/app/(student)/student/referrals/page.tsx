import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import ReferralsClient from './ReferralsClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Referrals | Syntro Tech Ambassadors' }

export default async function StudentReferralsPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: courses },
    { data: existingReferrals },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    supabase.from('courses').select('*').eq('is_active', true).order('created_at', { ascending: false }),
    supabase.from('referrals').select('*').eq('user_id', authUser.id),
  ])

  // Auto-create referral entries for courses that don't have one yet
  const referralMap = new Map(existingReferrals?.map(r => [r.course_id, r]))
  const missingCourses = courses?.filter(c => !referralMap.has(c.id)) || []

  if (missingCourses.length > 0) {
    const toInsert = missingCourses.map(c => ({
      user_id: authUser.id,
      course_id: c.id,
      referral_code: `${profile?.referral_code || authUser.id.slice(0, 8)}-${c.id.slice(0, 6)}`,
    }))
    const { data: newRefs } = await supabase.from('referrals').insert(toInsert).select()
    newRefs?.forEach(r => referralMap.set(r.course_id, r))
  }

  const { data: allReferrals } = await supabase
    .from('referrals')
    .select('*, course:courses(*)')
    .eq('user_id', authUser.id)

  return (
    <>
      <Topbar user={profile as User} title="Referrals" />
      <div className="page-content">
        <ReferralsClient user={profile as User} referrals={allReferrals || []} courses={courses || []} />
      </div>
    </>
  )
}
