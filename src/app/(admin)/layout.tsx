import { redirect } from 'next/navigation'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/shared/AdminSidebar'
import { User } from '@/types'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Use regular client to get authenticated user from session
  const supabase = await createClient()
  const { data: { user: authUser } } = await supabase.auth.getUser()

  if (!authUser) redirect('/login')

  // Use admin client (service role) to fetch profile — bypasses RLS completely
  const adminDb = createAdminClient()
  let { data: profile } = await adminDb
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single()

  // If profile doesn't exist yet (trigger missed), auto-create it
  if (!profile) {
    await adminDb.from('users').upsert({
      id: authUser.id,
      email: authUser.email,
      full_name: authUser.user_metadata?.full_name ?? 'Admin',
      role: 'admin',
      referral_code: 'ADMIN' + authUser.id.slice(0, 6).toUpperCase(),
      is_active: true,
      total_points: 0,
    }, { onConflict: 'id' })

    const { data: newProfile } = await adminDb
      .from('users').select('*').eq('id', authUser.id).single()
    profile = newProfile
  }

  // Not an admin → go to login (avoid student loop)
  if (!profile || profile.role !== 'admin') redirect('/login')

  return (
    <div className="app-layout">
      <AdminSidebar user={profile as User} />
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
