'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { AdminStats, Task } from '@/types'
import { formatPoints, getInitials, formatDate, getStatusLabel } from '@/lib/utils'
import { Users, CheckSquare, FileText, Clock, TrendingUp, Link2, ShoppingCart, Trophy, ArrowRight, Plus, RefreshCw } from 'lucide-react'

interface Props {
  stats: AdminStats
  topAmbassadors: any[]
  recentSubmissions: any[]
  recentTasks: Task[]
}

const statCards = [
  { key: 'total_ambassadors', label: 'Total Ambassadors', icon: Users, color: 'blue' },
  { key: 'active_ambassadors', label: 'Active Ambassadors', icon: TrendingUp, color: 'green' },
  { key: 'total_tasks', label: 'Total Tasks', icon: CheckSquare, color: 'purple' },
  { key: 'total_submissions', label: 'Total Submissions', icon: FileText, color: 'teal' },
  { key: 'pending_submissions', label: 'Pending Review', icon: Clock, color: 'amber' },
  { key: 'approval_rate', label: 'Approval Rate (%)', icon: Trophy, color: 'orange' },
  { key: 'total_referral_clicks', label: 'Referral Clicks', icon: Link2, color: 'purple' },
  { key: 'total_referral_purchases', label: 'Referral Purchases', icon: ShoppingCart, color: 'green' },
]

export default function AdminDashboardClient({ stats, topAmbassadors, recentSubmissions, recentTasks }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [isLive, setIsLive] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const refresh = useCallback(() => {
    setRefreshing(true)
    router.refresh()
    setLastUpdated(new Date())
    setTimeout(() => setRefreshing(false), 800)
  }, [router])

  useEffect(() => {
    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'users' }, () => refresh())
      .on('postgres_changes', { event: '*',      schema: 'public', table: 'task_submissions' }, () => refresh())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tasks' }, () => refresh())
      .on('postgres_changes', { event: '*',      schema: 'public', table: 'referrals' }, () => refresh())
      .subscribe((status) => setIsLive(status === 'SUBSCRIBED'))

    return () => { supabase.removeChannel(channel) }
  }, [])

  return (
    <div>
      {/* Welcome + Live Indicator */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 22, color: '#1E293B' }}>
            Platform Overview 📊
          </h2>
          <p style={{ color: '#64748B', fontSize: 14, marginTop: 4 }}>
            Monitor ambassador activity, tasks, and referrals in real time.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Live badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: isLive ? 'rgba(16,185,129,0.1)' : 'rgba(148,163,184,0.1)', borderRadius: 20, border: `1px solid ${isLive ? 'rgba(16,185,129,0.3)' : 'rgba(148,163,184,0.3)'}` }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: isLive ? '#10b981' : '#94a3b8', animation: isLive ? 'pulse 2s infinite' : 'none' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: isLive ? '#10b981' : '#94a3b8' }}>{isLive ? 'Live' : 'Connecting...'}</span>
          </div>
          {/* Last updated */}
          <span style={{ fontSize: 11, color: '#94a3b8' }}>Updated {lastUpdated.toLocaleTimeString()}</span>
          {/* Manual refresh */}
          <button
            onClick={refresh}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: 'white', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#64748B', transition: 'all 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
            onMouseLeave={e => (e.currentTarget.style.background = 'white')}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
      </motion.div>

      {/* Stats grid */}
      <motion.div
        className="stats-grid"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
        style={{ marginBottom: 28 }}
      >
        {statCards.map(card => (
          <motion.div
            key={card.key}
            className={`stat-card ${card.color}`}
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
          >
            <div className={`stat-icon ${card.color}`}><card.icon size={22} /></div>
            <div className="stat-info">
              <div className="stat-value">
                {card.key === 'approval_rate' ? `${stats[card.key as keyof AdminStats]}%` : formatPoints(stats[card.key as keyof AdminStats] as number)}
              </div>
              <div className="stat-label">{card.label}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
        <Link href="/admin/tasks/create" className="btn btn-primary" style={{ gap: 8 }}>
          <Plus size={15} /> Create Task
        </Link>
        <Link href="/admin/submissions" className="btn btn-accent" style={{ gap: 8 }}>
          <FileText size={15} /> Review Submissions
          {stats.pending_submissions > 0 && (
            <span style={{ background: 'rgba(255,255,255,0.3)', padding: '1px 7px', borderRadius: 100, fontSize: 12 }}>
              {stats.pending_submissions}
            </span>
          )}
        </Link>
        <Link href="/admin/courses" className="btn btn-secondary" style={{ gap: 8 }}>
          <Plus size={15} /> Add Course
        </Link>
        <Link href="/admin/ambassadors" className="btn btn-secondary" style={{ gap: 8 }}>
          <Users size={15} /> View Ambassadors
        </Link>
      </div>

      <div className="two-col" style={{ gap: 24, marginBottom: 24 }}>
        {/* Recent Submissions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Submissions</h3>
            <Link href="/admin/submissions" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recentSubmissions.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <div className="empty-title">No submissions yet</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentSubmissions.map(sub => (
                <div key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div className="avatar sm">{getInitials(sub.user?.full_name)}</div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {sub.task?.title}
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{sub.user?.full_name}</div>
                  </div>
                  <span className={`badge ${sub.status === 'approved' ? 'badge-green' : sub.status === 'rejected' ? 'badge-red' : sub.status === 'submitted' ? 'badge-blue' : 'badge-purple'}`}>
                    {getStatusLabel(sub.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Top Ambassadors */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
          <div className="card-header">
            <h3 className="card-title">Top Ambassadors</h3>
            <Link href="/admin/ambassadors" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {topAmbassadors.length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              <div className="empty-title">No ambassadors yet</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {topAmbassadors.map((amb, idx) => (
                <div key={amb.id} className="leaderboard-row">
                  <div className={`rank-badge ${idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : 'default'}`}>{idx + 1}</div>
                  <div className="avatar sm">{getInitials(amb.full_name)}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{amb.full_name}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{amb.college_name || 'Student'}</div>
                  </div>
                  <span className="points-badge"><Trophy size={11} />{formatPoints(amb.total_points)}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Tasks */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Tasks</h3>
          <Link href="/admin/tasks" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Points</th>
              <th>Deadline</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentTasks.map(task => (
              <tr key={task.id}>
                <td style={{ fontWeight: 500 }}>{task.title}</td>
                <td style={{ color: '#64748B' }}>{task.category || '-'}</td>
                <td><span className="points-badge" style={{ fontSize: 11 }}><Trophy size={10} /> {task.reward_points}</span></td>
                <td style={{ color: '#64748B', fontSize: 13 }}>{task.deadline ? formatDate(task.deadline) : 'None'}</td>
                <td>
                  <span className={`badge ${task.status === 'active' ? 'badge-green' : task.status === 'draft' ? 'badge-gray' : task.status === 'archived' ? 'badge-amber' : 'badge-red'}`}>
                    {getStatusLabel(task.status)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  )
}
