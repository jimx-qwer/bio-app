import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import AuthLayout from '../components/AuthLayout'
import LoginForm from '../components/LoginForm'

export default function LoginPage() {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <div className="page-loader">
        <span className="spinner spinner-lg" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthLayout>
      <LoginForm />
    </AuthLayout>
  )
}
