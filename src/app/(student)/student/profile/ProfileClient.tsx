'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, PointTransaction } from '@/types'
import { getInitials, formatPoints, formatDate } from '@/lib/utils'
import { Camera, Save, Link2, AtSign, Code2, TrendingUp, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'

interface Props {
  user: User
  transactions: PointTransaction[]
}

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Graduated']
const STREAMS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'MBA', 'BBA', 'Other']

export default function ProfileClient({ user, transactions }: Props) {
  const supabase = createClient()
  const [form, setForm] = useState({ ...user })
  const [skillInput, setSkillInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  const set = (field: string, value: string | string[]) => setForm(prev => ({ ...prev, [field]: value }))

  const addSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      const skills = form.skills || []
      if (!skills.includes(skillInput.trim())) {
        set('skills', [...skills, skillInput.trim()])
      }
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    set('skills', (form.skills || []).filter(s => s !== skill))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    const ext = file.name.split('.').pop()
    const path = `${user.id}/avatar.${ext}`
    const { error: uploadErr } = await supabase.storage.from('profile-images').upload(path, file, { upsert: true })
    if (!uploadErr) {
      const { data: { publicUrl } } = supabase.storage.from('profile-images').getPublicUrl(path)
      set('profile_picture_url', publicUrl)
    }
    setUploadingAvatar(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.from('users').update({
      full_name: form.full_name,
      phone: form.phone,
      state: form.state,
      college_name: form.college_name,
      year: form.year,
      stream: form.stream,
      linkedin_url: form.linkedin_url,
      instagram_url: form.instagram_url,
      github_url: form.github_url,
      bio: form.bio,
      skills: form.skills,
      profile_picture_url: form.profile_picture_url,
    }).eq('id', user.id)
    if (error) setError(error.message)
    else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    setLoading(false)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information and social links</p>
        </div>
        <div className="points-badge" style={{ padding: '10px 18px', fontSize: 15 }}>
          <TrendingUp size={16} /> {formatPoints(user.total_points)} Points
        </div>
      </div>

      <div className="two-col" style={{ gap: 28, alignItems: 'flex-start' }}>
        {/* Profile form */}
        <form onSubmit={handleSave}>
          {/* Avatar section */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ position: 'relative' }}>
                <div className="avatar lg">
                  {form.profile_picture_url
                    ? <img src={form.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    : getInitials(form.full_name)}
                </div>
                <label htmlFor="avatar-upload" style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 28, height: 28, borderRadius: '50%',
                  background: '#0057B8', color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', border: '2px solid white',
                }}>
                  <Camera size={14} />
                </label>
                <input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
              </div>
              <div>
                <h3 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{user.full_name}</h3>
                <p style={{ fontSize: 13, color: '#64748B' }}>{user.email}</p>
                <span className="badge badge-blue" style={{ marginTop: 6 }}>Student Ambassador</span>
              </div>
            </div>
            {uploadingAvatar && <div style={{ fontSize: 13, color: '#0057B8', marginTop: 12 }}>Uploading avatar...</div>}
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#dc2626', marginBottom: 16 }}>{error}</div>
          )}

          {saved && (
            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#059669', marginBottom: 16 }}>
              ✅ Profile saved successfully!
            </div>
          )}

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 className="card-title" style={{ marginBottom: 20 }}>Personal Information</h3>
            <div className="two-col" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.full_name || ''} onChange={e => set('full_name', e.target.value)} id="profile-name" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.phone || ''} onChange={e => set('phone', e.target.value)} id="profile-phone" />
              </div>
            </div>
            <div className="two-col" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="form-input" value={form.state || ''} onChange={e => set('state', e.target.value)} id="profile-state" />
              </div>
              <div className="form-group">
                <label className="form-label">College Name</label>
                <input className="form-input" value={form.college_name || ''} onChange={e => set('college_name', e.target.value)} id="profile-college" />
              </div>
            </div>
            <div className="two-col" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-select" value={form.year || ''} onChange={e => set('year', e.target.value)} id="profile-year">
                  <option value="">Select year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stream</label>
                <select className="form-select" value={form.stream || ''} onChange={e => set('stream', e.target.value)} id="profile-stream">
                  <option value="">Select stream</option>
                  {STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" rows={3} value={form.bio || ''} onChange={e => set('bio', e.target.value)} placeholder="Tell us about yourself..." id="profile-bio" />
            </div>
            <div className="form-group">
              <label className="form-label">Skills (press Enter to add)</label>
              <input className="form-input" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill} placeholder="e.g. React, Marketing, Design" id="profile-skills" />
              {form.skills && form.skills.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {form.skills.map(skill => (
                    <span key={skill} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,87,184,0.08)', color: '#0057B8', padding: '4px 10px', borderRadius: 100, fontSize: 13, fontWeight: 500 }}>
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0057B8', display: 'flex', padding: 0 }}>
                        <XCircle size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 className="card-title" style={{ marginBottom: 20 }}>Social Profiles</h3>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Link2 size={14} color="#0077B5" /> LinkedIn URL
              </label>
              <input className="form-input" type="url" value={form.linkedin_url || ''} onChange={e => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/..." id="profile-linkedin" />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AtSign size={14} color="#E1306C" /> Instagram URL
              </label>
              <input className="form-input" type="url" value={form.instagram_url || ''} onChange={e => set('instagram_url', e.target.value)} placeholder="https://instagram.com/..." id="profile-instagram" />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Code2 size={14} /> GitHub URL
              </label>
              <input className="form-input" type="url" value={form.github_url || ''} onChange={e => set('github_url', e.target.value)} placeholder="https://github.com/..." id="profile-github" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" id="profile-save" style={{ width: '100%', justifyContent: 'center', padding: '13px 24px', fontSize: 15 }}>
            <Save size={15} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Point History */}
        <div>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 20 }}>Points History</h3>
            {transactions.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px 0' }}>
                <div className="empty-title">No transactions yet</div>
                <div className="empty-desc">Complete tasks to start earning points</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {transactions.map(tx => (
                  <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: tx.points > 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {tx.points > 0 ? <TrendingUp size={16} color="#10b981" /> : <XCircle size={16} color="#ef4444" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>{tx.description}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{formatDate(tx.created_at)}</div>
                    </div>
                    <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 14, color: tx.points > 0 ? '#10b981' : '#ef4444' }}>
                      {tx.points > 0 ? '+' : ''}{tx.points} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Referral code card */}
          {user.referral_code && (
            <div className="card" style={{ marginTop: 20 }}>
              <h3 className="card-title" style={{ marginBottom: 12 }}>Your Referral Code</h3>
              <div style={{ background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: 12, padding: '16px 20px', textAlign: 'center' }}>
                <div style={{ fontFamily: 'Courier New, monospace', fontSize: 20, fontWeight: 700, color: '#0057B8', letterSpacing: 2 }}>
                  {user.referral_code}
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>Share this code when referring others</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
