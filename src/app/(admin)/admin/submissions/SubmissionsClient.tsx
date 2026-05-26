'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TaskSubmission } from '@/types'
import { formatDate, getInitials, getStatusLabel } from '@/lib/utils'
import { CheckCircle, XCircle, ExternalLink, Search, Eye, Trophy } from 'lucide-react'

export default function SubmissionsClient({ submissions: initialSubs }: { submissions: any[] }) {
  const supabase = createClient()
  const [submissions, setSubmissions] = useState(initialSubs)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('submitted')
  const [selected, setSelected] = useState<any | null>(null)
  const [rejReason, setRejReason] = useState('')
  const [loading, setLoading] = useState<string | null>(null)

  const filtered = submissions.filter(s => {
    const matchSearch = s.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.task?.title?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || s.status === filter
    return matchSearch && matchFilter
  })

  const updateStatus = async (id: string, status: string, reason?: string) => {
    setLoading(id)
    const update: any = { status }
    if (reason) update.rejection_reason = reason
    if (status === 'approved' || status === 'rejected') update.reviewed_at = new Date().toISOString()

    await supabase.from('task_submissions').update(update).eq('id', id)
    setSubmissions(prev => prev.map(s => s.id === id ? { ...s, ...update } : s))
    setSelected(null)
    setRejReason('')
    setLoading(null)
  }

  const statusCounts = {
    all: submissions.length,
    submitted: submissions.filter(s => s.status === 'submitted').length,
    under_review: submissions.filter(s => s.status === 'under_review').length,
    approved: submissions.filter(s => s.status === 'approved').length,
    rejected: submissions.filter(s => s.status === 'rejected').length,
  }

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {Object.entries(statusCounts).map(([key, count]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={filter === key ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary'}
            id={`filter-${key}`}
          >
            {key === 'all' ? 'All' : getStatusLabel(key)} ({count})
          </button>
        ))}
      </div>

      <div className="filter-bar" style={{ marginBottom: 16 }}>
        <div className="search-input-wrapper">
          <Search className="search-icon" size={16} />
          <input
            className="form-input"
            placeholder="Search by student or task name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="sub-search"
          />
        </div>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Task</th>
              <th>Points</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No submissions found</td></tr>
            ) : filtered.map(sub => (
              <tr key={sub.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar sm">{getInitials(sub.user?.full_name)}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{sub.user?.full_name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{sub.user?.college_name}</div>
                    </div>
                  </div>
                </td>
                <td style={{ fontWeight: 500, fontSize: 13 }}>{sub.task?.title}</td>
                <td><span className="points-badge" style={{ fontSize: 11 }}><Trophy size={10} />{sub.task?.reward_points}</span></td>
                <td style={{ fontSize: 13, color: '#64748B' }}>{formatDate(sub.created_at)}</td>
                <td>
                  <span className={`badge ${sub.status === 'approved' ? 'badge-green' : sub.status === 'rejected' ? 'badge-red' : sub.status === 'submitted' ? 'badge-blue' : 'badge-purple'}`}>
                    {getStatusLabel(sub.status)}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => setSelected(sub)} className="btn btn-sm btn-secondary btn-icon" title="View Details">
                      <Eye size={14} />
                    </button>
                    {(sub.status === 'submitted' || sub.status === 'under_review') && (
                      <>
                        <button
                          onClick={() => updateStatus(sub.id, 'approved')}
                          disabled={loading === sub.id}
                          className="btn btn-sm btn-icon"
                          style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: 'none' }}
                          title="Approve"
                        >
                          <CheckCircle size={14} />
                        </button>
                        <button
                          onClick={() => { setSelected(sub); setRejReason('') }}
                          className="btn btn-sm btn-icon"
                          style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }}
                          title="Reject"
                        >
                          <XCircle size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="dialog-overlay" onClick={() => setSelected(null)}>
          <div className="dialog-content" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 className="dialog-title">Submission Review</h2>
              <button onClick={() => setSelected(null)} className="btn btn-sm btn-ghost">✕</button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>Student</div>
              <div style={{ fontWeight: 600 }}>{selected.user?.full_name} — {selected.user?.college_name}</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>Task</div>
              <div style={{ fontWeight: 600 }}>{selected.task?.title}</div>
            </div>
            {selected.title && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>Submission Title</div>
                <div>{selected.title}</div>
              </div>
            )}
            {selected.description && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: '#64748B', marginBottom: 4 }}>Description</div>
                <div style={{ fontSize: 14, lineHeight: 1.6 }}>{selected.description}</div>
              </div>
            )}
            {selected.links && selected.links.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: '#64748B', marginBottom: 8 }}>Submitted Links</div>
                {selected.links.map((link: string, i: number) => (
                  <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary" style={{ gap: 6, marginBottom: 6, display: 'inline-flex' }}>
                    <ExternalLink size={12} /> {link.slice(0, 50)}...
                  </a>
                ))}
              </div>
            )}

            {(selected.status === 'submitted' || selected.status === 'under_review') && (
              <div>
                <div className="divider" />
                <div style={{ display: 'flex', gap: 12 }}>
                  <button
                    onClick={() => updateStatus(selected.id, 'approved')}
                    disabled={loading === selected.id}
                    className="btn btn-success"
                    id="approve-btn"
                    style={{ flex: 1, gap: 8 }}
                  >
                    <CheckCircle size={15} /> Approve
                  </button>
                  <div style={{ flex: 1 }}>
                    <input
                      className="form-input"
                      placeholder="Rejection reason..."
                      value={rejReason}
                      onChange={e => setRejReason(e.target.value)}
                      style={{ marginBottom: 8 }}
                      id="rej-reason"
                    />
                    <button
                      onClick={() => rejReason && updateStatus(selected.id, 'rejected', rejReason)}
                      disabled={!rejReason || loading === selected.id}
                      className="btn btn-danger"
                      id="reject-btn"
                      style={{ width: '100%', gap: 8 }}
                    >
                      <XCircle size={15} /> Reject
                    </button>
                  </div>
                </div>
              </div>
            )}

            {selected.rejection_reason && (
              <div style={{ background: 'rgba(239,68,68,0.06)', borderRadius: 10, padding: 12, marginTop: 12, fontSize: 14, color: '#dc2626' }}>
                <strong>Rejection Reason:</strong> {selected.rejection_reason}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
