'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { User, Task, Reward, LeaderboardEntry, PointTransaction, TaskSubmission, DashboardStats } from '@/types'
import { formatPoints, formatDate, getInitials, getStatusColor, getStatusLabel, isDeadlinePassed } from '@/lib/utils'
import {
  Trophy, Clock, CheckCircle, XCircle, Link2, ShoppingBag,
  Star, TrendingUp, ArrowRight, Calendar, Zap, Gift, Medal
} from 'lucide-react'

interface Props {
  user: User
  stats: DashboardStats
  activeTasks: Task[]
  rewards: Reward[]
  leaderboard: LeaderboardEntry[]
  transactions: PointTransaction[]
  mySubmissions: TaskSubmission[]
}

const statCards = [
  { key: 'total_points', label: 'Total Points', icon: Trophy, color: 'orange' },
  { key: 'active_tasks', label: 'Active Tasks', icon: Star, color: 'blue' },
  { key: 'pending_tasks', label: 'Under Review', icon: Clock, color: 'amber' },
  { key: 'approved_tasks', label: 'Approved', icon: CheckCircle, color: 'green' },
  { key: 'rejected_tasks', label: 'Rejected', icon: XCircle, color: 'red' },
  { key: 'referral_clicks', label: 'Referral Clicks', icon: Link2, color: 'purple' },
  { key: 'referral_purchases', label: 'Purchases', icon: ShoppingBag, color: 'teal' },
]

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } }
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
}

export default function StudentDashboardClient({ user, stats, activeTasks, rewards, leaderboard, transactions, mySubmissions }: Props) {
  const nextReward = rewards.find(r => r.points_required > stats.total_points)
  const progress = nextReward ? Math.min(100, (stats.total_points / nextReward.points_required) * 100) : 100

  return (
    <div>
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #0057B8 0%, #003d82 60%, #1E293B 100%)',
          borderRadius: 20,
          padding: '28px 32px',
          marginBottom: 28,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(255,122,0,0.2) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -30, right: 100, width: 150, height: 150, background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 4 }}>Welcome back,</p>
              <h2 style={{ color: 'white', fontFamily: 'Poppins', fontWeight: 700, fontSize: 24, marginBottom: 8 }}>
                {user.full_name?.split(' ')[0]} 👋
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
                {user.college_name} • {user.year}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 4 }}>Total Points</div>
              <div style={{ color: '#FF7A00', fontFamily: 'Poppins', fontWeight: 800, fontSize: 40, lineHeight: 1 }}>
                {formatPoints(stats.total_points)}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, justifyContent: 'flex-end' }}>
                <Zap size={14} color="#FF7A00" />
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
                  {nextReward ? `${nextReward.points_required - stats.total_points} pts to ${nextReward.title}` : 'All rewards unlocked! 🎉'}
                </span>
              </div>
            </div>
          </div>

          {/* Progress to next reward */}
          {nextReward && (
            <div style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Progress to next reward</span>
                <span style={{ fontSize: 12, color: '#FF7A00', fontWeight: 600 }}>{Math.round(progress)}%</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.15)', borderRadius: 100, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                  style={{ height: '100%', background: 'linear-gradient(90deg, #FF7A00, #ffab4f)', borderRadius: 100 }}
                />
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className="stats-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ marginBottom: 28 }}
      >
        {statCards.map(card => (
          <motion.div key={card.key} className={`stat-card ${card.color}`} variants={cardVariants}>
            <div className={`stat-icon ${card.color}`}>
              <card.icon size={22} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{formatPoints(stats[card.key as keyof DashboardStats])}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Main Content Grid */}
      <div className="two-col" style={{ gap: 24 }}>
        {/* Active Tasks */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
          <div className="card-header">
            <h3 className="card-title">Active Tasks</h3>
            <Link href="/student/tasks" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {activeTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 20px' }}>
              <div className="empty-icon"><Star size={24} /></div>
              <div className="empty-title">No active tasks</div>
              <div className="empty-desc">Check back soon for new tasks!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activeTasks.map(task => {
                const sub = mySubmissions.find(s => s.task_id === task.id)
                return (
                  <Link key={task.id} href={`/student/tasks/${task.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ padding: '14px', background: '#f8fafc', borderRadius: 12, border: '1px solid #f1f5f9', transition: 'all 0.2s ease', cursor: 'pointer' }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.borderColor = '#e2e8f0' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#f1f5f9' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B', flex: 1, marginRight: 12 }}>{task.title}</div>
                        <span className={`badge ${sub ? 'badge-green' : 'badge-blue'}`}>
                          {sub ? getStatusLabel(sub.status) : 'New'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                        <span style={{ fontSize: 12, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} />
                          {task.deadline ? formatDate(task.deadline) : 'No deadline'}
                        </span>
                        <span className="points-badge">
                          <Trophy size={11} />
                          {task.reward_points} pts
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </motion.div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Next Reward */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
            <div className="card-header">
              <h3 className="card-title">Reward Progress</h3>
              <Link href="/student/rewards" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {rewards.slice(0, 3).map(reward => {
                const prog = Math.min(100, (stats.total_points / reward.points_required) * 100)
                const unlocked = stats.total_points >= reward.points_required
                return (
                  <div key={reward.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18 }}>{unlocked ? '🔓' : '🔒'}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: unlocked ? '#059669' : '#1E293B' }}>{reward.title}</span>
                      </div>
                      <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{reward.points_required} pts</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className={`progress-fill ${unlocked ? 'green' : ''}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${prog}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Mini Leaderboard */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card">
            <div className="card-header">
              <h3 className="card-title">Leaderboard</h3>
              <Link href="/student/leaderboard" className="btn btn-sm btn-secondary" style={{ gap: 4 }}>
                View all <ArrowRight size={14} />
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {leaderboard.map((entry, idx) => {
                const rankColors = ['gold', 'silver', 'bronze', 'default', 'default']
                const isMe = entry.id === user.id
                return (
                  <div key={entry.id} className={`leaderboard-row ${isMe ? 'current-user' : ''}`}>
                    <div className={`rank-badge ${rankColors[idx]}`}>{idx + 1}</div>
                    <div className="avatar sm">
                      {entry.profile_picture_url
                        ? <img src={entry.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        : getInitials(entry.full_name)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
                        {entry.full_name} {isMe && <span style={{ color: '#0057B8', fontSize: 11 }}>(You)</span>}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{entry.college_name || 'Student'}</div>
                    </div>
                    <span className="points-badge">
                      <Trophy size={11} />
                      {formatPoints(entry.total_points)}
                    </span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Recent Activity */}
      {transactions.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {transactions.map(tx => (
              <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: tx.points > 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {tx.points > 0 ? <TrendingUp size={16} color="#10b981" /> : <XCircle size={16} color="#ef4444" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{tx.description}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(tx.created_at)}</div>
                </div>
                <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: tx.points > 0 ? '#10b981' : '#ef4444' }}>
                  {tx.points > 0 ? '+' : ''}{tx.points} pts
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
