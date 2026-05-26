'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getInitials, timeAgo } from '@/lib/utils'
import { User, Notification } from '@/types'
import { Bell, User as UserIcon, LogOut, Settings, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface TopbarProps {
  user: User | null
  title: string
}

export default function Topbar({ user, title }: TopbarProps) {
  const supabase = createClient()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [showUser, setShowUser] = useState(false)
  const notifsRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter(n => !n.is_read).length

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
    if (data) setNotifications(data)
  }

  const markAllRead = async () => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const notifIcons: Record<string, string> = {
    task_approved: '✅',
    task_rejected: '❌',
    reward_unlocked: '🎁',
    referral_verified: '🔗',
    new_task: '📋',
    redemption_update: '🏆',
    general: '📢',
  }

  return (
    <header className="topbar">
      <h1 className="topbar-title">{title}</h1>

      <div className="topbar-actions">
        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifsRef}>
          <button
            id="notif-bell"
            onClick={() => { setShowNotifs(!showNotifs); setShowUser(false) }}
            style={{
              position: 'relative',
              width: 40, height: 40,
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              background: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748B',
              transition: 'all 0.2s ease',
            }}
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: -4, right: -4,
                background: '#FF7A00',
                color: 'white',
                fontSize: 10,
                fontWeight: 700,
                width: 18, height: 18,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid white',
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute',
                  top: 48, right: 0,
                  width: 360,
                  background: 'white',
                  borderRadius: 16,
                  boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                  border: '1px solid #e2e8f0',
                  zIndex: 200,
                  overflow: 'hidden',
                }}
              >
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'Poppins', fontWeight: 600, fontSize: 15 }}>Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} style={{ fontSize: 12, color: '#0057B8', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                      Mark all read
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '32px 20px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>
                      <Bell size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                      <div>No notifications yet</div>
                    </div>
                  ) : notifications.map(notif => (
                    <div
                      key={notif.id}
                      style={{
                        padding: '14px 20px',
                        borderBottom: '1px solid #f8fafc',
                        background: notif.is_read ? 'white' : 'rgba(0, 87, 184, 0.03)',
                        cursor: notif.link ? 'pointer' : 'default',
                      }}
                      onClick={() => notif.link && (window.location.href = notif.link)}
                    >
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 20, lineHeight: 1.4 }}>{notifIcons[notif.type] || '📢'}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', marginBottom: 2 }}>{notif.title}</div>
                          <div style={{ fontSize: 12, color: '#64748B', lineHeight: 1.5 }}>{notif.message}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>{timeAgo(notif.created_at)}</div>
                        </div>
                        {!notif.is_read && <div style={{ width: 8, height: 8, background: '#FF7A00', borderRadius: '50%', flexShrink: 0, marginTop: 4 }} />}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div style={{ position: 'relative' }} ref={userRef}>
          <button
            id="user-menu-btn"
            onClick={() => { setShowUser(!showUser); setShowNotifs(false) }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 12px 6px 6px',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              background: 'white',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <div className="avatar sm" style={{ background: 'linear-gradient(135deg, #0057B8, #3b82f6)' }}>
              {user?.profile_picture_url
                ? <img src={user.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                : getInitials(user?.full_name ?? null)
              }
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#1E293B', lineHeight: 1.2 }}>{user?.full_name?.split(' ')[0] || 'User'}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' }}>{user?.role || 'user'}</div>
            </div>
            <ChevronDown size={14} color="#94a3b8" />
          </button>

          <AnimatePresence>
            {showUser && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute',
                  top: 52, right: 0,
                  width: 200,
                  background: 'white',
                  borderRadius: 12,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.1)',
                  border: '1px solid #e2e8f0',
                  zIndex: 200,
                  overflow: 'hidden',
                  padding: 6,
                }}
              >
                {[
                  { href: user?.role === 'admin' ? '/admin/dashboard' : '/student/profile', icon: UserIcon, label: 'Profile' },
                ].map(item => (
                  <Link key={item.href} href={item.href} onClick={() => setShowUser(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, color: '#1E293B', textDecoration: 'none', fontSize: 14, fontWeight: 500, transition: 'background 0.15s ease' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <item.icon size={15} color="#64748B" />
                    {item.label}
                  </Link>
                ))}
                <div style={{ height: 1, background: '#f1f5f9', margin: '4px 0' }} />
                <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', width: '100%', borderRadius: 8, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500 }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.06)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
