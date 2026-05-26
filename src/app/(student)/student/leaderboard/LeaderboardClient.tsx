'use client'

import { getInitials, formatPoints } from '@/lib/utils'
import { Trophy, Medal } from 'lucide-react'
import { motion } from 'framer-motion'

interface Entry {
  id: string
  full_name: string | null
  profile_picture_url: string | null
  college_name: string | null
  total_points: number
  state?: string | null
}

interface Props {
  entries: Entry[]
  currentUserId: string
}

export default function LeaderboardClient({ entries, currentUserId }: Props) {
  const top3 = entries.slice(0, 3)
  const rest = entries.slice(3)
  const myRank = entries.findIndex(e => e.id === currentUserId) + 1

  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean)
  const podiumHeights = [180, 220, 160]
  const podiumColors = ['#94a3b8', '#f59e0b', '#b45309']
  const podiumLabels = ['2nd', '1st', '3rd']
  const podiumRanks = [2, 1, 3]
  const podiumEmojis = ['🥈', '🥇', '🥉']

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle">Top performing student ambassadors ranked by total points</p>
        </div>
        {myRank > 0 && (
          <div style={{ textAlign: 'right', background: 'rgba(0,87,184,0.06)', border: '1px solid rgba(0,87,184,0.15)', borderRadius: 12, padding: '12px 20px' }}>
            <div style={{ fontSize: 12, color: '#64748B', marginBottom: 2 }}>Your Rank</div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 28, color: '#0057B8' }}>#{myRank}</div>
          </div>
        )}
      </div>

      {/* Podium for top 3 */}
      {top3.length >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 16,
            marginBottom: 40,
            background: 'linear-gradient(135deg, #0057B8 0%, #003d82 60%, #1E293B 100%)',
            borderRadius: 24,
            padding: '40px 40px 0',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, background: 'radial-gradient(circle, rgba(255,122,0,0.15) 0%, transparent 70%)', borderRadius: '50%' }} />

          {podiumOrder.map((entry, visIdx) => {
            if (!entry) return null
            const rank = podiumRanks[visIdx]
            const originalIdx = rank - 1
            const isMe = entry.id === currentUserId

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: visIdx * 0.15, duration: 0.5 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 160 }}
              >
                {/* Avatar */}
                <div style={{ position: 'relative', marginBottom: 12 }}>
                  <div className="avatar" style={{
                    width: rank === 1 ? 80 : 64,
                    height: rank === 1 ? 80 : 64,
                    fontSize: rank === 1 ? 28 : 22,
                    background: isMe ? 'linear-gradient(135deg, #FF7A00, #ff9a40)' : 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1))',
                    border: `3px solid ${podiumColors[visIdx]}`,
                    boxShadow: `0 0 20px ${podiumColors[visIdx]}66`,
                  }}>
                    {entry.profile_picture_url
                      ? <img src={entry.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                      : getInitials(entry.full_name)}
                  </div>
                  <div style={{
                    position: 'absolute', bottom: -8, right: -4,
                    background: podiumColors[visIdx],
                    width: 24, height: 24,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, border: '2px solid white',
                  }}>
                    {podiumEmojis[visIdx]}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <div style={{ color: 'white', fontWeight: 600, fontSize: 14, marginBottom: 2 }}>
                    {entry.full_name?.split(' ')[0]} {isMe && '(You)'}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{entry.college_name || 'Student'}</div>
                  <div style={{ color: '#FF7A00', fontFamily: 'Poppins', fontWeight: 700, fontSize: 16, marginTop: 6 }}>
                    {formatPoints(entry.total_points)} pts
                  </div>
                </div>

                {/* Podium block */}
                <div style={{
                  width: '100%',
                  height: podiumHeights[visIdx],
                  background: `linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.06) 100%)`,
                  borderRadius: '12px 12px 0 0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderBottom: 'none',
                }}>
                  <span style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 32, color: podiumColors[visIdx], opacity: 0.6 }}>
                    {podiumLabels[visIdx]}
                  </span>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* Full rankings table */}
      <div className="card">
        <h3 className="card-title" style={{ marginBottom: 20 }}>Full Rankings</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {entries.map((entry, idx) => {
            const rank = idx + 1
            const isMe = entry.id === currentUserId
            const rankClass = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : 'default'

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`leaderboard-row ${isMe ? 'current-user' : ''}`}
              >
                <div className={`rank-badge ${rankClass}`}>{rank}</div>
                <div className="avatar sm">
                  {entry.profile_picture_url
                    ? <img src={entry.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    : getInitials(entry.full_name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>
                    {entry.full_name} {isMe && <span style={{ color: '#0057B8', fontSize: 12, fontWeight: 500 }}>(You)</span>}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    {entry.college_name || 'Student'}{entry.state ? ` • ${entry.state}` : ''}
                  </div>
                </div>
                <span className="points-badge">
                  <Trophy size={12} />
                  {formatPoints(entry.total_points)} pts
                </span>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
