'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Task, TaskSubmission } from '@/types'
import { formatDate, getStatusLabel, isDeadlinePassed } from '@/lib/utils'
import { Calendar, Trophy, Plus, Trash2, ExternalLink, ArrowLeft, Send, CheckCircle, XCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface Props {
  task: Task
  submission: TaskSubmission | null
  userId: string
}

export default function TaskDetailClient({ task, submission, userId }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [title, setTitle] = useState(submission?.title || '')
  const [description, setDescription] = useState(submission?.description || '')
  const [links, setLinks] = useState<string[]>(submission?.links || [''])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const expired = isDeadlinePassed(task.deadline)
  const canSubmit = !expired && (!submission || submission.status === 'draft' || submission.status === 'rejected')

  const addLink = () => setLinks(prev => [...prev, ''])
  const removeLink = (i: number) => setLinks(prev => prev.filter((_, idx) => idx !== i))
  const updateLink = (i: number, val: string) => setLinks(prev => prev.map((l, idx) => idx === i ? val : l))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const validLinks = links.filter(l => l.trim())

    if (submission) {
      const { error } = await supabase.from('task_submissions').update({ title, description, links: validLinks, status: 'submitted' }).eq('id', submission.id)
      if (error) { setError(error.message); setLoading(false); return }
    } else {
      const { error } = await supabase.from('task_submissions').insert({ user_id: userId, task_id: task.id, title, description, links: validLinks, status: 'submitted' })
      if (error) { setError(error.message); setLoading(false); return }
    }

    setSuccess(true)
    setTimeout(() => router.push('/student/tasks'), 1500)
  }

  const statusIcons: Record<string, React.ReactNode> = {
    submitted: <Clock size={20} color="#3b82f6" />,
    under_review: <Clock size={20} color="#8b5cf6" />,
    approved: <CheckCircle size={20} color="#10b981" />,
    rejected: <XCircle size={20} color="#ef4444" />,
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Link href="/student/tasks" className="btn btn-sm btn-secondary" style={{ gap: 6 }}>
          <ArrowLeft size={14} /> Back to Tasks
        </Link>
      </div>

      <div className="two-col" style={{ gap: 28, alignItems: 'flex-start' }}>
        {/* Task Details */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h2 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 20, color: '#1E293B', flex: 1, marginRight: 16 }}>{task.title}</h2>
              <span className={`badge ${expired ? 'badge-red' : 'badge-green'}`}>{expired ? 'Expired' : 'Active'}</span>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
                <Calendar size={14} /> Deadline: {task.deadline ? formatDate(task.deadline) : 'None'}
              </div>
              <span className="points-badge"><Trophy size={12} /> {task.reward_points} points</span>
              {task.category && <span className="badge badge-gray">{task.category}</span>}
            </div>
            {task.description && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginBottom: 8 }}>Description</div>
                <p style={{ fontSize: 14, color: '#64748B', lineHeight: 1.7 }}>{task.description}</p>
              </div>
            )}
            {task.instructions && (
              <div style={{ background: 'rgba(0, 87, 184, 0.04)', border: '1px solid rgba(0, 87, 184, 0.12)', borderRadius: 12, padding: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0057B8', marginBottom: 8 }}>📋 Instructions</div>
                <p style={{ fontSize: 14, color: '#475569', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{task.instructions}</p>
              </div>
            )}
          </div>

          {submission && submission.status !== 'draft' && submission.status !== 'rejected' && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                {statusIcons[submission.status]}
                <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 16 }}>Submission {getStatusLabel(submission.status)}</h3>
              </div>
              {submission.title && <div style={{ fontSize: 14, color: '#64748B', marginBottom: 8 }}><strong style={{ color: '#1E293B' }}>Title:</strong> {submission.title}</div>}
              {submission.description && <div style={{ fontSize: 14, color: '#64748B', marginBottom: 8 }}><strong style={{ color: '#1E293B' }}>Description:</strong> {submission.description}</div>}
              {submission.links && submission.links.length > 0 && (
                <div>
                  <strong style={{ fontSize: 14, color: '#1E293B' }}>Links:</strong>
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {submission.links.map((l, i) => (
                      <a key={i} href={l} target="_blank" rel="noopener noreferrer" className="link" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <ExternalLink size={12} /> {l}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {submission.rejection_reason && (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 10, padding: 14, marginTop: 14, fontSize: 14, color: '#dc2626' }}>
                  <strong>Rejection Reason:</strong> {submission.rejection_reason}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Submission Form */}
        {canSubmit && (
          <div className="card">
            <h3 style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 18, marginBottom: 20 }}>
              {submission?.status === 'rejected' ? 'Resubmit Task' : 'Submit Task'}
            </h3>
            {success && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: 16, marginBottom: 20, textAlign: 'center' }}>
                <CheckCircle size={24} color="#10b981" style={{ marginBottom: 8 }} />
                <div style={{ fontWeight: 600, color: '#059669' }}>Submitted successfully!</div>
              </motion.div>
            )}
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 14, color: '#dc2626' }}>{error}</div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Submission Title *</label>
                <input className="form-input" placeholder="e.g. LinkedIn post about Syntro Tech" value={title} onChange={e => setTitle(e.target.value)} required id="sub-title" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="Describe what you did..." value={description} onChange={e => setDescription(e.target.value)} rows={4} id="sub-description" />
              </div>
              <div className="form-group">
                <label className="form-label">Submission Links</label>
                <p className="form-hint" style={{ marginBottom: 10 }}>Add links to Google Drive, LinkedIn, Instagram, YouTube, GitHub, or portfolio</p>
                {links.map((link, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input className="form-input" placeholder="https://..." value={link} onChange={e => updateLink(i, e.target.value)} id={`sub-link-${i}`} style={{ flex: 1 }} />
                    {links.length > 1 && (
                      <button type="button" onClick={() => removeLink(i)} className="btn btn-sm btn-ghost" style={{ color: '#ef4444', padding: 8 }}>
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" onClick={addLink} className="btn btn-sm btn-secondary" style={{ gap: 6, marginTop: 4 }}>
                  <Plus size={14} /> Add another link
                </button>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading || success} id="sub-submit" style={{ width: '100%', justifyContent: 'center', padding: '13px 24px', marginTop: 8 }}>
                {loading ? 'Submitting...' : <><Send size={15} /> Submit Task</>}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
