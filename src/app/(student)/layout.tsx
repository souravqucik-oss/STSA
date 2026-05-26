import { redirect } from 'next/navigation'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import StudentSidebar from '@/components/shared/StudentSidebar'
import { User } from '@/types'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  // Regular client to verify session
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) redirect('/login')

  // Admin client (service role) to fetch profile — bypasses RLS
  const adminDb = createAdminClient()
  let { data: profile } = await adminDb
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single()

  // If no profile yet (trigger missed), auto-create it
  if (!profile) {
    await adminDb.from('users').upsert({
      id: authUser.id,
      email: authUser.email,
      full_name: authUser.user_metadata?.full_name ?? authUser.email?.split('@')[0] ?? 'Student',
      role: 'student',
      referral_code: authUser.id.slice(0, 8).toUpperCase(),
      is_active: true,
      total_points: 0,
    }, { onConflict: 'id' })

    const { data: newProfile } = await adminDb
      .from('users').select('*').eq('id', authUser.id).single()
    profile = newProfile
  }

  if (!profile) redirect('/login')

  // Admin visiting student area → redirect to admin dashboard
  if (profile.role === 'admin') redirect('/admin/dashboard')

  return (
    <div className="app-layout">
      <StudentSidebar user={profile as User} />
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
