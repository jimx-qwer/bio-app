import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../auth/AuthProvider'

const ROLE_LABELS: Record<string, string> = {
  estudiante: 'Estudiante',
  docente: 'Docente',
  administrador: 'Administrador',
}

export default function UserMenu() {
  const { user, profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const displayName = profile?.full_name || user?.email || 'Usuario'
  const initials = displayName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        id="user-menu-trigger"
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: '4px 8px 4px 4px',
          background: open ? 'var(--color-neutral-100)' : 'transparent',
          border: '1px solid transparent',
          borderRadius: 'var(--radius-full)',
          cursor: 'pointer',
          transition: 'background var(--transition-fast)',
        }}
        aria-label="Menú de usuario"
        aria-expanded={open}
      >
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: 'var(--color-primary-600)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'var(--font-size-xs)',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {initials}
        </span>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="var(--color-neutral-500)">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 6px)',
            width: 220,
            background: '#fff',
            border: '1px solid var(--color-neutral-200)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            padding: '4px 0',
            zIndex: 200,
            animation: 'fadeIn 0.15s ease',
          }}
        >
          {/* User info header */}
          <div style={{
            padding: 'var(--space-3) var(--space-4)',
            borderBottom: '1px solid var(--color-neutral-100)',
          }}>
            <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-800)' }}>
              {displayName}
            </div>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-500)', marginTop: 2 }}>
              {user?.email}
            </div>
            {profile?.role && (
              <span className="badge badge-primary" style={{ marginTop: 6 }}>
                {ROLE_LABELS[profile.role] || profile.role}
              </span>
            )}
          </div>

          {/* Sign out */}
          <div style={{ padding: '4px' }}>
            <button
              id="logout-button"
              onClick={() => {
                setOpen(false)
                signOut()
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-3)',
                background: 'none',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-neutral-600)',
                cursor: 'pointer',
                transition: 'background var(--transition-fast), color var(--transition-fast)',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-error-100)'
                e.currentTarget.style.color = 'var(--color-error-600)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'none'
                e.currentTarget.style.color = 'var(--color-neutral-600)'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M19 10a.75.75 0 00-.75-.75H8.704l1.048-.943a.75.75 0 10-1.004-1.114l-2.5 2.25a.75.75 0 000 1.114l2.5 2.25a.75.75 0 101.004-1.114l-1.048-.943h9.546A.75.75 0 0019 10z" clipRule="evenodd" />
              </svg>
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
