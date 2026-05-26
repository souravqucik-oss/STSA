'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getInitials } from '@/lib/utils'
import { User } from '@/types'
import {
  LayoutDashboard, CheckSquare, Trophy, Link2,
  User as UserIcon, LogOut, Zap, Menu, X, Medal
} from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface StudentSidebarProps {
  user: User
}

const navItems = [
  { href: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/student/tasks',     icon: CheckSquare,     label: 'Tasks'      },
  { href: '/student/rewards',   icon: Trophy,          label: 'Rewards'    },
  { href: '/student/referrals', icon: Link2,           label: 'Referrals'  },
  { href: '/student/leaderboard', icon: Medal,         label: 'Leaderboard'},
  { href: '/student/profile',   icon: UserIcon,        label: 'Profile'    },
]

export default function StudentSidebar({ user }: StudentSidebarProps) {
  const pathname  = usePathname()
  const router    = useRouter()
  const supabase  = createClient()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon"><Zap size={20} /></div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">Syntro Tech</span>
          <span className="sidebar-logo-subtitle">Ambassador Portal</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-title">Main Menu</div>
        {navItems.map(item => {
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
      </nav>

      {/* User footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">
            {user?.profile_picture_url
              ? <img src={user.profile_picture_url} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
              : getInitials(user?.full_name ?? null)
            }
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.full_name || 'Ambassador'}</div>
            <div className="sidebar-user-role">{user?.role || 'student'}</div>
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

      {/* Mobile top bar with hamburger — always visible on mobile via CSS */}
      <div className="mobile-topbar">
        <div className="sidebar-logo-icon" style={{ width: 32, height: 32 }}><Zap size={16} /></div>
        <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 15, color: '#1E293B' }}>Syntro Tech</span>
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
