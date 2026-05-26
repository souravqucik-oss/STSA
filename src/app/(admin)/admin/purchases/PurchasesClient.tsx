'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate, getStatusLabel } from '@/lib/utils'
import { CheckCircle, XCircle, ExternalLink, Search } from 'lucide-react'

export default function PurchasesClient({ purchases: initial, adminId }: { purchases: any[], adminId: string }) {
  const supabase = createClient()
  const [purchases, setPurchases] = useState(initial)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState<string | null>(null)
  const [rejReason, setRejReason] = useState<Record<string, string>>({})

  const filtered = purchases.filter(p => {
    const matchSearch = p.buyer_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.course?.title?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || p.status === filter
    return matchSearch && matchFilter
  })

  const updateStatus = async (id: string, status: string, reason?: string) => {
    setLoading(id)
    const update: any = { status, verified_by: adminId, verified_at: new Date().toISOString() }
    if (reason) update.rejection_reason = reason
    await supabase.from('purchases').update(update).eq('id', id)
    setPurchases(prev => prev.map(p => p.id === id ? { ...p, ...update } : p))
    setLoading(null)
  }

  const counts = {
    all: purchases.length,
    pending: purchases.filter(p => p.status === 'pending').length,
    verified: purchases.filter(p => p.status === 'verified').length,
    rejected: purchases.filter(p => p.status === 'rejected').length,
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {Object.entries(counts).map(([key, count]) => (
          <button key={key} onClick={() => setFilter(key)} className={filter === key ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary'} id={`purch-filter-${key}`}>
            {key === 'all' ? 'All' : getStatusLabel(key)} ({count})
          </button>
        ))}
      </div>

      <div className="filter-bar" style={{ marginBottom: 16 }}>
        <div className="search-input-wrapper">
          <Search className="search-icon" size={16} />
          <input className="form-input" placeholder="Search by buyer name or course..." value={search} onChange={e => setSearch(e.target.value)} id="purch-search" />
        </div>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Buyer</th>
              <th>Course</th>
              <th>Ambassador</th>
              <th>Submitted</th>
              <th>Proof</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No purchases found</td></tr>
            ) : filtered.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.buyer_name}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{p.buyer_email}</div>
                </td>
                <td style={{ fontSize: 13 }}>{p.course?.title}</td>
                <td style={{ fontSize: 13 }}>{p.referral?.user?.full_name || '-'}</td>
                <td style={{ fontSize: 12, color: '#94a3b8' }}>{formatDate(p.created_at)}</td>
                <td>
                  {p.proof_url
                    ? <a href={p.proof_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary" style={{ gap: 6, fontSize: 11 }}><ExternalLink size={12} /> View</a>
                    : <span style={{ fontSize: 12, color: '#94a3b8' }}>No proof</span>
                  }
                </td>
                <td>
                  <span className={`badge ${p.status === 'verified' ? 'badge-green' : p.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                    {getStatusLabel(p.status)}
                  </span>
                </td>
                <td>
                  {p.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button onClick={() => updateStatus(p.id, 'verified')} disabled={loading === p.id} className="btn btn-sm btn-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: 'none' }} title="Verify">
                        <CheckCircle size={14} />
                      </button>
                      <button onClick={() => updateStatus(p.id, 'rejected', 'Invalid proof')} disabled={loading === p.id} className="btn btn-sm btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }} title="Reject">
                        <XCircle size={14} />
                      </button>
                    </div>
                  )}
                  {p.rejection_reason && <div style={{ fontSize: 11, color: '#dc2626', marginTop: 4 }}>{p.rejection_reason}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
