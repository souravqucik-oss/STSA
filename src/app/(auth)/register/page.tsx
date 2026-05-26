'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, UserPlus, Zap } from 'lucide-react'
import { motion } from 'framer-motion'

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'Graduated']
const STREAMS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'MBA', 'BBA', 'Other']

export default function RegisterPage() {
  const router = useRouter()

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    college_name: '',
    year: '',
    stream: '',
    state: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1)

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    setError('')
    setStep(2)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: {
          full_name: formData.full_name,
          role: 'student',
        },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.user) {
      // Update additional profile fields
      await supabase.from('users').update({
        phone: formData.phone,
        college_name: formData.college_name,
        year: formData.year,
        stream: formData.stream,
        state: formData.state,
      }).eq('id', data.user.id)

      router.push('/student/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ maxWidth: 520 }}
      >
        {/* Logo */}
        <div className="auth-logo">
          <div className="sidebar-logo-icon">
            <Zap size={20} />
          </div>
          <div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 16, color: '#0057B8' }}>
              Syntro Tech
            </div>
            <div style={{ fontSize: 11, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Ambassador Portal
            </div>
          </div>
        </div>

        <h1 className="auth-title">Join the Program 🚀</h1>
        <p className="auth-subtitle">Become a Syntro Tech Student Ambassador today</p>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
          {[1, 2].map(s => (
            <div key={s} style={{
              flex: 1,
              height: 4,
              borderRadius: 4,
              background: s <= step ? '#0057B8' : '#e2e8f0',
              transition: 'background 0.3s ease'
            }} />
          ))}
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 10,
            padding: '12px 16px',
            fontSize: 14,
            color: '#dc2626',
            marginBottom: 20,
          }}>
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleNext}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                placeholder="Your full name"
                value={formData.full_name}
                onChange={e => handleChange('full_name', e.target.value)}
                required
                id="reg-name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={formData.email}
                onChange={e => handleChange('email', e.target.value)}
                required
                id="reg-email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                  required
                  id="reg-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Repeat your password"
                value={formData.confirm_password}
                onChange={e => handleChange('confirm_password', e.target.value)}
                required
                id="reg-confirm-password"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px 24px', fontSize: 15 }}>
              Continue →
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="two-col" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="form-input"
                  placeholder="+91 XXXXX XXXXX"
                  value={formData.phone}
                  onChange={e => handleChange('phone', e.target.value)}
                  id="reg-phone"
                />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input
                  className="form-input"
                  placeholder="Your state"
                  value={formData.state}
                  onChange={e => handleChange('state', e.target.value)}
                  id="reg-state"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">College Name</label>
              <input
                className="form-input"
                placeholder="Your college or university"
                value={formData.college_name}
                onChange={e => handleChange('college_name', e.target.value)}
                id="reg-college"
                required
              />
            </div>

            <div className="two-col" style={{ gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Current Year</label>
                <select
                  className="form-select"
                  value={formData.year}
                  onChange={e => handleChange('year', e.target.value)}
                  required
                  id="reg-year"
                >
                  <option value="">Select year</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stream / Course</label>
                <select
                  className="form-select"
                  value={formData.stream}
                  onChange={e => handleChange('stream', e.target.value)}
                  required
                  id="reg-stream"
                >
                  <option value="">Select stream</option>
                  {STREAMS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(1)}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                id="reg-submit"
                style={{ flex: 2, justifyContent: 'center', padding: '13px 24px', fontSize: 15 }}
              >
                {loading ? 'Creating account...' : (
                  <>
                    <UserPlus size={16} />
                    Create Account
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#64748B' }}>
          Already have an account?{' '}
          <Link href="/login" className="link">Sign in</Link>
        </div>
      </motion.div>
    </div>
  )
}
