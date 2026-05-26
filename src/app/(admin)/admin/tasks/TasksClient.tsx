'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Task } from '@/types'
import { formatDate, getStatusLabel } from '@/lib/utils'
import { Edit, Trash2, Eye, Archive, ToggleLeft, ToggleRight, Search, Filter } from 'lucide-react'
import Link from 'next/link'

interface Props { tasks: Task[] }

export default function AdminTasksClient({ tasks: initialTasks }: Props) {
  const supabase = createClient()
  const router = useRouter()
  const [tasks, setTasks] = useState(initialTasks)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || t.status === filter
    return matchSearch && matchFilter
  })

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('tasks').update({ status }).eq('id', id)
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: status as Task['status'] } : t))
  }

  const deleteTask = async (id: string) => {
    if (!confirm('Delete this task? This cannot be undone.')) return
    await supabase.from('tasks').delete().eq('id', id)
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={16} />
          <input
            className="form-input"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="task-search"
          />
        </div>
        <select
          className="form-select"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          id="task-filter"
          style={{ width: 160 }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Points</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px 16px', color: '#94a3b8' }}>
                  No tasks found
                </td>
              </tr>
            ) : filtered.map(task => (
              <tr key={task.id}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{task.title}</div>
                  {task.description && (
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 280 }}>
                      {task.description}
                    </div>
                  )}
                </td>
                <td style={{ color: '#64748B' }}>{task.category || '-'}</td>
                <td>
                  <span className="points-badge" style={{ fontSize: 11 }}>⚡ {task.reward_points}</span>
                </td>
                <td style={{ color: '#64748B', fontSize: 13 }}>
                  {task.deadline ? formatDate(task.deadline) : 'None'}
                </td>
                <td>
                  <span className={`badge ${task.status === 'active' ? 'badge-green' : task.status === 'draft' ? 'badge-gray' : task.status === 'archived' ? 'badge-amber' : 'badge-red'}`}>
                    {getStatusLabel(task.status)}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Link href={`/admin/tasks/${task.id}`} className="btn btn-sm btn-secondary btn-icon" title="View/Edit">
                      <Edit size={14} />
                    </Link>
                    {task.status === 'active' ? (
                      <button onClick={() => updateStatus(task.id, 'inactive')} className="btn btn-sm btn-secondary btn-icon" title="Deactivate">
                        <ToggleRight size={14} color="#10b981" />
                      </button>
                    ) : task.status !== 'archived' ? (
                      <button onClick={() => updateStatus(task.id, 'active')} className="btn btn-sm btn-secondary btn-icon" title="Activate">
                        <ToggleLeft size={14} />
                      </button>
                    ) : null}
                    <button onClick={() => updateStatus(task.id, 'archived')} className="btn btn-sm btn-secondary btn-icon" title="Archive" disabled={task.status === 'archived'}>
                      <Archive size={14} />
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="btn btn-sm btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
