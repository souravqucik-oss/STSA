'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Reward } from '@/types'
import { formatDate, getStatusLabel } from '@/lib/utils'
import { Plus, Edit, Trash2, Trophy, CheckCircle, Package, XCircle } from 'lucide-react'

export default function RewardsAdminClient({ rewards: initial, redemptions: initialRed, adminId }: { rewards: Reward[], redemptions: any[], adminId: string }) {
  const supabase = createClient()
  const [rewards, setRewards] = useState(initial)
  const [redemptions, setRedemptions] = useState(initialRed)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Reward | null>(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', points_required: 50, image_url: '', is_active: true })
  const [activeTab, setActiveTab] = useState<'milestones' | 'redemptions'>('milestones')

  const openCreate = () => { setForm({ title: '', description: '', points_required: 50, image_url: '', is_active: true }); setEditing(null); setShowForm(true) }
  const openEdit = (r: Reward) => { setForm({ title: r.title, description: r.description || '', points_required: r.points_required, image_url: r.image_url || '', is_active: r.is_active }); setEditing(r); setShowForm(true) }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const payload = { title: form.title, description: form.description || null, points_required: Number(form.points_required), image_url: form.image_url || null, is_active: form.is_active }
    if (editing) {
      const { data } = await supabase.from('rewards').update(payload).eq('id', editing.id).select().single()
      if (data) setRewards(prev => prev.map(r => r.id === editing.id ? data : r))
    } else {
      const { data } = await supabase.from('rewards').insert(payload).select().single()
      if (data) setRewards(prev => [...prev, data].sort((a, b) => a.points_required - b.points_required))
    }
    setShowForm(false)
    setLoading(false)
  }

  const deleteReward = async (id: string) => {
    if (!confirm('Delete this reward milestone?')) return
    await supabase.from('rewards').delete().eq('id', id)
    setRewards(prev => prev.filter(r => r.id !== id))
  }

  const updateRedemption = async (id: string, status: string) => {
    await supabase.from('reward_redemptions').update({ status, verified_by: adminId, verified_at: new Date().toISOString() }).eq('id', id)
    setRedemptions(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }

  const redemptionCounts = {
    pending: redemptions.filter(r => r.status === 'pending').length,
    approved: redemptions.filter(r => r.status === 'approved').length,
    delivered: redemptions.filter(r => r.status === 'delivered').length,
  }

  const getEmoji = (title: string) => {
    if (title.toLowerCase().includes('t-shirt') || title.toLowerCase().includes('shirt')) return '👕'
    if (title.toLowerCase().includes('voucher') || title.toLowerCase().includes('amazon')) return '💳'
    if (title.toLowerCase().includes('internship')) return '💼'
    if (title.toLowerCase().includes('merchandise') || title.toLowerCase().includes('merch')) return '🎁'
    return '🏆'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rewards</h1>
          <p className="page-subtitle">Manage reward milestones and redemption requests</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary" id="add-reward-btn" style={{ gap: 8 }}>
          <Plus size={15} /> Add Reward
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ maxWidth: 400, marginBottom: 24 }}>
        <button className={`tab ${activeTab === 'milestones' ? 'active' : ''}`} onClick={() => setActiveTab('milestones')} id="tab-milestones">Reward Milestones</button>
        <button className={`tab ${activeTab === 'redemptions' ? 'active' : ''}`} onClick={() => setActiveTab('redemptions')} id="tab-redemptions">
          Redemptions {redemptionCounts.pending > 0 && <span className="sidebar-badge" style={{ marginLeft: 6 }}>{redemptionCounts.pending}</span>}
        </button>
      </div>

      {activeTab === 'milestones' && (
        <div className="cards-grid">
          {rewards.map(reward => (
            <div key={reward.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: 0, overflow: 'hidden' }}>
              <div style={{ height: 4, background: reward.is_active ? 'linear-gradient(90deg,#10b981,#34d399)' : 'linear-gradient(90deg,#94a3b8,#cbd5e1)' }} />
              <div style={{ padding: 20 }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{getEmoji(reward.title)}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 15, color: '#1E293B', flex: 1, marginRight: 12 }}>{reward.title}</h3>
                  <span className={`badge ${reward.is_active ? 'badge-green' : 'badge-gray'}`}>{reward.is_active ? 'Active' : 'Inactive'}</span>
                </div>
                {reward.description && <p style={{ fontSize: 13, color: '#64748B', marginBottom: 12, lineHeight: 1.6 }}>{reward.description}</p>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span className="points-badge"><Trophy size={12} /> {reward.points_required} pts</span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(reward)} className="btn btn-sm btn-secondary btn-icon"><Edit size={14} /></button>
                    <button onClick={() => deleteReward(reward.id)} className="btn btn-sm btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }}><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {rewards.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="empty-state">
                <div className="empty-icon"><Trophy size={24} /></div>
                <div className="empty-title">No reward milestones</div>
                <div className="empty-desc">Add reward milestones for ambassadors to unlock</div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'redemptions' && (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ambassador</th>
                <th>Reward</th>
                <th>Points</th>
                <th>Requested</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No redemption requests</td></tr>
              ) : redemptions.map(r => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{r.user?.full_name}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{r.user?.email}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{r.reward?.title}</td>
                  <td><span className="points-badge" style={{ fontSize: 11 }}><Trophy size={10} />{r.reward?.points_required}</span></td>
                  <td style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(r.created_at)}</td>
                  <td>
                    <span className={`badge ${r.status === 'delivered' ? 'badge-green' : r.status === 'approved' ? 'badge-blue' : r.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                      {getStatusLabel(r.status)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {r.status === 'pending' && (
                        <>
                          <button onClick={() => updateRedemption(r.id, 'approved')} className="btn btn-sm btn-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: 'none' }} title="Approve"><CheckCircle size={14} /></button>
                          <button onClick={() => updateRedemption(r.id, 'rejected')} className="btn btn-sm btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }} title="Reject"><XCircle size={14} /></button>
                        </>
                      )}
                      {r.status === 'approved' && (
                        <button onClick={() => updateRedemption(r.id, 'delivered')} className="btn btn-sm btn-icon" style={{ background: 'rgba(0,87,184,0.1)', color: '#0057B8', border: 'none' }} title="Mark Delivered"><Package size={14} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="dialog-overlay" onClick={() => setShowForm(false)}>
          <div className="dialog-content" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 className="dialog-title">{editing ? 'Edit Reward' : 'Add Reward Milestone'}</h2>
              <button onClick={() => setShowForm(false)} className="btn btn-sm btn-ghost">✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Reward Title *</label>
                <input className="form-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Amazon Voucher ₹500" required id="reward-title" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} id="reward-desc" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Points Required *</label>
                  <input className="form-input" type="number" value={form.points_required} onChange={e => setForm(p => ({ ...p, points_required: Number(e.target.value) }))} min={1} required id="reward-points" />
                </div>
                <div className="form-group">
                  <label className="form-label">Image URL</label>
                  <input className="form-input" value={form.image_url} onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))} placeholder="https://..." id="reward-image" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <input type="checkbox" id="reward-active" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} style={{ width: 16, height: 16 }} />
                <label htmlFor="reward-active" className="form-label" style={{ marginBottom: 0 }}>Active</label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} id="save-reward-btn" style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Reward'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
