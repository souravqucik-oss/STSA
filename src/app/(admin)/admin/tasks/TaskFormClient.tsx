'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Task } from '@/types'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

interface Props {
  mode: 'create' | 'edit'
  task?: Task
  userId: string
}

const CATEGORIES = ['Social Media', 'Content Creation', 'Event', 'Referral', 'Design', 'Research', 'Other']

export default function TaskFormClient({ mode, task, userId }: Props) {
  const supabase = createClient()
  const router = useRouter()

  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    instructions: task?.instructions || '',
    reward_points: task?.reward_points || 10,
    deadline: task?.deadline ? task.deadline.slice(0, 16) : '',
    category: task?.category || '',
    status: task?.status || 'draft',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (field: string, value: string | number) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      title: form.title,
      description: form.description || null,
      instructions: form.instructions || null,
      reward_points: Number(form.reward_points),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      category: form.category || null,
      status: form.status,
    }

    if (mode === 'create') {
      const { error } = await supabase.from('tasks').insert({ ...payload, created_by: userId })
      if (error) { setError(error.message); setLoading(false); return }
    } else if (task) {
      const { error } = await supabase.from('tasks').update(payload).eq('id', task.id)
      if (error) { setError(error.message); setLoading(false); return }
    }

    router.push('/admin/tasks')
    router.refresh()
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Link href="/admin/tasks" className="btn btn-sm btn-secondary" style={{ gap: 6 }}>
          <ArrowLeft size={14} /> Back
        </Link>
        <h1 className="page-title">{mode === 'create' ? 'Create New Task' : 'Edit Task'}</h1>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#dc2626', marginBottom: 20 }}>
          {error}
        </div>
      )}

      <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Task Details</h3>

          <div className="form-group">
            <label className="form-label">Task Title *</label>
            <input
              className="form-input"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Share on LinkedIn about Syntro Tech"
              required
              id="task-title"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Brief description of what ambassadors need to do..."
              id="task-description"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Detailed Instructions</label>
            <textarea
              className="form-textarea"
              rows={5}
              value={form.instructions}
              onChange={e => set('instructions', e.target.value)}
              placeholder="Step-by-step instructions for completing the task..."
              id="task-instructions"
            />
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3 className="card-title" style={{ marginBottom: 20 }}>Task Settings</h3>

          <div className="three-col" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Reward Points *</label>
              <input
                type="number"
                className="form-input"
                value={form.reward_points}
                onChange={e => set('reward_points', e.target.value)}
                min={1}
                required
                id="task-points"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={e => set('category', e.target.value)}
                id="task-category"
              >
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={e => set('status', e.target.value)}
                id="task-status"
              >
                <option value="draft">Draft</option>
                <option value="active">Active (Published)</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Deadline</label>
            <input
              type="datetime-local"
              className="form-input"
              value={form.deadline}
              onChange={e => set('deadline', e.target.value)}
              id="task-deadline"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            id="task-submit"
            style={{ gap: 8, padding: '13px 28px', fontSize: 15 }}
          >
            <Save size={15} />
            {loading ? 'Saving...' : mode === 'create' ? 'Create Task' : 'Save Changes'}
          </button>
          {mode === 'create' && (
            <button
              type="button"
              className="btn btn-accent"
              disabled={loading}
              onClick={() => { set('status', 'active'); setTimeout(() => document.getElementById('task-submit')?.click(), 50) }}
              style={{ gap: 8 }}
            >
              Publish Now
            </button>
          )}
        </div>
      </motion.form>
    </div>
  )
}
