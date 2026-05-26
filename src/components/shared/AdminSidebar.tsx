'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@/lib/utils'
import { User } from '@/types'
import {
  LayoutDashboard, Users, CheckSquare, FileText, BookOpen,
  ShoppingCart, Trophy, BarChart3, LogOut, Zap, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface AdminSidebarProps {
  user: User
}

const navSections = [
  {
    title: 'Overview',
    items: [
      { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard'  },
      { href: '/admin/analytics', icon: BarChart3,       label: 'Analytics'  },
    ]
  },
  {
    title: 'Management',
    items: [
      { href: '/admin/ambassadors', icon: Users,       label: 'Ambassadors' },
      { href: '/admin/tasks',       icon: CheckSquare, label: 'Tasks'       },
      { href: '/admin/submissions', icon: FileText,    label: 'Submissions' },
    ]
  },
  {
    title: 'Referrals',
    items: [
      { href: '/admin/courses',   icon: BookOpen,    label: 'Courses'   },
      { href: '/admin/purchases', icon: ShoppingCart, label: 'Purchases' },
    ]
  },
  {
    title: 'Rewards',
    items: [
      { href: '/admin/rewards', icon: Trophy, label: 'Rewards' },
    ]
  },
]

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname()
  const router   = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon" style={{ background: 'linear-gradient(135deg, #FF7A00, #ff9a40)' }}>
          <Zap size={20} />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">Syntro Tech</span>
          <span className="sidebar-logo-subtitle">Admin Panel</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navSections.map(section => (
          <div key={section.title}>
            <div className="sidebar-section-title">{section.title}</div>
            {section.items.map(item => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-item ${active ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <item.icon className="sidebar-item-icon" size={18} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar" style={{ background: 'linear-gradient(135deg, #FF7A00, #ff9a40)' }}>
            {user?.profile_picture_url
              ? <img src={user.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              : getInitials(user?.full_name ?? null)
            }
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.full_name || 'Admin'}</div>
            <div className="sidebar-user-role">Administrator</div>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', display: 'flex', padding: 4 }}>
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <div className="sidebar-logo-icon" style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #FF7A00, #ff9a40)' }}><Zap size={16} /></div>
        <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#1E293B' }}>Admin Panel</span>
        <button
          className="hamburger-btn"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200 }}
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{ position: 'fixed', top: 0, left: 0, height: '100vh', width: 260, zIndex: 210, display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #0057B8 0%, #003d82 100%)' }}
            >
              <button onClick={() => setOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6, padding: 6, color: 'white', cursor: 'pointer' }}>
                <X size={18} />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
