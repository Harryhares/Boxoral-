import { useState, type ReactNode } from 'react'
import { Activity, Bell, ChevronRight, ClipboardList, LayoutDashboard, Lightbulb, Menu, Plus, Settings, ShieldCheck, Users, X, BellRing } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

interface DashboardLayoutProps {
  role: 'Administrator' | 'Reporter'
  section: string
  children: ReactNode
}

export default function DashboardLayout({ role, section, children }: DashboardLayoutProps) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const base = role === 'Administrator' ? '/admin/dashboard' : '/reporter/dashboard'

  const items = role === 'Administrator'
    ? [
        { label: 'Overview', id: 'overview', icon: LayoutDashboard },
        { label: 'All reports', id: 'reports', icon: ClipboardList },
        { label: 'Suggestions', id: 'suggestions', icon: Lightbulb },
        { label: 'Teams', id: 'teams', icon: Users },
        { label: 'Activity log', id: 'activity', icon: Activity },
        { label: 'Settings', id: 'settings', icon: Settings },
      ]
    : [
        { label: 'Overview', id: 'overview', icon: LayoutDashboard },
        { label: 'Submit issue', id: 'submit-issue', icon: Plus },
        { label: 'My reports', id: 'reports', icon: ClipboardList },
        { label: 'My suggestions', id: 'suggestions', icon: Lightbulb },
        { label: 'Notifications', id: 'notifications', icon: BellRing },
      ]

  function go(id: string) {
    navigate(`${base}/${id}`)
    setMobileOpen(false)
  }

  const initials = user?.fullName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-area">
          <img src="/logos/boxoral-horizontal.png" className="brand-horizontal" alt="BOXORAL"/>
          <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="campus-switch">
          <span className="campus-symbol">{user?.institutionId === 'ub' ? 'UB' : 'LU'}</span>
          <span className="campus-copy"><small>WORKSPACE</small><strong>{user?.institutionName}</strong></span>
          <ShieldCheck size={14}/>
        </div>
        <div className="nav-label">{role === 'Administrator' ? 'ADMINISTRATION' : 'MY WORKSPACE'}</div>
        <nav className="side-nav">
          {items.map(({ label, id, icon: Icon }) =>
            <button key={id} className={`nav-item ${section === id ? 'active' : ''}`} onClick={() => go(id)}>
              <Icon size={18}/><span>{label}</span>
            </button>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><ShieldCheck size={17}/></div>
            <strong>{role === 'Administrator' ? 'Manage with context.' : 'Every report matters.'}</strong>
            <p>{role === 'Administrator' ? 'Keep institutional work visible and accountable.' : 'Follow your campus submissions and updates.'}</p>
          </div>
          <div className="profile-row">
            <div className="avatar">{initials}</div>
            <div className="profile-meta"><strong>{user?.fullName}</strong><span>{role}</span></div>
            <button className="icon-button" aria-label="Sign out" onClick={() => void signOut()}><X size={18}/></button>
          </div>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{items.find((item) => item.id === section)?.label ?? 'Overview'}</strong></div>
          </div>
          <div className="topbar-actions">
            <button className="notification-button icon-button" aria-label="Notifications" onClick={() => go(role === 'Reporter' ? 'notifications' : 'activity')}><Bell size={19}/><i/></button>
            <div className="top-avatar">{initials}</div>
            <button className="auth-top-logout" type="button" onClick={() => void signOut()}>Sign out</button>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="app-footer"><span>© 2026 BOXORAL</span><span>Campus voice, organised.</span><span className="footer-status"><i/> Local demo</span></footer>
      </main>
    </div>
  )
}
