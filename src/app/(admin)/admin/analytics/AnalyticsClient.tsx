'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns'
import { motion } from 'framer-motion'
import { Users, CheckCircle, XCircle, Clock, Link2, ShoppingBag, Trophy, TrendingUp } from 'lucide-react'
import { formatPoints } from '@/lib/utils'

interface Props {
  transactions: any[]
  submissions: any[]
  referrals: any[]
  users: any[]
  tasks: any[]
}

const COLORS = ['#0057B8', '#FF7A00', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444']

export default function AnalyticsClient({ transactions, submissions, referrals, users, tasks }: Props) {
  // Generate last 14 days engagement data
  const last14Days = eachDayOfInterval({ start: subDays(new Date(), 13), end: new Date() })

  const engagementData = last14Days.map(day => {
    const dayStr = format(day, 'MMM dd')
    const dayStart = startOfDay(day).toISOString()
    const dayEnd = new Date(startOfDay(day).getTime() + 86400000).toISOString()

    const daySubs = submissions.filter(s => s.created_at >= dayStart && s.created_at < dayEnd).length
    const dayPoints = transactions
      .filter(t => t.created_at >= dayStart && t.created_at < dayEnd && t.points > 0)
      .reduce((sum, t) => sum + t.points, 0)
    const dayUsers = users.filter(u => u.created_at >= dayStart && u.created_at < dayEnd).length

    return { day: dayStr, submissions: daySubs, points: dayPoints, newAmbassadors: dayUsers }
  })

  // Submission status breakdown
  const submissionStatus = [
    { name: 'Approved', value: submissions.filter(s => s.status === 'approved').length, color: '#10b981' },
    { name: 'Pending', value: submissions.filter(s => s.status === 'submitted' || s.status === 'under_review').length, color: '#f59e0b' },
    { name: 'Rejected', value: submissions.filter(s => s.status === 'rejected').length, color: '#ef4444' },
    { name: 'Draft', value: submissions.filter(s => s.status === 'draft').length, color: '#94a3b8' },
  ].filter(d => d.value > 0)

  // Task categories breakdown
  const categoryMap: Record<string, number> = {}
  tasks.forEach(t => {
    const cat = t.category || 'Other'
    categoryMap[cat] = (categoryMap[cat] || 0) + 1
  })
  const taskCategories = Object.entries(categoryMap).map(([name, value]) => ({ name, value }))

  // Referral totals
  const totalClicks = referrals.reduce((sum, r) => sum + r.clicks, 0)
  const totalPurchases = referrals.reduce((sum, r) => sum + r.purchases, 0)
  const conversionRate = totalClicks > 0 ? ((totalPurchases / totalClicks) * 100).toFixed(1) : '0'

  // Point transactions by type
  const pointsByType: Record<string, number> = {}
  transactions.forEach(t => {
    pointsByType[t.type] = (pointsByType[t.type] || 0) + Math.max(0, t.points)
  })
  const pointsBreakdown = Object.entries(pointsByType).map(([name, value]) => ({
    name: name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    value
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 14px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{label}</p>
          {payload.map((p: any, i: number) => (
            <div key={i} style={{ fontSize: 12, color: p.color, marginBottom: 2 }}>
              {p.name}: <strong>{p.value}</strong>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div>
      {/* Summary KPIs */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Ambassadors', value: users.length, icon: Users, color: 'blue' },
          { label: 'Total Submissions', value: submissions.length, icon: CheckCircle, color: 'green' },
          { label: 'Total Points Awarded', value: formatPoints(transactions.filter(t => t.points > 0).reduce((s, t) => s + t.points, 0)), icon: Trophy, color: 'orange' },
          { label: 'Referral Clicks', value: totalClicks, icon: Link2, color: 'purple' },
          { label: 'Referral Purchases', value: totalPurchases, icon: ShoppingBag, color: 'teal' },
          { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'amber' },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className={`stat-card ${card.color}`}
          >
            <div className={`stat-icon ${card.color}`}><card.icon size={22} /></div>
            <div className="stat-info">
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="two-col" style={{ gap: 24, marginBottom: 24 }}>
        {/* Engagement line chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="card-title" style={{ marginBottom: 20 }}>14-Day Engagement</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="submissions" stroke="#0057B8" strokeWidth={2.5} dot={false} name="Submissions" />
              <Line type="monotone" dataKey="newAmbassadors" stroke="#FF7A00" strokeWidth={2.5} dot={false} name="New Ambassadors" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Submission Status pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
          <h3 className="card-title" style={{ marginBottom: 20 }}>Submission Status</h3>
          {submissionStatus.length === 0 ? (
            <div className="empty-state"><div className="empty-title">No submissions yet</div></div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={submissionStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                    {submissionStatus.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 8 }}>
                {submissionStatus.map(s => (
                  <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
                    <span style={{ color: '#64748B' }}>{s.name}: <strong>{s.value}</strong></span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="two-col" style={{ gap: 24 }}>
        {/* Points by day bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
          <h3 className="card-title" style={{ marginBottom: 20 }}>Daily Points Awarded</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={engagementData.slice(-10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="points" name="Points" fill="#0057B8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Points by source pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card">
          <h3 className="card-title" style={{ marginBottom: 20 }}>Points by Source</h3>
          {pointsBreakdown.length === 0 ? (
            <div className="empty-state"><div className="empty-title">No points awarded yet</div></div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pointsBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                    {pointsBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value} pts`, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 8 }}>
                {pointsBreakdown.map((p, i) => (
                  <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
                    <span style={{ color: '#64748B' }}>{p.name}: <strong>{p.value} pts</strong></span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Task categories */}
      {taskCategories.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="card" style={{ marginTop: 24 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Tasks by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={taskCategories} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} width={120} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Tasks" fill="#FF7A00" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}
