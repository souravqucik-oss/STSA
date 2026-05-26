'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@/types'
import { formatPoints, getInitials, formatDate } from '@/lib/utils'
import { Search, Trophy, Phone, Building2, Eye, UserX, UserCheck } from 'lucide-react'

export default function AmbassadorsClient({ ambassadors: initial }: { ambassadors: User[] }) {
  const supabase = createClient()
  const [ambassadors, setAmbassadors] = useState(initial)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<User | null>(null)

  const filtered = ambassadors.filter(a =>
    a.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase()) ||
    a.college_name?.toLowerCase().includes(search.toLowerCase())
  )

  const toggleActive = async (id: string, isActive: boolean) => {
    await supabase.from('users').update({ is_active: !isActive }).eq('id', id)
    setAmbassadors(prev => prev.map(a => a.id === id ? { ...a, is_active: !isActive } : a))
  }

  return (
    <div>
      <div className="filter-bar" style={{ marginBottom: 20 }}>
        <div className="search-input-wrapper">
          <Search className="search-icon" size={16} />
          <input
            className="form-input"
            placeholder="Search by name, email, or college..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="ambassador-search"
          />
        </div>
        <div style={{ fontSize: 14, color: '#64748B', whiteSpace: 'nowrap' }}>
          {filtered.length} ambassador{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ambassador</th>
              <th>College</th>
              <th>Year / Stream</th>
              <th>Points</th>
              <th>Joined</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No ambassadors found</td></tr>
            ) : filtered.map(amb => (
              <tr key={amb.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar sm" style={{ background: 'linear-gradient(135deg, #0057B8, #3b82f6)' }}>
                      {amb.profile_picture_url
                        ? <img src={amb.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        : getInitials(amb.full_name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{amb.full_name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{amb.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontSize: 13 }}>{amb.college_name || '-'}</td>
                <td style={{ fontSize: 13, color: '#64748B' }}>{amb.year || '-'} {amb.stream ? `• ${amb.stream}` : ''}</td>
                <td><span className="points-badge" style={{ fontSize: 11 }}><Trophy size={10} /> {formatPoints(amb.total_points)}</span></td>
                <td style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(amb.created_at)}</td>
                <td>
                  <span className={`badge ${amb.is_active ? 'badge-green' : 'badge-red'}`}>
                    {amb.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => setSelected(amb)} className="btn btn-sm btn-secondary btn-icon" title="View Profile">
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => toggleActive(amb.id, amb.is_active)}
                      className="btn btn-sm btn-icon"
                      title={amb.is_active ? 'Deactivate' : 'Activate'}
                      style={{ background: amb.is_active ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', color: amb.is_active ? '#dc2626' : '#059669', border: 'none' }}
                    >
                      {amb.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ambassador Detail Modal */}
      {selected && (
        <div className="dialog-overlay" onClick={() => setSelected(null)}>
          <div className="dialog-content" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 className="dialog-title">Ambassador Profile</h2>
              <button onClick={() => setSelected(null)} className="btn btn-sm btn-ghost">✕</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, padding: '16px 20px', background: 'rgba(0,87,184,0.04)', borderRadius: 12 }}>
              <div className="avatar lg" style={{ background: 'linear-gradient(135deg, #0057B8, #3b82f6)' }}>
                {selected.profile_picture_url
                  ? <img src={selected.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                  : getInitials(selected.full_name)}
              </div>
              <div>
                <h3 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{selected.full_name}</h3>
                <p style={{ fontSize: 13, color: '#64748B', marginBottom: 8 }}>{selected.email}</p>
                <span className="points-badge"><Trophy size={12} /> {formatPoints(selected.total_points)} points</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'Phone', value: selected.phone, icon: '📞' },
                { label: 'State', value: selected.state, icon: '📍' },
                { label: 'College', value: selected.college_name, icon: '🏫' },
                { label: 'Year', value: selected.year, icon: '📅' },
                { label: 'Stream', value: selected.stream, icon: '📚' },
                { label: 'Referral Code', value: selected.referral_code, icon: '🔗' },
              ].map(item => item.value && (
                <div key={item.label}>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>{item.icon} {item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#1E293B' }}>{item.value}</div>
                </div>
              ))}
            </div>

            {selected.bio && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>Bio</div>
                <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.6 }}>{selected.bio}</p>
              </div>
            )}

            {selected.skills && selected.skills.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 8 }}>Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selected.skills.map(skill => (
                    <span key={skill} className="badge badge-blue">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
