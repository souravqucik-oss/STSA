import { createClient, createAdminClient } from '@/lib/supabase/server'
import Topbar from '@/components/shared/Topbar'
import CoursesClient from './CoursesClient'
import { User } from '@/types'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Courses | Admin' }

export default async function AdminCoursesPage() {
  const supabase = await createClient()
  const adminDb = createAdminClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()
  if (!authUser) return null

  const [
    { data: profile },
    { data: courses },
  ] = await Promise.all([
    adminDb.from('users').select('*').eq('id', authUser.id).single(),
    adminDb.from('courses').select('*').order('created_at', { ascending: false }),
  ])

  return (
    <>
      <Topbar user={profile as User} title="Referral Courses" />
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Referral Courses</h1>
            <p className="page-subtitle">Manage courses that ambassadors can refer to earn points</p>
          </div>
        </div>
        <CoursesClient courses={courses || []} />
      </div>
    </>
  )
}
