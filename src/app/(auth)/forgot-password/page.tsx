'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Mail, Zap, ArrowLeft, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
    })

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-logo">
          <div className="sidebar-logo-icon">
            <Zap size={20} />
          </div>
          <div>
            <div style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 16, color: '#0057B8' }}>Syntro Tech</div>
            <div style={{ fontSize: 11, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ambassador Portal</div>
          </div>
        </div>

        {sent ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ width: 64, height: 64, background: 'rgba(16,185,129,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#10b981' }}>
              <CheckCircle size={32} />
            </div>
            <h2 style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 22, marginBottom: 8 }}>Check your email</h2>
            <p style={{ color: '#64748B', fontSize: 14, marginBottom: 24 }}>
              We&apos;ve sent a password reset link to <strong>{email}</strong>
            </p>
            <Link href="/login" className="btn btn-primary" style={{ display: 'inline-flex', gap: 8 }}>
              <ArrowLeft size={16} /> Back to Login
            </Link>
          </motion.div>
        ) : (
          <>
            <h1 className="auth-title">Reset Password 🔑</h1>
            <p className="auth-subtitle">Enter your email and we&apos;ll send you a reset link</p>

            {error && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '12px 16px', fontSize: 14, color: '#dc2626', marginBottom: 20 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    id="forgot-email"
                    style={{ paddingLeft: 40 }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} id="forgot-submit" style={{ width: '100%', justifyContent: 'center', padding: '13px 24px', fontSize: 15 }}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Link href="/login" className="link" style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
