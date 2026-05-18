import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: string[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, profile, initializing } = useAuth()

  /* Show loading while checking initial session */
  if (initializing) {
    return (
      <div className="page-loader">
        <span className="spinner spinner-lg" />
        <span>Verificando sesión…</span>
      </div>
    )
  }

  /* Not authenticated → redirect to login */
  if (!user) {
    return <Navigate to="/login" replace />
  }

  /* Role check (if specified) */
  if (allowedRoles && allowedRoles.length > 0 && profile) {
    if (!allowedRoles.includes(profile.role)) {
      return <Navigate to="/dashboard" replace />
    }
  }

  return <>{children}</>
}
