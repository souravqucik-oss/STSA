import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import PurchasesClient from './PurchasesClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Purchases | Admin' }

export default async function AdminPurchasesPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: purchases },
    { data: referrals },
    { data: courses },
    { data: allUsers },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('purchases').select('*').order('created_at', { ascending: false }),
    adminDb.from('referrals').select('id, referral_code, user_id'),
    adminDb.from('courses').select('id, title'),
    adminDb.from('users').select('id, full_name, email'),
  ])

  const courseMap   = Object.fromEntries((courses   || []).map(c => [c.id, c]))
  const referralMap = Object.fromEntries((referrals || []).map(r => [r.id, r]))
  const userMap     = Object.fromEntries((allUsers  || []).map(u => [u.id, u]))

  const enrichedPurchases = (purchases || []).map(p => {
    const ref = referralMap[p.referral_id]
    return {
      ...p,
      course:   courseMap[p.course_id] ?? null,
      referral: ref ? { ...ref, user: userMap[ref.user_id] ?? null } : null,
    }
  })

  return (
    <>
      <Topbar user={profile as User} title="Purchase Verification" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Purchase Verification</h1>
            <p className="page-subtitle">Verify referral purchases to credit ambassador points</p>
          </div>
        </div>
        <PurchasesClient purchases={enrichedPurchases} adminId={authUser.id} />
      </div>
    </>
  )
}
