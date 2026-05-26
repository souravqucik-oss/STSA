'use client'

import { useState } from 'react'
import { User, Course } from '@/types'
import { generateReferralLink, formatPoints } from '@/lib/utils'
import { Copy, Check, ExternalLink, Trophy, Link2, ShoppingBag, TrendingUp, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'

interface Referral {
  id: string
  user_id: string
  course_id: string
  referral_code: string
  clicks: number
  purchases: number
  course?: Course
}

interface Props {
  user: User
  referrals: Referral[]
  courses: Course[]
}

export default function ReferralsClient({ user, referrals, courses }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const totalClicks = referrals.reduce((sum, r) => sum + r.clicks, 0)
  const totalPurchases = referrals.reduce((sum, r) => sum + r.purchases, 0)
  const conversionRate = totalClicks > 0 ? ((totalPurchases / totalClicks) * 100).toFixed(1) : '0.0'

  const copyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const getCategoryEmoji = (category: string | null) => {
    const map: Record<string, string> = {
      'ui/ux': '🎨', 'design': '🎨', 'development': '💻', 'web': '🌐',
      'marketing': '📢', 'data': '📊', 'ai': '🤖', 'business': '💼',
    }
    if (!category) return '📚'
    return map[category.toLowerCase()] || '📚'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Referrals</h1>
          <p className="page-subtitle">Share your unique links and earn points for every verified purchase</p>
        </div>
      </div>

      {/* Overview stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 28 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }} className="stat-card purple">
          <div className="stat-icon purple"><Link2 size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{totalClicks}</div>
            <div className="stat-label">Total Clicks</div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card green">
          <div className="stat-icon green"><ShoppingBag size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{totalPurchases}</div>
            <div className="stat-label">Purchases</div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card teal">
          <div className="stat-icon teal"><TrendingUp size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{conversionRate}%</div>
            <div className="stat-label">Conversion Rate</div>
          </div>
        </motion.div>
      </div>

      {/* Course referral cards */}
      {referrals.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><BookOpen size={24} /></div>
            <div className="empty-title">No courses available</div>
            <div className="empty-desc">Referral courses will appear here once the admin adds them.</div>
          </div>
        </div>
      ) : (
        <div className="cards-grid">
          {referrals.map((ref, idx) => {
            const course = ref.course
            if (!course) return null
            const refLink = generateReferralLink(ref.referral_code, course.id.slice(0, 8))
            const convRate = ref.clicks > 0 ? ((ref.purchases / ref.clicks) * 100).toFixed(1) : '0.0'

            return (
              <motion.div
                key={ref.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}
              >
                {course.banner_url && (
                  <div style={{ height: 120, background: `url(${course.banner_url}) center/cover no-repeat, linear-gradient(135deg, #0057B8, #003d82)` }} />
                )}
                {!course.banner_url && (
                  <div style={{ height: 80, background: 'linear-gradient(135deg, #0057B8, #003d82)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
                    {getCategoryEmoji(course.category)}
                  </div>
                )}

                <div style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 14, color: '#1E293B', flex: 1 }}>{course.title}</h3>
                    <span className="points-badge" style={{ marginLeft: 8, flexShrink: 0 }}>
                      <Trophy size={11} /> {course.reward_points} pts
                    </span>
                  </div>

                  {course.description && (
                    <p style={{ fontSize: 12, color: '#64748B', marginBottom: 14, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {course.description}
                    </p>
                  )}

                  {/* Stats row */}
                  <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                    <div style={{ textAlign: 'center', flex: 1, background: '#f8fafc', borderRadius: 8, padding: '8px 6px' }}>
                      <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#0057B8' }}>{ref.clicks}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Clicks</div>
                    </div>
                    <div style={{ textAlign: 'center', flex: 1, background: '#f8fafc', borderRadius: 8, padding: '8px 6px' }}>
                      <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#10b981' }}>{ref.purchases}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Sales</div>
                    </div>
                    <div style={{ textAlign: 'center', flex: 1, background: '#f8fafc', borderRadius: 8, padding: '8px 6px' }}>
                      <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, color: '#FF7A00' }}>{convRate}%</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Conv.</div>
                    </div>
                  </div>

                  {/* Referral link */}
                  <div className="referral-link-box" style={{ marginBottom: 14 }}>
                    <span className="referral-link-text">{refLink}</span>
                    <button
                      onClick={() => copyLink(refLink, ref.id)}
                      className="btn btn-sm btn-primary"
                      id={`copy-${ref.id}`}
                      style={{ gap: 5, flexShrink: 0, padding: '6px 12px', fontSize: 12 }}
                    >
                      {copied === ref.id ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                    </button>
                  </div>

                  <a href={course.purchase_link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center', gap: 6, fontSize: 12 }}>
                    <ExternalLink size={12} /> View Course
                  </a>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
