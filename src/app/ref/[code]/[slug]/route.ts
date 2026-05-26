import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { code: string; slug: string } }
) {
  const supabase = await createClient()

  // Find referral by code
  const { data: referral } = await supabase
    .from('referrals')
    .select('*, course:courses(purchase_link)')
    .eq('referral_code', params.code)
    .single()

  if (!referral) {
    return NextResponse.json({ error: 'Invalid referral link' }, { status: 404 })
  }

  // Track click
  await supabase.from('referral_clicks').insert({
    referral_id: referral.id,
    ip_address: request.headers.get('x-forwarded-for') || 'unknown',
    user_agent: request.headers.get('user-agent') || 'unknown',
  })

  // Increment click count
  await supabase
    .from('referrals')
    .update({ clicks: referral.clicks + 1 })
    .eq('id', referral.id)

  // Redirect to course purchase link
  const purchaseLink = referral.course?.purchase_link
  if (purchaseLink) {
    return NextResponse.redirect(purchaseLink)
  }

  return NextResponse.json({ error: 'Course not found' }, { status: 404 })
}
