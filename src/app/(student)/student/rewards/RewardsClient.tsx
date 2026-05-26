'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, Reward, RewardRedemption } from '@/types'
import { formatPoints, getStatusLabel } from '@/lib/utils'
import { Trophy, Lock, Unlock, Gift, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

interface Props {
  user: User
  rewards: Reward[]
  redemptions: RewardRedemption[]
}

export default function RewardsClient({ user, rewards, redemptions }: Props) {
  const supabase = createClient()
  const [redeeming, setRedeeming] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState('')

  const getRedemption = (rewardId: string) =>
    redemptions.find(r => r.reward_id === rewardId)

  const handleRedeem = async (reward: Reward) => {
    setRedeeming(reward.id)
    setError('')

    const { error } = await supabase.from('reward_redemptions').insert({
      user_id: user.id,
      reward_id: reward.id,
      status: 'pending',
    })

    if (error) {
      setError(error.message)
    } else {
      setSuccess(reward.id)
    }
    setRedeeming(null)
  }

  const rewardEmojis: Record<number, string> = {}
  const getEmoji = (title: string) => {
    if (title.toLowerCase().includes('t-shirt') || title.toLowerCase().includes('shirt')) return '👕'
    if (title.toLowerCase().includes('voucher') || title.toLowerCase().includes('amazon')) return '💳'
    if (title.toLowerCase().includes('internship')) return '💼'
    if (title.toLowerCase().includes('merchandise') || title.toLowerCase().includes('merch')) return '🎁'
    return '🏆'
  }

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Rewards</h1>
          <p className="page-subtitle">Earn points, unlock rewards, and redeem them!</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>Your Balance</div>
          <div style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 32, color: '#FF7A00' }}>
            {formatPoints(user.total_points)} pts
          </div>
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#dc2626', marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Rewards Grid */}
      <div className="cards-grid" style={{ marginBottom: 40 }}>
        {rewards.map((reward, idx) => {
          const unlocked = user.total_points >= reward.points_required
          const redemption = getRedemption(reward.id) || (success === reward.id ? { status: 'pending' } : null)
          const progress = Math.min(100, (user.total_points / reward.points_required) * 100)

          return (
            <motion.div
              key={reward.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`reward-card ${unlocked ? 'unlocked' : ''}`}
            >
              {/* Emoji icon */}
              <div style={{
                width: 60, height: 60,
                background: unlocked ? 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(16,185,129,0.06))' : 'rgba(0,87,184,0.06)',
                borderRadius: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 28, marginBottom: 16,
                border: `1px solid ${unlocked ? 'rgba(16,185,129,0.2)' : 'rgba(0,87,184,0.1)'}`,
              }}>
                {getEmoji(reward.title)}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 15, color: '#1E293B', flex: 1, marginRight: 12 }}>
                  {reward.title}
                </h3>
                {unlocked
                  ? <span className="badge badge-green" style={{ gap: 4 }}><Unlock size={11} /> Unlocked</span>
                  : <span className="badge badge-gray" style={{ gap: 4 }}><Lock size={11} /> Locked</span>
                }
              </div>

              {reward.description && (
                <p style={{ fontSize: 13, color: '#64748B', marginBottom: 14, lineHeight: 1.6 }}>{reward.description}</p>
              )}

              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Progress</span>
                  <span className="points-badge" style={{ fontSize: 11 }}>
                    <Trophy size={10} /> {reward.points_required} pts required
                  </span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    className={`progress-fill ${unlocked ? 'green' : ''}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 + 0.3 }}
                  />
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
                  {unlocked ? '✅ Eligible to redeem' : `${formatPoints(reward.points_required - user.total_points)} more points needed`}
                </div>
              </div>

              {redemption ? (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
                  background: 'rgba(16,185,129,0.08)', borderRadius: 10,
                  border: '1px solid rgba(16,185,129,0.2)', fontSize: 13, color: '#059669', fontWeight: 600
                }}>
                  <CheckCircle size={15} />
                  Redemption {getStatusLabel(redemption.status as string)}
                </div>
              ) : unlocked ? (
                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={redeeming === reward.id}
                  className="btn btn-success"
                  id={`redeem-${reward.id}`}
                  style={{ width: '100%', justifyContent: 'center', gap: 8 }}
                >
                  <Gift size={15} />
                  {redeeming === reward.id ? 'Redeeming...' : 'Redeem Reward'}
                </button>
              ) : (
                <button disabled className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', cursor: 'not-allowed', opacity: 0.6 }}>
                  <Lock size={14} /> Locked
                </button>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Redemption History */}
      {redemptions.length > 0 && (
        <div>
          <h2 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 18, marginBottom: 16 }}>Redemption History</h2>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reward</th>
                  <th>Points</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{(r as any).reward?.title}</td>
                    <td><span className="points-badge"><Trophy size={11} />{(r as any).reward?.points_required}</span></td>
                    <td>
                      <span className={`badge ${r.status === 'delivered' ? 'badge-green' : r.status === 'rejected' ? 'badge-red' : r.status === 'approved' ? 'badge-blue' : 'badge-amber'}`}>
                        {getStatusLabel(r.status)}
                      </span>
                    </td>
                    <td style={{ color: '#64748B', fontSize: 13 }}>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
