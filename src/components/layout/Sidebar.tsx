import { NavLink, useNavigate } from 'react-router-dom'
import { useProfile } from '../../lib/AuthContext'
import { supabase } from '../../lib/supabase'

const navItems = [
  {
    label: 'Properties',
    to: '/',
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="7" width="6" height="8" rx="1" />
        <rect x="9" y="1" width="6" height="14" rx="1" />
      </svg>
    ),
  },
  {
    label: 'Team',
    to: '/settings/team',
    adminOnly: true,
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="6" cy="5" r="2.5" />
        <path d="M1 13c0-2.761 2.239-5 5-5s5 2.239 5 5" />
        <path d="M11 2.5a2.5 2.5 0 0 1 0 5M15 13a4 4 0 0 0-4-4" />
      </svg>
    ),
  },
  {
    label: 'Audit Log',
    to: '/settings/audit',
    adminOnly: true,
    icon: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 1h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" />
        <path d="M5 5h6M5 8h6M5 11h4" />
      </svg>
    ),
  },
]

export function Sidebar() {
  const { profile, role } = useProfile()
  const navigate = useNavigate()

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : profile?.id?.slice(0, 2).toUpperCase() ?? 'U'

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const visibleNav = navItems.filter((item) => !item.adminOnly || role === 'admin')

  return (
    <aside
      style={{
        width: 232,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        padding: '20px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}
    >
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px' }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            background: 'linear-gradient(135deg, var(--color-coral) 0%, var(--color-coral-strong) 100%)',
            display: 'grid',
            placeItems: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: '-0.02em',
          }}
        >
          R
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>RateDesk</div>
          <div style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: -1 }}>Property Manager</div>
        </div>
      </div>

      {/* Nav */}
      <nav>
        <div
          style={{
            fontSize: 11,
            color: 'var(--color-muted-2)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            fontWeight: 600,
            padding: '0 8px',
            marginBottom: 6,
          }}
        >
          Menu
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '7px 8px',
                borderRadius: 6,
                color: isActive ? 'var(--color-coral-strong)' : 'var(--color-ink-2)',
                background: isActive ? 'var(--color-coral-soft)' : 'transparent',
                fontWeight: 500,
                fontSize: 13.5,
                textDecoration: 'none',
                transition: 'background .12s',
              })}
            >
              <span style={{ width: 16, height: 16, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--color-border)',
          paddingTop: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #D4C4A8, #B8A078)',
            display: 'grid',
            placeItems: 'center',
            color: 'white',
            fontSize: 12,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ lineHeight: 1.25, flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {profile?.full_name ?? 'User'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-muted)' }}>{role ?? '…'}</div>
        </div>
        <button
          onClick={handleLogout}
          title="Sign out"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-muted)',
            display: 'flex',
            padding: 4,
            borderRadius: 4,
            flexShrink: 0,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 2H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
            <path d="M11 11l3-3-3-3M14 8H6" />
          </svg>
        </button>
      </div>
    </aside>
  )
}
