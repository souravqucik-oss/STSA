'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Course } from '@/types'
import { formatDate, getStatusLabel } from '@/lib/utils'
import { Plus, Edit, Trash2, ToggleRight, ToggleLeft, ExternalLink, Trophy } from 'lucide-react'

const CATEGORIES = ['UI/UX', 'Web Development', 'Marketing', 'Data Science', 'AI/ML', 'Business', 'Design', 'Other']

export default function CoursesClient({ courses: initial }: { courses: Course[] }) {
  const supabase = createClient()
  const [courses, setCourses] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', purchase_link: '', reward_points: 50, category: '', banner_url: '', is_active: true })

  const openCreate = () => { setForm({ title: '', description: '', purchase_link: '', reward_points: 50, category: '', banner_url: '', is_active: true }); setEditing(null); setShowForm(true) }
  const openEdit = (c: Course) => { setForm({ title: c.title, description: c.description || '', purchase_link: c.purchase_link, reward_points: c.reward_points, category: c.category || '', banner_url: c.banner_url || '', is_active: c.is_active }); setEditing(c); setShowForm(true) }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const payload = { title: form.title, description: form.description || null, purchase_link: form.purchase_link, reward_points: Number(form.reward_points), category: form.category || null, banner_url: form.banner_url || null, is_active: form.is_active }
    if (editing) {
      const { data } = await supabase.from('courses').update(payload).eq('id', editing.id).select().single()
      if (data) setCourses(prev => prev.map(c => c.id === editing.id ? data : c))
    } else {
      const { data } = await supabase.from('courses').insert(payload).select().single()
      if (data) setCourses(prev => [data, ...prev])
    }
    setShowForm(false)
    setLoading(false)
  }

  const deleteCourse = async (id: string) => {
    if (!confirm('Delete this course?')) return
    await supabase.from('courses').delete().eq('id', id)
    setCourses(prev => prev.filter(c => c.id !== id))
  }

  const toggleActive = async (id: string, val: boolean) => {
    await supabase.from('courses').update({ is_active: !val }).eq('id', id)
    setCourses(prev => prev.map(c => c.id === id ? { ...c, is_active: !val } : c))
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <button onClick={openCreate} className="btn btn-primary" id="add-course-btn" style={{ gap: 8 }}>
          <Plus size={15} /> Add Course
        </button>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Category</th>
              <th>Reward Points</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No courses added yet</td></tr>
            ) : courses.map(course => (
              <tr key={course.id}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{course.title}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {course.description}
                  </div>
                </td>
                <td>{course.category ? <span className="badge badge-gray">{course.category}</span> : '-'}</td>
                <td><span className="points-badge" style={{ fontSize: 11 }}><Trophy size={10} /> {course.reward_points}</span></td>
                <td><span className={`badge ${course.is_active ? 'badge-green' : 'badge-red'}`}>{course.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <a href={course.purchase_link} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-secondary btn-icon" title="View Link">
                      <ExternalLink size={14} />
                    </a>
                    <button onClick={() => openEdit(course)} className="btn btn-sm btn-secondary btn-icon" title="Edit">
                      <Edit size={14} />
                    </button>
                    <button onClick={() => toggleActive(course.id, course.is_active)} className="btn btn-sm btn-secondary btn-icon" title="Toggle">
                      {course.is_active ? <ToggleRight size={14} color="#10b981" /> : <ToggleLeft size={14} />}
                    </button>
                    <button onClick={() => deleteCourse(course.id)} className="btn btn-sm btn-icon" style={{ background: 'rgba(239,68,68,0.1)', color: '#dc2626', border: 'none' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="dialog-overlay" onClick={() => setShowForm(false)}>
          <div className="dialog-content" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h2 className="dialog-title">{editing ? 'Edit Course' : 'Add New Course'}</h2>
              <button onClick={() => setShowForm(false)} className="btn btn-sm btn-ghost">✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Course Title *</label>
                <input className="form-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required id="course-title" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} id="course-desc" />
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Link *</label>
                <input className="form-input" type="url" value={form.purchase_link} onChange={e => setForm(p => ({ ...p, purchase_link: e.target.value }))} required placeholder="https://..." id="course-link" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Reward Points</label>
                  <input className="form-input" type="number" value={form.reward_points} onChange={e => setForm(p => ({ ...p, reward_points: Number(e.target.value) }))} min={1} id="course-points" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} id="course-category">
                    <option value="">Select...</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Banner Image URL</label>
                <input className="form-input" value={form.banner_url} onChange={e => setForm(p => ({ ...p, banner_url: e.target.value }))} placeholder="https://..." id="course-banner" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <input type="checkbox" id="course-active" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))} style={{ width: 16, height: 16 }} />
                <label htmlFor="course-active" className="form-label" style={{ marginBottom: 0 }}>Active (visible to ambassadors)</label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} id="save-course-btn" style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? 'Saving...' : editing ? 'Save Changes' : 'Add Course'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
